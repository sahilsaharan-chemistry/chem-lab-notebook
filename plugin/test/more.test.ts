import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFormula } from "../src/chem/formula.ts";
import { basePeak, isotopePattern } from "../src/chem/isotopes.ts";
import { summarizeHazards } from "../src/chem/ghs.ts";
import { linearFit, trapezoid } from "../src/chem/stats.ts";
import { checkNmr, nmrSentence, parseNmr, schematicSpectrum, splittings } from "../src/blocks/nmr.ts";
import { parseQnmr } from "../src/blocks/qnmr.ts";
import { countElectrons, countSummary } from "../src/blocks/electrons.ts";
import { parseThermo } from "../src/blocks/thermo.ts";
import { parsePotentials } from "../src/blocks/potential.ts";
import { parseSolutions } from "../src/blocks/solution.ts";
import { parseTlc } from "../src/blocks/tlc.ts";
import { parseCalibration } from "../src/blocks/calibration.ts";
import { parseScanRates } from "../src/blocks/randles.ts";
import { parseScreen, screenMarkdown } from "../src/blocks/screen.ts";
import { parseHazards } from "../src/blocks/hazards.ts";
import { parseTurnover } from "../src/blocks/turnover.ts";
import { parseFaradaic } from "../src/blocks/faradaic.ts";
import { parseReagents } from "../src/blocks/reagents.ts";
import { pickCycle, sweeps } from "../src/blocks/cv.ts";
import { parseColumns } from "../src/blocks/data.ts";
import { parseSeriesOptions } from "../src/blocks/series.ts";

const close = (a: number | undefined, b: number, tol: number, msg?: string) => {
  assert.ok(a !== undefined && Math.abs(a - b) <= tol, `${msg ?? ""} expected ${b} ± ${tol}, got ${a}`);
};

test("isotope patterns", () => {
  const cl = isotopePattern({ C: 0, Cl: 1 } as Record<string, number>);
  assert.equal(cl.length, 2);
  close(cl[1].rel, (100 * 0.2424) / 0.7576, 0.05, "37Cl/35Cl");
  const br = isotopePattern({ Br: 1 });
  close(br[1].rel, 97.3, 0.3, "81Br/79Br");
  // [Cp*Ir(bpy)Cl]+: 193Ir35Cl is the tallest, 191Ir35Cl two mass units lower
  const ion = parseFormula("[Cp*Ir(bpy)Cl]+");
  const p = isotopePattern(ion.counts, 1);
  const base = basePeak(p)!;
  close(base.mz, 519.1166, 0.001, "base peak m/z");
  const low = p.find((x) => Math.abs(x.mz - 517.11) < 0.02);
  assert.ok(low, "has the 191Ir35Cl peak");
  // 517 (191Ir35Cl) against 519 (193Ir35Cl + 191Ir37Cl)
  close(low!.rel, (100 * 0.3723 * 0.7576) / (0.6277 * 0.7576 + 0.3723 * 0.2424), 1.5, "517/519 ratio");
  // charge 2 halves m/z
  const p2 = isotopePattern({ C: 10, H: 10, Fe: 1 }, 2);
  assert.ok(basePeak(p2)!.mz < 94);
});

test("nmr: table rows to SI text, checks and picture", () => {
  const spec = parseNmr(`nucleus: 1H
freq: 400 MHz
solvent: CDCl3
formula: C20H23Cl2IrN2
8.95 | d | 5.6 | 2H | bpy H6
7.95 | td | 7.9, 1.4 | 2H
7.40–7.32 | m | 4H
1.62 | s | 15H | Cp*
1.56 | s | 1H`);
  assert.equal(spec.peaks.length, 5);
  assert.equal(
    nmrSentence(spec),
    "¹H NMR (400 MHz, CDCl3) δ 8.95 (d, J = 5.6 Hz, 2H, bpy H6), 7.95 (td, J = 7.9, 1.4 Hz, 2H), 7.40–7.32 (m, 4H), 1.62 (s, 15H, Cp*), 1.56 (s, 1H).",
  );
  const checks = checkNmr(spec);
  assert.equal(checks.totalH, 24);
  assert.equal(spec.formulaH, 23);
  assert.ok(checks.suspects.some((s) => s.what === "water in CDCl3"));
  assert.deepEqual(splittings("td"), [2, 1]);
  assert.deepEqual(splittings("br s"), []);
  assert.equal(splittings("m"), undefined);
  const pic = schematicSpectrum(spec, 2000);
  assert.equal(pic.x.length, 2000);
  assert.ok(pic.x[0] > pic.x[1999], "ppm axis runs high to low");
});

test("nmr: literature sentence is read back", () => {
  const spec = parseNmr("¹H NMR (500 MHz, CD₃CN) δ 7.26 (dd, J = 8.4, 2.1 Hz, 1H), 3.80 (s, 3H), 2.20–2.10 (m, 2H).");
  assert.equal(spec.freq, 500);
  assert.equal(spec.solvent, "CD3CN");
  assert.equal(spec.peaks.length, 3);
  assert.deepEqual(spec.peaks[0].j, [8.4, 2.1]);
  assert.equal(spec.peaks[0].nH, 1);
  assert.equal(spec.peaks[2].shiftLow, 2.1);
  const c = parseNmr("13C{1H} NMR (101 MHz, CDCl3) δ 165.2, 150.1, 128.3, 77.2 (CDCl3)");
  assert.equal(c.nucleus, "13C{1H}");
  assert.equal(nmrSentence(c), "¹³C{¹H} NMR (101 MHz, CDCl3) δ 165.2, 150.1, 128.3, 77.2 (CDCl3).");
});

test("qnmr yield", () => {
  const r = parseQnmr(`standard: TMB | 0.100 mmol | C9H12O3 | 3H | 1.00
scale: 0.50 mmol
1-phenylethanol | 1H | 0.84 | C8H10O`);
  const p = r.products[0];
  close(p.mol, 0.252e-3, 1e-9);
  close(p.yieldPct, 50.4, 0.05);
  close(p.mass, 0.252e-3 * 122.167, 1e-6);
  const a = parseQnmr(`standard: TMB | 16.8 mg | C9H12O3 | 3H | 1.00
aliquot: 0.50 mL of 5.0 mL
X | 2H | 1.0`);
  close(a.aliquotFactor, 10, 1e-12);
  close(a.products[0].mol, (16.8e-3 / 168.192) * 1.5 * 10, 1e-8);
});

test("electron counting", () => {
  const ir = countElectrons("metal: Ir\ncharge: +1\nligands: Cp*, bpy, Cl");
  assert.equal(ir.electrons, 18);
  assert.equal(ir.oxidationState, 3);
  assert.equal(ir.dCount, 6);
  assert.equal(ir.mlx, "[ML₄X₂]+");
  assert.equal(ir.equivalent, "ML₅X");
  assert.equal(countSummary(ir), "18-electron, Ir(III), d6");
  const vaska = countElectrons("metal: Ir\nligands: CO, Cl, 2 PPh3");
  assert.equal(vaska.electrons, 16);
  assert.equal(vaska.dCount, 8);
  const fc = countElectrons("metal: Fe\nligands: Cp, Cp");
  assert.equal(fc.electrons, 18);
  assert.equal(fc.oxidationState, 2);
  const allyl = countElectrons("metal: Pd\nligands: η1-allyl, η3-allyl");
  assert.equal(allyl.X, 2);
  assert.equal(allyl.L, 1);
  const pd = countElectrons("metal: Pd\nligands: PPh3 x4");
  assert.equal(pd.electrons, 18);
  const bad = countElectrons("metal: Ru\nligands: foo");
  assert.ok(bad.ligands[0].error);
  const typed = countElectrons("metal: Ru\nligands: foo (LX), 2,2'-bipyridine, 2,2'-bipyridine");
  assert.equal(typed.ligands.length, 3);
  assert.equal(typed.electrons, 8 + 3 + 8);
});

test("thermochemistry", () => {
  const r = parseThermo(`E: 1.000 V | n 1
pKa: 10
hydricity: pKa 23.3 | E -1.40 V
H2: hydricity 62.0 | pKa 12.65
acid: pKa 12.65
pcet: E° 0.10 V | pKa 12.65
dG: -23.06 kcal/mol`);
  assert.match(r.rows[0].result, /−23\.1 kcal\/mol/);
  assert.match(r.rows[1].result, /13\.6 kcal/);
  assert.match(r.rows[2].result, /46\.8 kcal/);
  assert.match(r.rows[3].result, /3\.3 kcal/);
  assert.match(r.rows[4].result, /−0\.776 V/);
  assert.match(r.rows[5].result, /−0\.648 V/);
  assert.match(r.rows[6].result, /1\.000 V/);
  assert.ok(r.rows.every((x) => !x.error));
});

test("reference electrodes", () => {
  const r = parsePotentials("pH: 7\n-1.20 V vs SCE\n0.50 V vs Fc\nref: Ag wire | fc 0.352 V\n0 V vs Ag wire");
  const row = r.rows[0];
  const on = (label: string, rr = row) => rr.on.find((o) => o.label.startsWith(label))!.value;
  close(on("SHE"), -0.959, 1e-9);
  close(on("Fc"), -1.58, 1e-9);
  close(on("RHE"), -0.959 + 0.05916 * 7, 1e-9);
  close(on("Ag/AgCl (sat"), -1.156, 1e-9);
  close(on("SCE", r.rows[1]), 0.88, 1e-9);
  close(on("Fc", r.rows[2]), -0.352, 1e-9);
  const nonaq = parsePotentials("fc: 0.090 V vs Ag/AgNO3\n-1.60 V vs Ag/AgNO3");
  assert.equal(nonaq.messages.length, 0);
  close(on("Fc", nonaq.rows[0]), -1.69, 1e-9);
  assert.equal(countElectrons("metal: Ir\ncharge: +1\nCp* | bpy | Cl").electrons, 18);
});

test("solutions", () => {
  const rows = parseSolutions(`10 mL | 0.10 M | TBAPF6
1.0 M → 10 mM | 10 mL
12.3 mg | 5 mL | C10H8N2
1.2 mmol | 2.5 M
150 µL | Et3N
0.25 mmol | C10H8N2`);
  assert.match(rows[0].answer!, /Weigh 387 mg/);
  assert.match(rows[1].answer!, /Take 100 µL/);
  assert.match(rows[2].answer!, /15\.8 mM/);
  assert.match(rows[3].answer!, /480 µL/);
  assert.match(rows[4].answer!, /1\.08 mmol/);
  assert.match(rows[5].answer!, /39\.0 mg/);
  assert.ok(rows.every((r) => !r.error));
});

test("tlc", () => {
  const p = parseTlc("eluent: 20% EtOAc/hexanes\nfront: 5.0 cm\nSM | 2.1\nco | 2.1, 3.4\nrxn | 3.4 faint");
  assert.equal(p.lanes.length, 3);
  close(p.lanes[0].spots[0].rf, 0.42, 1e-9);
  assert.equal(p.lanes[2].spots[0].intensity, "faint");
  const rf = parseTlc("A | 0.3, 0.55");
  close(rf.lanes[0].spots[1].rf, 0.55, 1e-9);
});

test("calibration and fits", () => {
  const c = parseCalibration("x: H2 (µmol)\ny: area\n0.5 | 1000\n1.0 | 2000\n2.0 | 4000\nunknown: run 1 | 3000");
  close(c.fit!.slope, 2000, 1e-6);
  close(c.fit!.intercept, 0, 1e-6);
  close(c.unknowns[0].x, 1.5, 1e-9);
  const f = linearFit([1, 2, 3], [2, 4.1, 5.9]);
  assert.ok(f!.r2 > 0.99);
  close(trapezoid([0, 1, 2], [0, 1, 0]), 1, 1e-12);
});

test("scan-rate analysis recovers D", () => {
  const D = 2.4e-5, A = 0.0707, C = 1e-6, n = 1; // C in mol/cm³ = 1 mM
  const F = 96485.33212, R = 8.314462618, T = 298.15;
  const rows = [0.025, 0.05, 0.1, 0.2, 0.4].map((v) => {
    const ip = 0.4463 * n * F * A * C * Math.sqrt((n * F * v * D) / (R * T));
    return `${v * 1000} | ${(ip * 1e6).toFixed(4)}`;
  });
  const r = parseScanRates(`n: 1\narea: 0.0707 cm2\nconc: 1.0 mM\nv (mV/s) | ipa (µA)\n${rows.join("\n")}`);
  close(r.series[0].D, D, D * 1e-3);
  close(r.series[0].logFit!.slope, 0.5, 1e-3);
});

test("screening table", () => {
  const t = parseScreen("entry | catalyst | solvent | yield (%)\n1 | Pd(OAc)2 | THF | 45\n2 | Pd(OAc)2 | dioxane | 72\n3 | none | dioxane | 0");
  assert.equal(t.outcomeCol, 3);
  assert.equal(t.best, 1);
  assert.equal(t.changed[1][2], true);
  assert.equal(t.changed[1][1], false);
  assert.match(screenMarkdown(t), /\*\*72\*\*/);
});

test("hazards", () => {
  const s = summarizeHazards(["H225", "H319"]);
  assert.deepEqual(s.pictograms, ["GHS02", "GHS07"]);
  assert.equal(s.signal, "Danger");
  assert.equal(summarizeHazards(["H302"]).signal, "Warning");
  assert.deepEqual(summarizeHazards(["H301", "H302"]).pictograms, ["GHS06"]);
  const t = parseHazards("THF | H225, H302, H319, H335, H351, EUH019\nferrocene | H228 H302 H411");
  assert.equal(t.rows.length, 2);
  assert.ok(t.total.codes.includes("EUH019"));
  assert.ok(t.total.pictograms.includes("GHS09"));
});

test("turnover and gas Faradaic efficiency", () => {
  const t = parseTurnover("catalyst: 2.0 µmol\ntime: 2 h\nproduct | 150 µmol");
  close(t.rows[0].ton, 75, 1e-9);
  close(t.rows[0].tof, 37.5, 1e-9);
  const m = parseTurnover("catalyst: 1 mol% | of 0.20 mmol\nP | 0.10 mmol");
  close(m.rows[0].ton, 50, 1e-9);
  const f = parseFaradaic("charge: 2.5 C\nheadspace: 12.0 mL\ncatalyst: 1.0 µmol\nH2 | 2 e | 2.5 %");
  close(f.products[0].mol, 12.262e-6, 0.01e-6);
  close(f.products[0].ton, 12.26, 0.01);
  const g = parseFaradaic("H2 | 2 e | 10 µmol", { charge: -3.86, from: "file" });
  close(g.products[0].fe, 50, 0.1);
});

test("reagent table uses the liquids list and lookups", () => {
  const t = parseReagents("scale: 0.50 mmol\nEt3N | 2.0 equiv\nmystery | 1.0 equiv");
  const et3n = t.rows[0];
  close(et3n.volume, (1e-3 * 101.193) / 0.726 / 1e3, 1e-9);
  assert.ok(et3n.filled.includes("density"));
  const l = parseReagents("scale: 0.50 mmol\n[[Catalyst X]] | 5 mol%", (name) => (name === "Catalyst X" ? { formula: "C10H8N2", source: "Catalyst X" } : undefined));
  assert.equal(l.rows[0].name, "Catalyst X");
  close(l.rows[0].mass, 0.025e-3 * 156.188, 1e-8);
});

test("cv cycles and column reading", () => {
  const e: number[] = [];
  for (let c = 0; c < 2; c++) {
    for (let k = 0; k <= 50; k++) e.push(k / 50);
    for (let k = 49; k >= 0; k--) e.push(k / 50);
  }
  assert.equal(sweeps(e).length, 4);
  const [a, b] = pickCycle(e, 2)!;
  assert.equal(a, 100);
  assert.equal(b, e.length - 1);
  const cols = parseColumns("Time/s,Current/mA,Charge/C\n0,1.0,0\n1,1.0,0.001\n2,1.0,0.002", "Time", "Current");
  assert.equal(cols.x.length, 3);
  assert.equal(cols.yHeader, "Current/mA");
  const o = parseSeriesOptions("file: a.csv\nlabel: A\nx: 1 | y: 3\nreverse: true\npeaks: 2");
  assert.equal(o.traces[0].y, "3");
  assert.equal(o.reverse, true);
  assert.equal(o.peaks, 2);
});
