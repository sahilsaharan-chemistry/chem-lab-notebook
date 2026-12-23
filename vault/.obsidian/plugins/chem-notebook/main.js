/* Chem Notebook plugin. Built from plugin/ in the chem-lab-notebook repository; edit the TypeScript sources there, not this file. */
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ChemNotebookPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian12 = require("obsidian");

// src/chem/ghs.ts
var H_STATEMENTS = {
  H200: "Unstable explosive",
  H201: "Explosive; mass explosion hazard",
  H202: "Explosive; severe projection hazard",
  H203: "Explosive; fire, blast or projection hazard",
  H204: "Fire or projection hazard",
  H205: "May mass explode in fire",
  H220: "Extremely flammable gas",
  H221: "Flammable gas",
  H222: "Extremely flammable aerosol",
  H223: "Flammable aerosol",
  H224: "Extremely flammable liquid and vapour",
  H225: "Highly flammable liquid and vapour",
  H226: "Flammable liquid and vapour",
  H228: "Flammable solid",
  H229: "Pressurized container: may burst if heated",
  H230: "May react explosively even in the absence of air",
  H231: "May react explosively even in the absence of air at elevated pressure and/or temperature",
  H240: "Heating may cause an explosion",
  H241: "Heating may cause a fire or explosion",
  H242: "Heating may cause a fire",
  H250: "Catches fire spontaneously if exposed to air",
  H251: "Self-heating; may catch fire",
  H252: "Self-heating in large quantities; may catch fire",
  H260: "In contact with water releases flammable gases which may ignite spontaneously",
  H261: "In contact with water releases flammable gas",
  H270: "May cause or intensify fire; oxidizer",
  H271: "May cause fire or explosion; strong oxidizer",
  H272: "May intensify fire; oxidizer",
  H280: "Contains gas under pressure; may explode if heated",
  H281: "Contains refrigerated gas; may cause cryogenic burns or injury",
  H290: "May be corrosive to metals",
  H300: "Fatal if swallowed",
  H301: "Toxic if swallowed",
  H302: "Harmful if swallowed",
  H304: "May be fatal if swallowed and enters airways",
  H310: "Fatal in contact with skin",
  H311: "Toxic in contact with skin",
  H312: "Harmful in contact with skin",
  H314: "Causes severe skin burns and eye damage",
  H315: "Causes skin irritation",
  H317: "May cause an allergic skin reaction",
  H318: "Causes serious eye damage",
  H319: "Causes serious eye irritation",
  H330: "Fatal if inhaled",
  H331: "Toxic if inhaled",
  H332: "Harmful if inhaled",
  H334: "May cause allergy or asthma symptoms or breathing difficulties if inhaled",
  H335: "May cause respiratory irritation",
  H336: "May cause drowsiness or dizziness",
  H340: "May cause genetic defects",
  H341: "Suspected of causing genetic defects",
  H350: "May cause cancer",
  H351: "Suspected of causing cancer",
  H360: "May damage fertility or the unborn child",
  H361: "Suspected of damaging fertility or the unborn child",
  H362: "May cause harm to breast-fed children",
  H370: "Causes damage to organs",
  H371: "May cause damage to organs",
  H372: "Causes damage to organs through prolonged or repeated exposure",
  H373: "May cause damage to organs through prolonged or repeated exposure",
  H400: "Very toxic to aquatic life",
  H410: "Very toxic to aquatic life with long lasting effects",
  H411: "Toxic to aquatic life with long lasting effects",
  H412: "Harmful to aquatic life with long lasting effects",
  H413: "May cause long lasting harmful effects to aquatic life",
  H420: "Harms public health and the environment by destroying ozone in the upper atmosphere",
  EUH014: "Reacts violently with water",
  EUH018: "In use may form flammable/explosive vapour-air mixture",
  EUH019: "May form explosive peroxides",
  EUH029: "Contact with water liberates toxic gas",
  EUH031: "Contact with acids liberates toxic gas",
  EUH032: "Contact with acids liberates very toxic gas",
  EUH066: "Repeated exposure may cause skin dryness or cracking",
  EUH071: "Corrosive to the respiratory tract"
};
var PICTOGRAMS = {
  GHS01: "Explosive",
  GHS02: "Flammable",
  GHS03: "Oxidizer",
  GHS04: "Gas under pressure",
  GHS05: "Corrosive",
  GHS06: "Acutely toxic",
  GHS07: "Harmful / irritant",
  GHS08: "Health hazard",
  GHS09: "Environmental hazard"
};
var PICTOGRAM_OF = [
  [/^H20[0-5]$|^H240$/, ["GHS01"]],
  [/^H241$/, ["GHS01", "GHS02"]],
  [/^H22[0-8]$|^H23[01]$|^H242$|^H25[0-2]$|^H26[01]$/, ["GHS02"]],
  [/^H27[0-2]$/, ["GHS03"]],
  [/^H28[01]$/, ["GHS04"]],
  [/^H290$|^H314$|^H318$|^EUH071$/, ["GHS05"]],
  [/^H30[01]$|^H31[01]$|^H33[01]$/, ["GHS06"]],
  [/^H302$|^H312$|^H332$|^H315$|^H317$|^H319$|^H335$|^H336$|^H420$/, ["GHS07"]],
  [/^H304$|^H334$|^H34[01]$|^H35[01]$|^H36[01]$|^H37[0-3]$/, ["GHS08"]],
  [/^H400$|^H41[01]$/, ["GHS09"]]
];
var DANGER = /^H(20[0-3]|220|222|224|225|230|231|240|241|250|260|270|271|300|301|304|310|311|314|318|330|331|334|340|350|360|370|372)$/;
function normalizeCode(code) {
  const m = /^(EUH|H|P)\s*-?\s*(\d{3})([a-zA-Z]{0,2})$/i.exec(code.trim());
  if (!m) return void 0;
  return `${m[1].toUpperCase()}${m[2]}${m[3]}`;
}
function summarizeHazards(codes, extraPictograms = []) {
  const set = /* @__PURE__ */ new Set();
  const unknown = [];
  const pics = /* @__PURE__ */ new Set();
  for (const raw of codes) {
    const c2 = normalizeCode(raw);
    if (!c2) {
      const p = /^GHS0?([1-9])$/i.exec(raw.trim());
      if (p) pics.add(`GHS0${p[1]}`);
      else if (raw.trim()) unknown.push(raw.trim());
      continue;
    }
    if (c2.startsWith("P")) continue;
    set.add(c2);
  }
  for (const p of extraPictograms) {
    const m = /^GHS0?([1-9])$/i.exec(p.trim());
    if (m) pics.add(`GHS0${m[1]}`);
  }
  let signal;
  for (const c2 of set) {
    for (const [re, ps] of PICTOGRAM_OF) if (re.test(c2)) ps.forEach((p) => pics.add(p));
    if (DANGER.test(c2)) signal = "Danger";
    else if (!signal && /^H/.test(c2)) signal = "Warning";
  }
  if (pics.has("GHS06")) pics.delete("GHS07");
  const codesSorted = [...set].sort((a, b) => a.replace(/^EU/, "Z").localeCompare(b.replace(/^EU/, "Z")));
  return { codes: codesSorted, pictograms: [...pics].sort(), signal, unknown };
}

// src/blocks/common.ts
function blockLines(source) {
  const out = [];
  source.split(/\r?\n/).forEach((raw, i) => {
    const text = raw.replace(/(^|\s)#.*$/, "").trim();
    if (text) out.push({ n: i + 1, text });
  });
  return out;
}
function keyValue(text) {
  const m = /^([A-Za-zΔδ°_][\w Δδ°'-]*?)\s*:\s*(.*)$/u.exec(text);
  if (!m || m[1].includes("|")) return void 0;
  return { key: m[1].trim().toLowerCase().replace(/[\s-]+/g, "_"), value: m[2].trim() };
}
function cells(text) {
  return text.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c2) => c2.trim());
}
function isSeparatorRow(text) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(text);
}
function num(text) {
  if (text === void 0) return void 0;
  const t = text.trim().replace(/[\u2212\u2013]/g, "-").replace(/^\+/, "");
  if (!/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return void 0;
  return parseFloat(t);
}
function truthy(text) {
  return /^(true|yes|on|1|y)$/i.test((text ?? "").trim());
}
function signed(v, decimals, plus = false) {
  const s = v.toFixed(decimals);
  if (s.startsWith("-")) return /^-0(\.0+)?$/.test(s) ? s.slice(1) : "\u2212" + s.slice(1);
  return plus && v > 0 ? "+" + s : s;
}

// src/blocks/hazards.ts
function splitCodes(text) {
  return text.split(/[,;\s]+(?=(?:EUH|H|P|GHS)\s*\d)|[,;]\s*/i).map((s) => s.trim()).filter(Boolean);
}
function parseHazardRows(source) {
  const rows = [];
  const messages = [];
  let ppe;
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && !text.includes("|") && !/^\[\[/.test(text)) {
      if (kv.key === "ppe" || kv.key === "precautions") ppe = kv.value;
      else messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    const link = /^\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]$/.exec(parts[0]);
    const name = link ? /\|([^\]]+)\]\]$/.exec(parts[0])?.[1] ?? link[1] : parts[0];
    rows.push({ line: n, name, link: link?.[1], codes: parts.slice(1).flatMap(splitCodes) });
  }
  return { rows, ppe, messages };
}
function buildHazards(rows, ppe, messages = []) {
  const out = rows.map((r) => ({ ...r, summary: summarizeHazards(r.codes) }));
  const all = out.flatMap((r) => r.codes);
  const total = summarizeHazards(all);
  const statements = total.codes.map((code) => ({ code, text: H_STATEMENTS[code] ?? "(statement not in the built-in list)" }));
  const unknown = new Set(out.flatMap((r) => r.summary.unknown));
  if (unknown.size) messages.push(`not read as hazard codes: ${[...unknown].join(", ")}`);
  for (const r of out) if (r.codes.length === 0) messages.push(`${r.name}: no hazard codes${r.link ? " (add a hazards property to the note)" : ""}`);
  return { rows: out, total, statements, ppe, messages };
}
function codesFromProperty(value) {
  if (Array.isArray(value)) return value.flatMap((v) => codesFromProperty(v));
  if (typeof value !== "string") return [];
  return splitCodes(value).filter((c2) => normalizeCode(c2) || /^GHS0?\d$/i.test(c2));
}

// src/chem/elements.ts
var ELEMENTS = {
  H: { z: 1, name: "Hydrogen", avg: 1.008, mono: 1.007825032, iso: 1, isotopes: [[1.007825032, 0.999885], [2.014101778, 115e-6]], group: 1, period: 1, block: "s", config: "1s", en: 2.2, ox: "1*, -1" },
  He: { z: 2, name: "Helium", avg: 4.002602, mono: 4.002603254, iso: 4, isotopes: [[3.016029322, 2e-6], [4.002603254, 0.999998]], group: 18, period: 1, block: "s", config: "1s2" },
  Li: { z: 3, name: "Lithium", avg: 6.94, mono: 7.016003434, iso: 7, isotopes: [[6.015122887, 0.0759], [7.016003434, 0.9241]], group: 1, period: 2, block: "s", config: "[He] 2s", en: 0.98, ox: "1*" },
  Be: { z: 4, name: "Beryllium", avg: 9.012183, mono: 9.012183062, iso: 9, isotopes: [[9.012183062, 1]], group: 2, period: 2, block: "s", config: "[He] 2s2", en: 1.57, ox: "2*" },
  B: { z: 5, name: "Boron", avg: 10.81, mono: 11.009305166, iso: 11, isotopes: [[10.012936862, 0.199], [11.009305166, 0.801]], group: 13, period: 2, block: "p", config: "[He] 2s2 2p", en: 2.04, ox: "3*" },
  C: { z: 6, name: "Carbon", avg: 12.011, mono: 12, iso: 12, isotopes: [[12, 0.9893], [13.003354835, 0.0107]], group: 14, period: 2, block: "p", config: "[He] 2s2 2p2", en: 2.55, ox: "4*, 2, -4*" },
  N: { z: 7, name: "Nitrogen", avg: 14.007, mono: 14.003074004, iso: 14, isotopes: [[14.003074004, 0.99636], [15.000108898, 364e-5]], group: 15, period: 2, block: "p", config: "[He] 2s2 2p3", en: 3.04, ox: "5, 4, 3, 2, -3*" },
  O: { z: 8, name: "Oxygen", avg: 15.999, mono: 15.994914619, iso: 16, isotopes: [[15.994914619, 0.99757], [16.999131756, 38e-5], [17.999159612, 205e-5]], group: 16, period: 2, block: "p", config: "[He] 2s2 2p4", en: 3.44, ox: "-2*, -1" },
  F: { z: 9, name: "Fluorine", avg: 18.998403, mono: 18.998403162, iso: 19, isotopes: [[18.998403162, 1]], group: 17, period: 2, block: "p", config: "[He] 2s2 2p5", en: 3.98, ox: "-1*" },
  Ne: { z: 10, name: "Neon", avg: 20.1797, mono: 19.992440175, iso: 20, isotopes: [[19.992440175, 0.9048], [20.993846685, 27e-4], [21.991385113, 0.0925]], group: 18, period: 2, block: "p", config: "[He] 2s2 2p6" },
  Na: { z: 11, name: "Sodium", avg: 22.989769, mono: 22.989769282, iso: 23, isotopes: [[22.989769282, 1]], group: 1, period: 3, block: "s", config: "[Ne] 3s", en: 0.93, ox: "1*" },
  Mg: { z: 12, name: "Magnesium", avg: 24.305, mono: 23.985041689, iso: 24, isotopes: [[23.985041689, 0.7899], [24.985836966, 0.1], [25.982592972, 0.1101]], group: 2, period: 3, block: "s", config: "[Ne] 3s2", en: 1.31, ox: "2*" },
  Al: { z: 13, name: "Aluminium", avg: 26.981538, mono: 26.981538408, iso: 27, isotopes: [[26.981538408, 1]], group: 13, period: 3, block: "p", config: "[Ne] 3s2 3p", en: 1.61, ox: "3*" },
  Si: { z: 14, name: "Silicon", avg: 28.085, mono: 27.976926534, iso: 28, isotopes: [[27.976926534, 0.92223], [28.976494664, 0.04685], [29.973770137, 0.03092]], group: 14, period: 3, block: "p", config: "[Ne] 3s2 3p2", en: 1.9, ox: "4*, -4" },
  P: { z: 15, name: "Phosphorus", avg: 30.973762, mono: 30.973761998, iso: 31, isotopes: [[30.973761998, 1]], group: 15, period: 3, block: "p", config: "[Ne] 3s2 3p3", en: 2.19, ox: "5*, 3, -3" },
  S: { z: 16, name: "Sulfur", avg: 32.06, mono: 31.972071174, iso: 32, isotopes: [[31.972071174, 0.9499], [32.971458909, 75e-4], [33.967867011, 0.0425], [35.967080692, 1e-4]], group: 16, period: 3, block: "p", config: "[Ne] 3s2 3p4", en: 2.58, ox: "6*, 4, 2, -2" },
  Cl: { z: 17, name: "Chlorine", avg: 35.45, mono: 34.968852694, iso: 35, isotopes: [[34.968852694, 0.7576], [36.965902573, 0.2424]], group: 17, period: 3, block: "p", config: "[Ne] 3s2 3p5", en: 3.16, ox: "7, 5, 3, 1, -1*" },
  Ar: { z: 18, name: "Argon", avg: 39.9478, mono: 39.962383122, iso: 40, isotopes: [[35.967545106, 3336e-6], [37.962732102, 629e-6], [39.962383122, 0.996035]], group: 18, period: 3, block: "p", config: "[Ne] 3s2 3p6" },
  K: { z: 19, name: "Potassium", avg: 39.0983, mono: 38.963706485, iso: 39, isotopes: [[38.963706485, 0.932581], [39.963998165, 117e-6], [40.961825256, 0.067302]], group: 1, period: 4, block: "s", config: "[Ar] 4s", en: 0.82, ox: "1*" },
  Ca: { z: 20, name: "Calcium", avg: 40.078, mono: 39.96259085, iso: 40, isotopes: [[39.96259085, 0.96941], [41.95861778, 647e-5], [42.958766381, 135e-5], [43.955481489, 0.02086], [45.953687726, 4e-5], [47.952522654, 187e-5]], group: 2, period: 4, block: "s", config: "[Ar] 4s2", en: 1, ox: "2*" },
  Sc: { z: 21, name: "Scandium", avg: 44.955907, mono: 44.955907051, iso: 45, isotopes: [[44.955907051, 1]], group: 3, period: 4, block: "d", config: "[Ar] 3d 4s2", en: 1.36, ox: "3*" },
  Ti: { z: 22, name: "Titanium", avg: 47.867, mono: 47.947940677, iso: 48, isotopes: [[45.952626356, 0.0825], [46.951757491, 0.0744], [47.947940677, 0.7372], [48.947864391, 0.0541], [49.944785622, 0.0518]], group: 4, period: 4, block: "d", config: "[Ar] 3d2 4s2", en: 1.54, ox: "4*, 3" },
  V: { z: 23, name: "Vanadium", avg: 50.9415, mono: 50.943957664, iso: 51, isotopes: [[49.947156681, 25e-4], [50.943957664, 0.9975]], group: 5, period: 4, block: "d", config: "[Ar] 3d3 4s2", en: 1.63, ox: "5*, 4, 3, 2, 0" },
  Cr: { z: 24, name: "Chromium", avg: 51.9961, mono: 51.940504714, iso: 52, isotopes: [[49.946042209, 0.04345], [51.940504714, 0.83789], [52.940646304, 0.09501], [53.938877359, 0.02365]], group: 6, period: 4, block: "d", config: "[Ar] 3d5 4s", en: 1.66, ox: "6, 3*, 2, 0" },
  Mn: { z: 25, name: "Manganese", avg: 54.938043, mono: 54.93804304, iso: 55, isotopes: [[54.93804304, 1]], group: 7, period: 4, block: "d", config: "[Ar] 3d5 4s2", en: 1.55, ox: "7, 6, 4, 3, 2*, 0, -1" },
  Fe: { z: 26, name: "Iron", avg: 55.845, mono: 55.934935537, iso: 56, isotopes: [[53.939608189, 0.05845], [55.934935537, 0.91754], [56.93539195, 0.02119], [57.933273575, 282e-5]], group: 8, period: 4, block: "d", config: "[Ar] 3d6 4s2", en: 1.83, ox: "6, 3*, 2, 0, -2" },
  Co: { z: 27, name: "Cobalt", avg: 58.933194, mono: 58.933193524, iso: 59, isotopes: [[58.933193524, 1]], group: 9, period: 4, block: "d", config: "[Ar] 3d7 4s2", en: 1.88, ox: "3, 2*, 0, -1" },
  Ni: { z: 28, name: "Nickel", avg: 58.6934, mono: 57.93534165, iso: 58, isotopes: [[57.93534165, 0.680769], [59.930785129, 0.262231], [60.931054819, 0.011399], [61.928344753, 0.036345], [63.927966228, 9256e-6]], group: 10, period: 4, block: "d", config: "[Ar] 3d8 4s2", en: 1.91, ox: "3, 2*, 0" },
  Cu: { z: 29, name: "Copper", avg: 63.546, mono: 62.929597119, iso: 63, isotopes: [[62.929597119, 0.6915], [64.927789476, 0.3085]], group: 11, period: 4, block: "d", config: "[Ar] 3d10 4s", en: 1.9, ox: "2*, 1" },
  Zn: { z: 30, name: "Zinc", avg: 65.38, mono: 63.929141776, iso: 64, isotopes: [[63.929141776, 0.4917], [65.926033639, 0.2773], [66.927127422, 0.0404], [67.924844232, 0.1845], [69.925319175, 61e-4]], group: 12, period: 4, block: "d", config: "[Ar] 3d10 4s2", en: 1.65, ox: "2*" },
  Ga: { z: 31, name: "Gallium", avg: 69.723, mono: 68.925573528, iso: 69, isotopes: [[68.925573528, 0.60108], [70.924702554, 0.39892]], group: 13, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p", en: 1.81, ox: "3*" },
  Ge: { z: 32, name: "Germanium", avg: 72.63, mono: 73.92117776, iso: 74, isotopes: [[69.924248542, 0.2052], [71.922075824, 0.2745], [72.923458954, 0.0776], [73.92117776, 0.3652], [75.921402725, 0.0775]], group: 14, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p2", en: 2.01, ox: "4*" },
  As: { z: 33, name: "Arsenic", avg: 74.921595, mono: 74.921594562, iso: 75, isotopes: [[74.921594562, 1]], group: 15, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p3", en: 2.18, ox: "5, 3*, -3" },
  Se: { z: 34, name: "Selenium", avg: 78.971, mono: 79.916521761, iso: 80, isotopes: [[73.922475933, 86e-4], [75.919213702, 0.0923], [76.91991415, 0.076], [77.917309244, 0.2369], [79.916521761, 0.498], [81.916699531, 0.0882]], group: 16, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p4", en: 2.55, ox: "6, 4*, -2" },
  Br: { z: 35, name: "Bromine", avg: 79.904, mono: 78.918337574, iso: 79, isotopes: [[78.918337574, 0.5069], [80.916288197, 0.4931]], group: 17, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p5", en: 2.96, ox: "7, 5, 3, 1, -1*" },
  Kr: { z: 36, name: "Krypton", avg: 83.798, mono: 83.911497727, iso: 84, isotopes: [[77.920366341, 355e-5], [79.91637794, 0.02286], [81.913481154, 0.11593], [82.914126516, 0.115], [83.911497727, 0.56987], [85.910610625, 0.17279]], group: 18, period: 4, block: "p", config: "[Ar] 3d10 4s2 4p6", ox: "2*" },
  Rb: { z: 37, name: "Rubidium", avg: 85.4678, mono: 84.911789736, iso: 85, isotopes: [[84.911789736, 0.7217], [86.909180529, 0.2783]], group: 1, period: 5, block: "s", config: "[Kr] 5s", en: 0.82, ox: "1*" },
  Sr: { z: 38, name: "Strontium", avg: 87.62, mono: 87.905612253, iso: 88, isotopes: [[83.913419118, 56e-4], [85.909260725, 0.0986], [86.908877495, 0.07], [87.905612253, 0.8258]], group: 2, period: 5, block: "s", config: "[Kr] 5s2", en: 0.95, ox: "2*" },
  Y: { z: 39, name: "Yttrium", avg: 88.905838, mono: 88.905838156, iso: 89, isotopes: [[88.905838156, 1]], group: 3, period: 5, block: "d", config: "[Kr] 4d 5s2", en: 1.22, ox: "3*" },
  Zr: { z: 40, name: "Zirconium", avg: 91.222, mono: 89.904698755, iso: 90, isotopes: [[89.904698755, 0.5147], [90.905640205, 0.1123], [91.905035336, 0.1716], [93.906312523, 0.1736], [95.908277615, 0.0278]], group: 4, period: 5, block: "d", config: "[Kr] 4d2 5s2", en: 1.33, ox: "4*" },
  Nb: { z: 41, name: "Niobium", avg: 92.90637, mono: 92.90637317, iso: 93, isotopes: [[92.90637317, 1]], group: 5, period: 5, block: "d", config: "[Kr] 4d4 5s", en: 1.6, ox: "5*, 3" },
  Mo: { z: 42, name: "Molybdenum", avg: 95.95, mono: 97.905403609, iso: 98, isotopes: [[91.906807153, 0.14649], [93.905083586, 0.09187], [94.905837436, 0.15873], [95.90467477, 0.16673], [96.906016903, 0.09582], [97.905403609, 0.24292], [99.907467982, 0.09744]], group: 6, period: 5, block: "d", config: "[Kr] 4d5 5s", en: 2.16, ox: "6*, 5, 4, 3, 2, 0" },
  Tc: { z: 43, name: "Technetium", avg: 97.907211, mono: 97.907211206, iso: 98, isotopes: [[97.907211206, 1]], group: 7, period: 5, block: "d", config: "[Kr] 4d5 5s2", en: 1.9, ox: "7*" },
  Ru: { z: 44, name: "Ruthenium", avg: 101.07, mono: 101.904340312, iso: 102, isotopes: [[95.90758891, 0.0554], [97.905286709, 0.0187], [98.905930284, 0.1276], [99.90421046, 0.126], [100.905573086, 0.1706], [101.904340312, 0.3155], [103.905425312, 0.1862]], group: 8, period: 5, block: "d", config: "[Kr] 4d7 5s", en: 2.2, ox: "8, 6, 4*, 3*, 2, 0, -2" },
  Rh: { z: 45, name: "Rhodium", avg: 102.90549, mono: 102.905494081, iso: 103, isotopes: [[102.905494081, 1]], group: 9, period: 5, block: "d", config: "[Kr] 4d8 5s", en: 2.28, ox: "5, 4, 3*, 1*, 2, 0" },
  Pd: { z: 46, name: "Palladium", avg: 106.42, mono: 105.903480287, iso: 106, isotopes: [[101.905632292, 0.0102], [103.904030393, 0.1114], [104.905079479, 0.2233], [105.903480287, 0.2733], [107.903891806, 0.2646], [109.905172878, 0.1172]], group: 10, period: 5, block: "d", config: "[Kr] 4d10", en: 2.2, ox: "4, 2*, 0" },
  Ag: { z: 47, name: "Silver", avg: 107.8682, mono: 106.905091509, iso: 107, isotopes: [[106.905091509, 0.51839], [108.904755778, 0.48161]], group: 11, period: 5, block: "d", config: "[Kr] 4d10 5s", en: 1.93, ox: "2, 1*" },
  Cd: { z: 48, name: "Cadmium", avg: 112.414, mono: 113.903364998, iso: 114, isotopes: [[105.906459791, 0.01245], [107.904183588, 888e-5], [109.90300747, 0.1247], [110.904183776, 0.12795], [111.902763896, 0.24109], [112.904408105, 0.12227], [113.903364998, 0.28754], [115.90476323, 0.07512]], group: 12, period: 5, block: "d", config: "[Kr] 4d10 5s2", en: 1.69, ox: "2*" },
  In: { z: 49, name: "Indium", avg: 114.818, mono: 114.903878772, iso: 115, isotopes: [[112.904060451, 0.04281], [114.903878772, 0.95719]], group: 13, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p", en: 1.78, ox: "3*" },
  Sn: { z: 50, name: "Tin", avg: 118.71, mono: 119.902202557, iso: 120, isotopes: [[111.904824894, 97e-4], [113.90278013, 66e-4], [114.903344695, 34e-4], [115.901742825, 0.1454], [116.902954036, 0.0768], [117.90160663, 0.2422], [118.903311266, 0.0859], [119.902202557, 0.3258], [121.903445494, 0.0463], [123.905279619, 0.0579]], group: 14, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p2", en: 1.96, ox: "4*, 2*" },
  Sb: { z: 51, name: "Antimony", avg: 121.76, mono: 120.903811353, iso: 121, isotopes: [[120.903811353, 0.5721], [122.904215292, 0.4279]], group: 15, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p3", en: 2.05, ox: "5, 3*, -3" },
  Te: { z: 52, name: "Tellurium", avg: 127.6, mono: 129.906222745, iso: 130, isotopes: [[119.904065779, 9e-4], [121.903044708, 0.0255], [122.904271022, 89e-4], [123.902818341, 0.0474], [124.904431178, 0.0707], [125.903312144, 0.1884], [127.904461237, 0.3174], [129.906222745, 0.3408]], group: 16, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p4", en: 2.1, ox: "6, 4*, -2" },
  I: { z: 53, name: "Iodine", avg: 126.90447, mono: 126.904472592, iso: 127, isotopes: [[126.904472592, 1]], group: 17, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p5", en: 2.66, ox: "7, 5, 1, -1*" },
  Xe: { z: 54, name: "Xenon", avg: 131.293, mono: 131.904155083, iso: 132, isotopes: [[123.905885174, 95e-5], [125.904297422, 89e-5], [127.903530753, 0.0191], [128.904780857, 0.26401], [129.903509346, 0.04071], [130.905084128, 0.21232], [131.904155083, 0.26909], [133.90539303, 0.10436], [135.907214474, 0.08857]], group: 18, period: 5, block: "p", config: "[Kr] 4d10 5s2 5p6", ox: "2, 4, 6" },
  Cs: { z: 55, name: "Caesium", avg: 132.905452, mono: 132.905451958, iso: 133, isotopes: [[132.905451958, 1]], group: 1, period: 6, block: "s", config: "[Xe] 6s", en: 0.79, ox: "1*" },
  Ba: { z: 56, name: "Barium", avg: 137.327, mono: 137.905247059, iso: 138, isotopes: [[129.906326002, 11e-4], [131.905061231, 1e-3], [133.904508249, 0.0242], [134.905688447, 0.0659], [135.9045758, 0.0785], [136.905827207, 0.1123], [137.905247059, 0.717]], group: 2, period: 6, block: "s", config: "[Xe] 6s2", en: 0.89, ox: "2*" },
  La: { z: 57, name: "Lanthanum", avg: 138.90547, mono: 138.906362927, iso: 139, isotopes: [[137.907124041, 888e-6], [138.906362927, 0.999112]], group: 3, period: 6, block: "f", config: "[Xe] 5d 6s2", en: 1.1, ox: "3*" },
  Ce: { z: 58, name: "Cerium", avg: 140.116, mono: 139.905448433, iso: 140, isotopes: [[135.907129256, 185e-5], [137.90599418, 251e-5], [139.905448433, 0.8845], [141.909250208, 0.11114]], group: 3, period: 6, block: "f", config: "[Xe] 4f 5d 6s2", en: 1.12, ox: "4, 3*" },
  Pr: { z: 59, name: "Praseodymium", avg: 140.90766, mono: 140.907659604, iso: 141, isotopes: [[140.907659604, 1]], group: 3, period: 6, block: "f", config: "[Xe] 4f3 6s2", en: 1.13, ox: "4, 3*" },
  Nd: { z: 60, name: "Neodymium", avg: 144.242, mono: 141.907728824, iso: 142, isotopes: [[141.907728824, 0.27152], [142.909819815, 0.12174], [143.910092798, 0.23798], [144.912579151, 0.08293], [145.913122459, 0.17189], [147.916899027, 0.05756], [149.920901322, 0.05638]], group: 3, period: 6, block: "f", config: "[Xe] 4f4 6s2", en: 1.14, ox: "3*" },
  Pm: { z: 61, name: "Promethium", avg: 144.912756, mono: 144.912755748, iso: 145, isotopes: [[144.912755748, 1]], group: 3, period: 6, block: "f", config: "[Xe] 4f5 6s2", en: 1.13, ox: "3*" },
  Sm: { z: 62, name: "Samarium", avg: 150.36, mono: 151.919738646, iso: 152, isotopes: [[143.912006285, 0.0308], [146.914904401, 0.15], [147.914829233, 0.1125], [148.917191211, 0.1382], [149.917281993, 0.0737], [151.919738646, 0.2674], [153.922215756, 0.2274]], group: 3, period: 6, block: "f", config: "[Xe] 4f6 6s2", en: 1.17, ox: "3*, 2" },
  Eu: { z: 63, name: "Europium", avg: 151.964, mono: 152.921236789, iso: 153, isotopes: [[150.919856606, 0.4781], [152.921236789, 0.5219]], group: 3, period: 6, block: "f", config: "[Xe] 4f7 6s2", en: 1.2, ox: "3*, 2" },
  Gd: { z: 64, name: "Gadolinium", avg: 157.249, mono: 157.9241112, iso: 158, isotopes: [[151.919798414, 204e-5], [153.920872974, 0.02187], [154.922629356, 0.14828], [155.92213012, 0.20493], [156.923967424, 0.15657], [157.9241112, 0.2482], [159.927061202, 0.21811]], group: 3, period: 6, block: "f", config: "[Xe] 4f7 5d 6s2", en: 1.2, ox: "3*" },
  Tb: { z: 65, name: "Terbium", avg: 158.925354, mono: 158.925353707, iso: 159, isotopes: [[158.925353707, 1]], group: 3, period: 6, block: "f", config: "[Xe] 4f9 6s2", en: 1.2, ox: "4, 3*" },
  Dy: { z: 66, name: "Dysprosium", avg: 162.5, mono: 163.929180819, iso: 164, isotopes: [[155.924283593, 56e-5], [157.924414817, 95e-5], [159.925203578, 0.02329], [160.926939425, 0.18889], [161.926804507, 0.25475], [162.928737221, 0.24896], [163.929180819, 0.2826]], group: 3, period: 6, block: "f", config: "[Xe] 4f10 6s2", en: 1.22, ox: "3*" },
  Ho: { z: 67, name: "Holmium", avg: 164.930329, mono: 164.930329116, iso: 165, isotopes: [[164.930329116, 1]], group: 3, period: 6, block: "f", config: "[Xe] 4f11 6s2", en: 1.23, ox: "3*" },
  Er: { z: 68, name: "Erbium", avg: 167.259, mono: 165.930301067, iso: 166, isotopes: [[161.928787299, 139e-5], [163.929207739, 0.01601], [165.930301067, 0.33503], [166.932056192, 0.22869], [167.932378282, 0.26978], [169.935471933, 0.1491]], group: 3, period: 6, block: "f", config: "[Xe] 4f12 6s2", en: 1.24, ox: "3*" },
  Tm: { z: 69, name: "Thulium", avg: 168.934219, mono: 168.934218956, iso: 169, isotopes: [[168.934218956, 1]], group: 3, period: 6, block: "f", config: "[Xe] 4f13 6s2", en: 1.25, ox: "3*, 2" },
  Yb: { z: 70, name: "Ytterbium", avg: 173.045, mono: 173.938867545, iso: 174, isotopes: [[167.933891297, 126e-5], [169.934767242, 0.03023], [170.936331515, 0.14216], [171.936386654, 0.21754], [172.938216211, 0.16098], [173.938867545, 0.31896], [175.942574706, 0.12887]], group: 3, period: 6, block: "f", config: "[Xe] 4f14 6s2", en: 1.1, ox: "3*, 2" },
  Lu: { z: 71, name: "Lutetium", avg: 174.96669, mono: 174.940777211, iso: 175, isotopes: [[174.940777211, 0.97414], [175.942691711, 0.02586]], group: 3, period: 6, block: "f", config: "[Xe] 4f14 5d 6s2", en: 1.27, ox: "3*" },
  Hf: { z: 72, name: "Hafnium", avg: 178.486, mono: 179.946559537, iso: 180, isotopes: [[173.940048377, 161e-5], [175.941409797, 0.0524], [176.943230187, 0.1858], [177.943708322, 0.2728], [178.945825705, 0.1363], [179.946559537, 0.35109]], group: 4, period: 6, block: "d", config: "[Xe] 4f14 5d2 6s2", en: 1.3, ox: "4*" },
  Ta: { z: 73, name: "Tantalum", avg: 180.94788, mono: 180.947998528, iso: 181, isotopes: [[179.947467589, 118e-6], [180.947998528, 0.999882]], group: 5, period: 6, block: "d", config: "[Xe] 4f14 5d3 6s2", en: 1.5, ox: "5*" },
  W: { z: 74, name: "Tungsten", avg: 183.84, mono: 183.95093318, iso: 184, isotopes: [[179.946713304, 12e-4], [181.948205636, 0.265], [182.950224416, 0.1431], [183.95093318, 0.3064], [185.95436514, 0.2843]], group: 6, period: 6, block: "d", config: "[Xe] 4f14 5d4 6s2", en: 2.36, ox: "6*, 5, 4, 3, 2, 0" },
  Re: { z: 75, name: "Rhenium", avg: 186.207, mono: 186.955752217, iso: 187, isotopes: [[184.95295832, 0.374], [186.955752217, 0.626]], group: 7, period: 6, block: "d", config: "[Xe] 4f14 5d5 6s2", en: 1.9, ox: "7, 6, 4, 2, -1" },
  Os: { z: 76, name: "Osmium", avg: 190.23, mono: 191.961478765, iso: 192, isotopes: [[183.952492919, 2e-4], [185.953837569, 0.0159], [186.955749569, 0.0196], [187.955837292, 0.1324], [188.958145949, 0.1615], [189.958445442, 0.2626], [191.961478765, 0.4078]], group: 8, period: 6, block: "d", config: "[Xe] 4f14 5d6 6s2", en: 2.2, ox: "8, 6, 4*, 3, 2, 0, -2" },
  Ir: { z: 77, name: "Iridium", avg: 192.217, mono: 192.962923753, iso: 193, isotopes: [[190.960591455, 0.3723], [192.962923753, 0.6277]], group: 9, period: 6, block: "d", config: "[Xe] 4f14 5d7 6s2", en: 2.2, ox: "6, 4*, 3, 2, 1*, 0, -1" },
  Pt: { z: 78, name: "Platinum", avg: 195.084, mono: 194.964794325, iso: 195, isotopes: [[189.959949823, 12e-5], [191.961042667, 782e-5], [193.962683498, 0.32864], [194.964794325, 0.33775], [195.964954648, 0.25211], [197.967896718, 0.07356]], group: 10, period: 6, block: "d", config: "[Xe] 4f14 5d9 6s", en: 2.28, ox: "4*, 2*, 0" },
  Au: { z: 79, name: "Gold", avg: 196.96657, mono: 196.966570103, iso: 197, isotopes: [[196.966570103, 1]], group: 11, period: 6, block: "d", config: "[Xe] 4f14 5d10 6s", en: 2.54, ox: "3*, 1" },
  Hg: { z: 80, name: "Mercury", avg: 200.592, mono: 201.970643604, iso: 202, isotopes: [[195.965833445, 15e-4], [197.966769177, 0.1004], [198.968280994, 0.1694], [199.968326941, 0.2314], [200.970303054, 0.1317], [201.970643604, 0.2974], [203.973494037, 0.0682]], group: 12, period: 6, block: "d", config: "[Xe] 4f14 5d10 6s2", en: 2, ox: "2*, 1" },
  Tl: { z: 81, name: "Thallium", avg: 204.38, mono: 204.974427318, iso: 205, isotopes: [[202.972344098, 0.2952], [204.974427318, 0.7048]], group: 13, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p", en: 2.04, ox: "3, 1*" },
  Pb: { z: 82, name: "Lead", avg: 207.217, mono: 207.976652005, iso: 208, isotopes: [[203.973043506, 0.014], [205.97446521, 0.241], [206.975896821, 0.221], [207.976652005, 0.524]], group: 14, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p2", en: 2.33, ox: "4, 2*" },
  Bi: { z: 83, name: "Bismuth", avg: 208.9804, mono: 208.980398599, iso: 209, isotopes: [[208.980398599, 1]], group: 15, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p3", en: 2.02, ox: "5, 3*" },
  Po: { z: 84, name: "Polonium", avg: 208.98243, mono: 208.982430361, iso: 209, isotopes: [[208.982430361, 1]], group: 16, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p4", en: 2, ox: "6, 4*, 2" },
  At: { z: 85, name: "Astatine", avg: 209.987147, mono: 209.987147423, iso: 210, isotopes: [[209.987147423, 1]], group: 17, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p5", en: 2.2, ox: "7, 5, 3, 1, -1*" },
  Rn: { z: 86, name: "Radon", avg: 222.017576, mono: 222.017576017, iso: 222, isotopes: [[222.017576017, 1]], group: 18, period: 6, block: "p", config: "[Xe] 4f14 5d10 6s2 6p6", ox: "2*" },
  Fr: { z: 87, name: "Francium", avg: 223.019734, mono: 223.019734241, iso: 223, isotopes: [[223.019734241, 1]], group: 1, period: 7, block: "s", config: "[Rn] 7s", en: 0.7, ox: "1*" },
  Ra: { z: 88, name: "Radium", avg: 226.025408, mono: 226.025408186, iso: 226, isotopes: [[226.025408186, 1]], group: 2, period: 7, block: "s", config: "[Rn] 7s2", en: 0.9, ox: "2*" },
  Ac: { z: 89, name: "Actinium", avg: 227.027751, mono: 227.027750594, iso: 227, isotopes: [[227.027750594, 1]], group: 3, period: 7, block: "f", config: "[Rn] 6d 7s2", en: 1.1, ox: "3*" },
  Th: { z: 90, name: "Thorium", avg: 232.0377, mono: 232.038053606, iso: 232, isotopes: [[230.033132267, 2e-4], [232.038053606, 0.9998]], group: 3, period: 7, block: "f", config: "[Rn] 6d2 7s2", en: 1.3, ox: "4*" },
  Pa: { z: 91, name: "Protactinium", avg: 231.03588, mono: 231.0358825, iso: 231, isotopes: [[231.0358825, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f2 6d 7s2", en: 1.5, ox: "5*, 4" },
  U: { z: 92, name: "Uranium", avg: 238.02891, mono: 238.050786936, iso: 238, isotopes: [[234.040950296, 54e-6], [235.043928117, 7204e-6], [238.050786936, 0.992742]], group: 3, period: 7, block: "f", config: "[Rn] 5f3 6d 7s2", en: 1.38, ox: "6*, 5, 4, 3" },
  Np: { z: 93, name: "Neptunium", avg: 237.048172, mono: 237.04817164, iso: 237, isotopes: [[237.04817164, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f4 6d 7s2", en: 1.36, ox: "6, 5*, 4, 3" },
  Pu: { z: 94, name: "Plutonium", avg: 244.064204, mono: 244.064204401, iso: 244, isotopes: [[244.064204401, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f6 7s2", en: 1.28, ox: "6, 5, 4*, 3" },
  Am: { z: 95, name: "Americium", avg: 243.06138, mono: 243.061379889, iso: 243, isotopes: [[243.061379889, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f7 7s2", en: 1.3, ox: "6, 5, 4, 3*" },
  Cm: { z: 96, name: "Curium", avg: 247.070353, mono: 247.070352678, iso: 247, isotopes: [[247.070352678, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f7 6d 7s2", en: 1.3, ox: "4, 3*" },
  Bk: { z: 97, name: "Berkelium", avg: 247.070306, mono: 247.070305889, iso: 247, isotopes: [[247.070305889, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f9 7s2", en: 1.3, ox: "4, 3*" },
  Cf: { z: 98, name: "Californium", avg: 251.079587, mono: 251.079587171, iso: 251, isotopes: [[251.079587171, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f10 7s2", en: 1.3, ox: "4, 3*" },
  Es: { z: 99, name: "Einsteinium", avg: 252.082979, mono: 252.082979173, iso: 252, isotopes: [[252.082979173, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f11 7s2", en: 1.3, ox: "3*" },
  Fm: { z: 100, name: "Fermium", avg: 257.095105, mono: 257.095105419, iso: 257, isotopes: [[257.095105419, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f12 7s2", en: 1.3, ox: "3*" },
  Md: { z: 101, name: "Mendelevium", avg: 258.098434, mono: 258.098433634, iso: 258, isotopes: [[258.098433634, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f13 7s2", en: 1.3, ox: "3*" },
  No: { z: 102, name: "Nobelium", avg: 259.100998, mono: 259.100998364, iso: 259, isotopes: [[259.100998364, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f14 7s2", en: 1.3, ox: "3, 2*" },
  Lr: { z: 103, name: "Lawrencium", avg: 262.109615, mono: 262.109615, iso: 262, isotopes: [[262.109615, 1]], group: 3, period: 7, block: "f", config: "[Rn] 5f14 6d 7s2", en: 1.3, ox: "3*" },
  D: { z: 1, name: "Deuterium", avg: 2.014101778, mono: 2.014101778, iso: 2, isotopes: [[2.014101778, 1]], group: 1, period: 1, block: "s", config: "1s", en: 2.2, ox: "1" },
  T: { z: 1, name: "Tritium", avg: 3.016049281, mono: 3.016049281, iso: 3, isotopes: [[3.016049281, 1]], group: 1, period: 1, block: "s", config: "1s", en: 2.2, ox: "1" }
};
var ELECTRON_MASS = 548579909e-12;
var FARADAY = 96485.33212;
var GAS_CONSTANT = 8.314462618;

// src/chem/formula.ts
var FormulaError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "FormulaError";
  }
};
var ABBREVIATIONS = {
  // alkyl / aryl
  Me: "CH3",
  Et: "C2H5",
  nPr: "C3H7",
  iPr: "C3H7",
  Bu: "C4H9",
  nBu: "C4H9",
  iBu: "C4H9",
  sBu: "C4H9",
  tBu: "C4H9",
  Cy: "C6H11",
  Ph: "C6H5",
  Bn: "C7H7",
  Tol: "C7H7",
  Xyl: "C8H9",
  Mes: "C9H11",
  Dipp: "C12H17",
  Ad: "C10H15",
  // acyl / sulfonyl / protecting groups
  Ac: "C2H3O",
  Bz: "C7H5O",
  Piv: "C5H9O",
  Tf: "CF3SO2",
  Ts: "C7H7SO2",
  Ms: "CH3SO2",
  Boc: "C5H9O2",
  Cbz: "C8H7O2",
  Fmoc: "C15H11O2",
  TMS: "C3H9Si",
  TES: "C6H15Si",
  TBS: "C6H15Si",
  TBDMS: "C6H15Si",
  TIPS: "C9H21Si",
  TBDPS: "C16H19Si",
  pin: "C6H12O2",
  // cyclopentadienyls and other organometallic ligands
  Cp: "C5H5",
  "Cp*": "C10H15",
  "Cp'": "C6H7",
  Ind: "C9H7",
  Tp: "C9H10BN6",
  "Tp*": "C15H22BN6",
  cod: "C8H12",
  nbd: "C7H8",
  dba: "C17H14O",
  acac: "C5H7O2",
  hfac: "C5HF6O2",
  py: "C5H5N",
  Py: "C5H5N",
  bpy: "C10H8N2",
  bipy: "C10H8N2",
  dtbbpy: "C18H24N2",
  phen: "C12H8N2",
  tpy: "C15H11N3",
  terpy: "C15H11N3",
  en: "C2H8N2",
  tmeda: "C6H16N2",
  TMEDA: "C6H16N2",
  dppm: "C25H22P2",
  dppe: "C26H24P2",
  dppp: "C27H26P2",
  dppf: "C34H28FeP2",
  dmpe: "C6H16P2",
  Xantphos: "C39H32OP2",
  IMes: "C21H24N2",
  SIMes: "C21H26N2",
  IPr: "C27H36N2",
  SIPr: "C27H38N2",
  BArF: "C32H12BF24",
  BArF4: "C32H12BF24",
  BArF24: "C32H12BF24",
  ppy: "C11H8N",
  pz: "C3H3N2",
  // tetra-n-butylammonium salts: TBAPF6, TBABF4, TBAClO4
  TBA: "C16H36N",
  // solvents, bases and reagents commonly written as abbreviations
  THF: "C4H8O",
  thf: "C4H8O",
  DMF: "C3H7NO",
  dmf: "C3H7NO",
  DMSO: "C2H6OS",
  dmso: "C2H6OS",
  DME: "C4H10O2",
  dme: "C4H10O2",
  DCM: "CH2Cl2",
  TFA: "C2HF3O2",
  DMAP: "C7H10N2",
  DBU: "C9H16N2",
  DIPEA: "C8H19N"
};
var ABBREVIATION_KEYS = Object.keys(ABBREVIATIONS).sort((a, b) => b.length - a.length);
var PREFIXED_ALKYLS = ["tBu", "iPr", "iBu"];
var OPENERS = { "(": ")", "[": "]", "{": "}" };
var CLOSERS = /* @__PURE__ */ new Set([")", "]", "}"]);
var SEPARATORS = /* @__PURE__ */ new Set([".", "*"]);
var SUBSCRIPTS = {
  "\u2080": "0",
  "\u2081": "1",
  "\u2082": "2",
  "\u2083": "3",
  "\u2084": "4",
  "\u2085": "5",
  "\u2086": "6",
  "\u2087": "7",
  "\u2088": "8",
  "\u2089": "9"
};
var SUPERSCRIPTS = {
  "\u2070": "0",
  "\xB9": "1",
  "\xB2": "2",
  "\xB3": "3",
  "\u2074": "4",
  "\u2075": "5",
  "\u2076": "6",
  "\u2077": "7",
  "\u2078": "8",
  "\u2079": "9",
  "\u207A": "+",
  "\u207B": "-"
};
function normalize(input) {
  let s = input.trim();
  s = s.replace(/[\u2212\u2013\u2014]/g, "-");
  s = s.replace(/[·•∙⋅]/g, ".");
  s = s.replace(/[₀-₉]/g, (c2) => SUBSCRIPTS[c2]);
  s = s.replace(/\s+/g, "");
  return s;
}
function splitCharge(s) {
  let m = s.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻]+)$/);
  if (m) {
    const digits = m[1].replace(/./g, (c2) => SUPERSCRIPTS[c2]);
    const signs = m[2];
    return { body: s.slice(0, -m[0].length), charge: chargeValue(digits, signs.replace(/./g, (c2) => SUPERSCRIPTS[c2])) };
  }
  m = s.match(/\^(\d*)([+-]+)$/) || s.match(/\^([+-])(\d+)$/);
  if (m) {
    const [digits, signs] = /\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]];
    return { body: s.slice(0, -m[0].length), charge: chargeValue(digits, signs) };
  }
  m = s.match(/([\])}])(\d*)([+-]+)$/);
  if (m) {
    return { body: s.slice(0, -(m[0].length - 1)), charge: chargeValue(m[2], m[3]) };
  }
  m = s.match(/([+-])(\d+)$/);
  if (m) return { body: s.slice(0, -m[0].length), charge: chargeValue(m[2], m[1]) };
  m = s.match(/([+-]+)$/);
  if (m) return { body: s.slice(0, -m[0].length), charge: chargeValue("", m[1]) };
  return { body: s, charge: 0 };
}
function chargeValue(digits, signs) {
  const sign = signs[0] === "-" ? -1 : 1;
  if (signs.length > 1) {
    if (digits) throw new FormulaError(`unclear charge "${digits}${signs}"`);
    if (!/^(\++|-+)$/.test(signs)) throw new FormulaError(`unclear charge "${signs}"`);
    return sign * signs.length;
  }
  return sign * (digits ? parseInt(digits, 10) : 1);
}
var abbreviationCache = /* @__PURE__ */ new Map();
function abbreviationCounts(key) {
  let counts = abbreviationCache.get(key);
  if (!counts) {
    counts = parseFormula(ABBREVIATIONS[key]).counts;
    abbreviationCache.set(key, counts);
  }
  return counts;
}
function addInto(target, source, factor) {
  for (const [el, n] of Object.entries(source)) {
    target[el] = (target[el] ?? 0) + n * factor;
  }
}
var Scanner = class {
  constructor(s) {
    this.pos = 0;
    this.s = s;
  }
  fail(message) {
    const where = this.pos < this.s.length ? ` at "${this.s.slice(this.pos, this.pos + 6)}"` : "";
    throw new FormulaError(message + where);
  }
  readInt() {
    const m = /^\d+/.exec(this.s.slice(this.pos));
    if (!m) return void 0;
    this.pos += m[0].length;
    return parseInt(m[0], 10);
  }
  /** Leading multiplier of a formula or solvate part: "2", "0.5", "1.5". */
  readMultiplier() {
    const m = /^(\d+(?:\.\d+)?|\.\d+)(?=[A-Za-z([{])/.exec(this.s.slice(this.pos));
    if (!m) return void 0;
    this.pos += m[0].length;
    return parseFloat(m[0]);
  }
  /** formula := [mult] sequence { ("." | "*") [mult] sequence } */
  parseTop() {
    const total = {};
    for (; ; ) {
      const mult = this.readMultiplier() ?? 1;
      const start = this.pos;
      const part = this.parseSequence(0);
      if (this.pos === start) this.fail("expected an element");
      addInto(total, part, mult);
      if (this.pos >= this.s.length) return total;
      const ch = this.s[this.pos];
      if (SEPARATORS.has(ch)) {
        this.pos++;
        continue;
      }
      if (CLOSERS.has(ch)) this.fail(`unmatched "${ch}"`);
      this.fail(`unexpected "${ch}"`);
    }
  }
  parseSequence(depth) {
    const counts = {};
    while (this.pos < this.s.length) {
      const ch = this.s[this.pos];
      if (ch in OPENERS) {
        this.pos++;
        const inner = this.parseSequence(depth + 1);
        if (this.s[this.pos] !== OPENERS[ch]) this.fail(`missing "${OPENERS[ch]}"`);
        this.pos++;
        const n2 = this.readInt() ?? 1;
        if (n2 === 0) this.fail("count of 0");
        addInto(counts, inner, n2);
        continue;
      }
      if (CLOSERS.has(ch)) {
        if (depth === 0) this.fail(`unmatched "${ch}"`);
        return counts;
      }
      if (SEPARATORS.has(ch)) {
        if (depth > 0) this.fail(`"${ch}" inside brackets`);
        return counts;
      }
      const unit = this.readUnit();
      const n = this.readInt() ?? 1;
      if (n === 0) this.fail("count of 0");
      addInto(counts, unit, n);
    }
    if (depth > 0) this.fail("missing closing bracket");
    return counts;
  }
  /** One element symbol or abbreviation. */
  readUnit() {
    const rest = this.s.slice(this.pos);
    for (const key of ABBREVIATION_KEYS) {
      if (rest.startsWith(key)) {
        this.pos += key.length;
        return abbreviationCounts(key);
      }
    }
    const m = /^[A-Z][a-z]?/.exec(rest);
    if (!m) this.fail(/^[a-z]/.test(rest) ? "element symbols start with a capital letter" : "unexpected character");
    const two = m[0];
    if (two.length === 2 && ELEMENTS[two]) {
      const one2 = two[0];
      const prefersAlkyl = ELEMENTS[one2] && one2 !== "D" && one2 !== "T" && PREFIXED_ALKYLS.some((a) => rest.startsWith(a, 1));
      if (!prefersAlkyl) {
        this.pos += 2;
        return { [two]: 1 };
      }
    }
    const one = rest[0];
    if (ELEMENTS[one]) {
      this.pos += 1;
      return { [one]: 1 };
    }
    this.fail(`unknown element "${two}"`);
  }
};
function parseFormula(input) {
  const normalized = normalize(input);
  if (!normalized) throw new FormulaError("empty formula");
  const { body, charge } = splitCharge(normalized);
  if (!body) throw new FormulaError("empty formula");
  const scanner = new Scanner(body);
  const counts = scanner.parseTop();
  for (const [el, n] of Object.entries(counts)) if (n === 0) delete counts[el];
  if (Object.keys(counts).length === 0) throw new FormulaError("no atoms");
  return { counts, charge };
}
function tryParseFormula(input) {
  try {
    return parseFormula(input);
  } catch {
    return void 0;
  }
}
function molarMass(counts) {
  let m = 0;
  for (const [el, n] of Object.entries(counts)) m += ELEMENTS[el].avg * n;
  return m;
}
function monoisotopicMass(counts) {
  let m = 0;
  for (const [el, n] of Object.entries(counts)) m += ELEMENTS[el].mono * n;
  return m;
}
function hillOrder(counts) {
  const els = Object.keys(counts).filter((el) => counts[el] !== 0);
  const hasC = els.includes("C");
  return els.sort((a, b) => {
    if (hasC) {
      const rank = (e) => e === "C" ? 0 : e === "H" ? 1 : 2;
      const d = rank(a) - rank(b);
      if (d !== 0) return d;
    }
    return a < b ? -1 : a > b ? 1 : 0;
  });
}
function formatCount(n) {
  if (n === 1) return "";
  if (Number.isInteger(n)) return String(n);
  return String(Math.round(n * 100) / 100);
}
function hillFormula(counts) {
  return hillOrder(counts).map((el) => el + formatCount(counts[el])).join("");
}
function chargeLabel(charge) {
  if (charge === 0) return "";
  const sign = charge > 0 ? "+" : "-";
  return Math.abs(charge) === 1 ? sign : `${Math.abs(charge)}${sign}`;
}
function composition(counts) {
  const total = molarMass(counts);
  return hillOrder(counts).map((el) => ({ element: el, percent: 100 * ELEMENTS[el].avg * counts[el] / total }));
}
function formulaPieces(formula) {
  const pieces = [];
  let body = formula;
  let charge = "";
  try {
    const split = splitCharge(normalize(formula));
    if (split.charge !== 0) {
      body = split.body;
      charge = chargeLabel(split.charge);
    }
  } catch {
  }
  const re = /(\d+(?:\.\d+)?)|([^\d]+)/g;
  let m;
  let prev = "";
  while (m = re.exec(body)) {
    if (m[1]) {
      const isMultiplier = prev === "" || /[.·*]$/.test(prev);
      pieces.push({ text: m[1], kind: isMultiplier ? "text" : "sub" });
      prev = m[1];
    } else {
      const text = m[2].replace(/\./g, "\xB7");
      pieces.push({ text, kind: "text" });
      prev = m[2];
    }
  }
  if (charge) pieces.push({ text: charge, kind: "sup" });
  return pieces;
}

// src/chem/units.ts
var MICRO = "(?:\xB5|\u03BC|u|mc)";
var UNIT_TABLE = [
  ["kg", { kind: "mass", factor: 1e3 }],
  ["g", { kind: "mass", factor: 1 }],
  ["mg", { kind: "mass", factor: 1e-3 }],
  [`${MICRO}g`, { kind: "mass", factor: 1e-6 }],
  ["L", { kind: "volume", factor: 1 }],
  ["mL", { kind: "volume", factor: 1e-3 }],
  ["ml", { kind: "volume", factor: 1e-3 }],
  [`${MICRO}L`, { kind: "volume", factor: 1e-6 }],
  [`${MICRO}l`, { kind: "volume", factor: 1e-6 }],
  ["mol", { kind: "amount", factor: 1 }],
  ["mmol", { kind: "amount", factor: 1e-3 }],
  [`${MICRO}mol`, { kind: "amount", factor: 1e-6 }],
  ["nmol", { kind: "amount", factor: 1e-9 }],
  ["equiv\\.?", { kind: "equiv", factor: 1 }],
  ["equivalents?", { kind: "equiv", factor: 1 }],
  ["eq\\.?", { kind: "equiv", factor: 1 }],
  ["mol ?%", { kind: "equiv", factor: 0.01 }],
  ["M", { kind: "molarity", factor: 1 }],
  ["mM", { kind: "molarity", factor: 1e-3 }],
  [`${MICRO}M`, { kind: "molarity", factor: 1e-6 }],
  ["mol/L", { kind: "molarity", factor: 1 }],
  ["mol L-1", { kind: "molarity", factor: 1 }],
  ["N", { kind: "molarity", factor: 1 }],
  ["g/mL", { kind: "density", factor: 1 }],
  ["g/ml", { kind: "density", factor: 1 }],
  ["g mL-1", { kind: "density", factor: 1 }],
  ["g/cm3", { kind: "density", factor: 1 }],
  ["g/cm\\^3", { kind: "density", factor: 1 }],
  ["g cm-3", { kind: "density", factor: 1 }],
  ["g/cc", { kind: "density", factor: 1 }],
  ["kg/L", { kind: "density", factor: 1 }],
  ["g/mol", { kind: "molarMass", factor: 1 }],
  ["g mol-1", { kind: "molarMass", factor: 1 }],
  ["Da", { kind: "molarMass", factor: 1 }],
  ["wt ?%", { kind: "fraction", factor: 0.01 }],
  ["%", { kind: "fraction", factor: 0.01 }],
  ["C", { kind: "charge", factor: 1 }],
  ["mC", { kind: "charge", factor: 1e-3 }],
  ["A", { kind: "current", factor: 1 }],
  ["mA", { kind: "current", factor: 1e-3 }],
  [`${MICRO}A`, { kind: "current", factor: 1e-6 }],
  ["nA", { kind: "current", factor: 1e-9 }],
  ["s", { kind: "time", factor: 1 }],
  ["sec", { kind: "time", factor: 1 }],
  ["min", { kind: "time", factor: 60 }],
  ["h", { kind: "time", factor: 3600 }],
  ["hr?s?", { kind: "time", factor: 3600 }],
  ["e[-\u2212]?", { kind: "electrons", factor: 1 }],
  ["electrons?", { kind: "electrons", factor: 1 }],
  ["cm2", { kind: "area", factor: 1 }],
  ["cm\\^2", { kind: "area", factor: 1 }],
  ["cm\xB2", { kind: "area", factor: 1 }],
  ["mm2", { kind: "area", factor: 0.01 }],
  ["mm\xB2", { kind: "area", factor: 0.01 }],
  ["V", { kind: "potential", factor: 1 }],
  ["mV", { kind: "potential", factor: 1e-3 }]
];
var UNIT_PATTERNS = UNIT_TABLE.map(([pattern, def]) => ({
  re: new RegExp(`^(?:${pattern})(?![A-Za-z0-9\xB5\u03BC\xB2^/])`),
  def
}));
var NUMBER_RE = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*/;
function parseQuantity(text, allowed) {
  const t = text.trim().replace(/[\u2212]/g, "-");
  const num2 = NUMBER_RE.exec(t);
  if (!num2) return void 0;
  const value = parseFloat(num2[1]);
  if (!Number.isFinite(value)) return void 0;
  const after = t.slice(num2[0].length);
  let best;
  for (const { re, def } of UNIT_PATTERNS) {
    if (allowed && !allowed.includes(def.kind)) continue;
    const m = re.exec(after);
    if (m && (!best || m[0].length > best.len)) best = { len: m[0].length, def };
  }
  if (!best) return void 0;
  return { value: value * best.def.factor, kind: best.def.kind, rest: after.slice(best.len).trim() };
}
function parseElectrons(text) {
  const t = text.trim();
  const m = /^n\s*=\s*(\d+(?:\.\d+)?)$/.exec(t);
  if (m) return parseFloat(m[1]);
  const q = parseQuantity(t, ["electrons"]);
  return q && !q.rest ? q.value : void 0;
}
function sig(value, sigFigs = 3) {
  if (!Number.isFinite(value)) return "\u2014";
  if (value === 0) return "0";
  const digits = Math.floor(Math.log10(Math.abs(value)));
  const decimals = Math.max(0, sigFigs - 1 - digits);
  if (decimals > 8) return value.toExponential(sigFigs - 1);
  const rounded = Number(value.toFixed(decimals));
  return rounded.toFixed(decimals);
}
function halfUp(value, decimals) {
  const f = 10 ** decimals;
  return (Math.round(value * f + Math.sign(value) * 1e-6) / f).toFixed(decimals);
}
function formatMolarMass(mw) {
  return halfUp(mw, 2);
}
function formatMass(grams) {
  const mg = grams * 1e3;
  if (mg >= 1e3) return `${sig(grams)} g`;
  if (mg >= 1) return `${sig(mg)} mg`;
  return `${sig(mg * 1e3)} \xB5g`;
}
function formatVolume(liters) {
  const mL = liters * 1e3;
  if (mL >= 1e3) return `${sig(liters)} L`;
  if (mL >= 1) return `${sig(mL)} mL`;
  return `${sig(mL * 1e3)} \xB5L`;
}
function formatAmount(mol) {
  const mmol = mol * 1e3;
  if (mmol >= 1e3) return `${sig(mol)} mol`;
  if (mmol >= 0.1) return `${sig(mmol)} mmol`;
  return `${sig(mmol * 1e3)} \xB5mol`;
}
function formatMmol(mol) {
  return sig(mol * 1e3);
}
function formatEquiv(equiv) {
  if (!Number.isFinite(equiv)) return "\u2014";
  if (equiv >= 100) return equiv.toFixed(0);
  if (equiv >= 0.1) return equiv.toFixed(2);
  return sig(equiv, 2);
}
function formatCharge(coulomb) {
  if (Math.abs(coulomb) >= 1) return `${sig(coulomb)} C`;
  return `${sig(coulomb * 1e3)} mC`;
}

// src/chem/nmr-data.ts
var NMR_SOLVENTS = [
  { name: "CDCl3", aliases: ["chloroform-d", "cdcl3", "chloroform"], h: [7.26], c: [77.16], water: 1.56 },
  { name: "CD2Cl2", aliases: ["dichloromethane-d2", "cd2cl2", "dcm-d2"], h: [5.32], c: [53.84], water: 1.52 },
  { name: "C6D6", aliases: ["benzene-d6", "c6d6"], h: [7.16], c: [128.06], water: 0.4 },
  { name: "CD3CN", aliases: ["acetonitrile-d3", "cd3cn", "mecn-d3"], h: [1.94], c: [1.32, 118.26], water: 2.13 },
  { name: "(CD3)2SO", aliases: ["dmso-d6", "dmso", "(cd3)2so"], h: [2.5], c: [39.52], water: 3.33 },
  { name: "(CD3)2CO", aliases: ["acetone-d6", "acetone", "(cd3)2co"], h: [2.05], c: [29.84, 206.26], water: 2.84 },
  { name: "CD3OD", aliases: ["methanol-d4", "cd3od", "meod"], h: [3.31], c: [49], water: 4.87 },
  { name: "D2O", aliases: ["d2o", "deuterium oxide"], h: [4.79], c: [] },
  { name: "THF-d8", aliases: ["thf-d8", "tetrahydrofuran-d8"], h: [3.58, 1.72], c: [67.21, 25.31], water: 2.46 },
  { name: "toluene-d8", aliases: ["toluene-d8", "c7d8", "tol-d8"], h: [2.08, 6.97, 7.01, 7.09], c: [20.43, 125.13, 127.96, 128.87, 137.48], water: 0.43 },
  { name: "pyridine-d5", aliases: ["pyridine-d5", "py-d5", "c5d5n"], h: [8.74, 7.58, 7.22], c: [150.35, 135.91, 123.87], water: 4.96 }
];
function findSolvent(text) {
  if (!text) return void 0;
  const t = text.trim().toLowerCase().replace(/\s+/g, "");
  return NMR_SOLVENTS.find((s) => s.name.toLowerCase() === t || s.aliases.includes(t));
}
var NMR_IMPURITIES = [
  { name: "acetone", shifts: { CDCl3: "2.17", CD3CN: "2.08", C6D6: "1.55" } },
  { name: "acetonitrile", shifts: { CDCl3: "2.10", CD3CN: "1.96", C6D6: "0.58" } },
  { name: "benzene", shifts: { CDCl3: "7.36", CD3CN: "7.37", C6D6: "7.15" } },
  { name: "chloroform", shifts: { CDCl3: "7.26", CD3CN: "7.58", C6D6: "6.15" } },
  { name: "dichloromethane", shifts: { CDCl3: "5.30", CD3CN: "5.44", C6D6: "4.27" } },
  { name: "diethyl ether", shifts: { CDCl3: "3.48 (q), 1.21 (t)", CD3CN: "3.42 (q), 1.12 (t)", C6D6: "3.26 (q), 1.11 (t)" } },
  { name: "DMF", shifts: { CDCl3: "8.02, 2.96, 2.88", CD3CN: "7.92, 2.89, 2.77" } },
  { name: "DMSO", shifts: { CDCl3: "2.62", CD3CN: "2.50", C6D6: "1.68" } },
  { name: "ethanol", shifts: { CDCl3: "3.72 (q), 1.25 (t)" } },
  { name: "ethyl acetate", shifts: { CDCl3: "4.12 (q), 2.05 (s), 1.26 (t)", CD3CN: "4.06 (q), 1.97 (s), 1.20 (t)", C6D6: "3.89 (q), 1.65 (s), 0.92 (t)" } },
  { name: "hexane", shifts: { CDCl3: "1.26, 0.88", CD3CN: "1.28, 0.89", C6D6: "1.24, 0.89" } },
  { name: "methanol", shifts: { CDCl3: "3.49", CD3CN: "3.28", C6D6: "3.07" } },
  { name: "pentane", shifts: { CDCl3: "1.27, 0.88", CD3CN: "1.29, 0.89", C6D6: "1.23, 0.87" } },
  { name: "pyridine", shifts: { CDCl3: "8.62, 7.68, 7.29" } },
  { name: "tetrahydrofuran", shifts: { CDCl3: "3.76, 1.85", CD3CN: "3.64, 1.80", C6D6: "3.57, 1.40" } },
  { name: "toluene", shifts: { CDCl3: "7.25\u20137.17, 2.36", CD3CN: "2.33", C6D6: "7.13\u20137.02, 2.11" } },
  { name: "triethylamine", shifts: { CDCl3: "2.53 (q), 1.03 (t)", CD3CN: "2.45 (q), 0.96 (t)", C6D6: "2.40 (q), 0.96 (t)" } },
  { name: "water", shifts: { CDCl3: "1.56", CD3CN: "2.13", C6D6: "0.40" } },
  { name: "grease (hydrocarbon)", shifts: { CDCl3: "1.26, 0.86", C6D6: "1.36, 0.92" } },
  { name: "silicone grease", shifts: { CDCl3: "0.07", C6D6: "0.29" } }
];
var NMR_REFERENCES = {
  "1H": "residual solvent signal (or SiMe4 at 0 ppm)",
  "2H": "residual solvent signal",
  "13C": "solvent signal (or SiMe4 at 0 ppm)",
  "11B": "BF3\xB7OEt2 (external, 0 ppm)",
  "15N": "MeNO2 or liquid NH3 (state which)",
  "19F": "CFCl3 (0 ppm) or C6F6 (\u2212164.9 ppm)",
  "29Si": "SiMe4 (0 ppm)",
  "31P": "85% H3PO4 (external, 0 ppm)",
  "77Se": "Me2Se (0 ppm)",
  "119Sn": "SnMe4 (0 ppm)",
  "195Pt": "Na2PtCl6 in D2O (0 ppm)"
};

// src/blocks/nmr.ts
var MULT_RE = /^(?:(?:br|broad|app|apparent)\.?\s*)*(s|d|t|q|p|quint|quin|pent|sext|sex|sept|hept|m|[dtq]{2,5}|dquint|tquint)(?:\s*,?\s*(?:br|broad)\.?)?$/i;
var PARTNERS = { s: 0, d: 1, t: 2, q: 3, p: 4, quint: 4, quin: 4, pent: 4, sext: 5, sex: 5, sept: 6, hept: 6 };
function splittings(mult) {
  if (!mult) return [];
  const m = mult.toLowerCase().replace(/(br|broad|app|apparent)\.?\s*/g, "").replace(/[,\s]/g, "");
  if (m === "m") return void 0;
  if (m in PARTNERS) return PARTNERS[m] ? [PARTNERS[m]] : [];
  const parts = [];
  let rest = m;
  while (rest) {
    const word = ["quint", "quin", "pent", "sext", "sept", "hept"].find((w) => rest.startsWith(w));
    if (word) {
      parts.push(PARTNERS[word]);
      rest = rest.slice(word.length);
      continue;
    }
    const ch = rest[0];
    if (!(ch in PARTNERS) || ch === "s") return void 0;
    parts.push(PARTNERS[ch]);
    rest = rest.slice(1);
  }
  return parts;
}
function nucleusLabel(nucleus) {
  const sup = { "0": "\u2070", "1": "\xB9", "2": "\xB2", "3": "\xB3", "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079" };
  return nucleus.replace(/(\d+)([A-Z][a-z]?)/g, (_, d, el) => [...d].map((c2) => sup[c2]).join("") + el);
}
function defaultDecimals(nucleus) {
  return /^1H|^2H/.test(nucleus) ? 2 : 1;
}
function parseShift(text) {
  const t = text.replace(/[\u2212]/g, "-").replace(/\s*ppm$/i, "").trim();
  const single = num(t);
  if (single !== void 0) return { shift: single };
  const m = /^(-?\d+(?:\.\d+)?)\s*(?:–|—|-|to|\.\.)\s*(-?\d+(?:\.\d+)?)$/.exec(t);
  if (!m) return void 0;
  const a = parseFloat(m[1]);
  const b = parseFloat(m[2]);
  return { shift: Math.max(a, b), low: Math.min(a, b) };
}
function parseJ(text) {
  let t = text.trim();
  let label;
  const lm = /^(\d?J[^=]*?)\s*=\s*(.*)$/.exec(t);
  if (lm) {
    label = lm[1].trim();
    t = lm[2];
  }
  t = t.replace(/\s*Hz$/i, "");
  const parts = t.split(/\s*[,;]\s*|\s+/).filter(Boolean);
  if (parts.length === 0) return void 0;
  const vals = parts.map((p) => num(p));
  if (vals.some((v) => v === void 0)) return void 0;
  return { j: vals, label: label && label !== "J" ? label : void 0 };
}
function readRow(n, parts) {
  const peak = { line: n, shift: NaN, j: [], errors: [] };
  const s = parseShift(parts[0]);
  if (!s) peak.errors.push(`"${parts[0]}" is not a shift in ppm`);
  else {
    peak.shift = s.shift;
    peak.shiftLow = s.low;
  }
  const notes = [];
  for (const raw of parts.slice(1)) {
    const c2 = raw.trim();
    if (!c2) continue;
    if (!peak.mult && MULT_RE.test(c2)) {
      peak.mult = c2.replace(/\s+/g, " ");
      continue;
    }
    const h = /^(\d+(?:\.\d+)?)\s*H$/.exec(c2);
    if (h && peak.nH === void 0) {
      peak.nH = parseFloat(h[1]);
      continue;
    }
    if (peak.j.length === 0 && (/J/.test(c2) || /Hz$/i.test(c2) || peak.mult && /^[\d.,\s]+$/.test(c2))) {
      const j = parseJ(c2);
      if (j) {
        peak.j = j.j;
        peak.jLabel = j.label;
        continue;
      }
    }
    notes.push(c2);
  }
  if (notes.length) peak.assign = notes.join(", ");
  return peak;
}
function parseNmrSentence(text, n = 1) {
  const idx = text.search(/δ|\bdelta\b/i);
  const header = idx > 0 ? text.slice(0, idx).trim() : void 0;
  const body = (idx >= 0 ? text.slice(idx).replace(/^(δ|delta)\s*(\(ppm\))?\s*[:=]?\s*/i, "") : text).replace(/\.\s*$/, "");
  const items = [];
  let depth = 0;
  let cur = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      items.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) items.push(cur);
  const peaks = [];
  for (const item of items) {
    const m = /^\s*([−-]?\d+(?:\.\d+)?(?:\s*[–—-]\s*[−-]?\d+(?:\.\d+)?)?)\s*(?:\((.*)\))?\s*$/.exec(item);
    if (!m) continue;
    const parts = [m[1]];
    if (m[2]) {
      let detail = m[2];
      const jm = /(\d?J[^=,]*=\s*[\d.,\s]+?\s*Hz)/.exec(detail);
      if (jm) {
        parts.push(jm[1]);
        detail = detail.replace(jm[1], "");
      }
      parts.push(...detail.split(",").map((s) => s.trim()).filter(Boolean));
    }
    peaks.push(readRow(n, parts));
  }
  return { header, peaks };
}
function readHeader(spec, header) {
  const nuc = /(\d+[A-Z][a-z]?(?:\{\d+[A-Z][a-z]?\})?)\s*NMR/.exec(header);
  if (nuc) spec.nucleus = nuc[1];
  const paren = /\(([^)]*)\)/.exec(header);
  if (paren) {
    for (const part of paren[1].split(",").map((s) => s.trim())) {
      const f = /^(\d+(?:\.\d+)?)\s*MHz$/i.exec(part);
      if (f) spec.freq = parseFloat(f[1]);
      else if (/K$|°C$/.test(part)) spec.temperature = part;
      else if (findSolvent(part)) spec.solvent = part;
    }
  }
}
function asciiDigits(text) {
  return text.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (c2) => String("\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079".indexOf(c2) >= 0 ? "\u2070\xB9\xB2\xB3\u2074\u2075\u2076\u2077\u2078\u2079".indexOf(c2) : "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089".indexOf(c2)));
}
function parseNmr(source, defaults = {}) {
  const spec = { nucleus: "1H", peaks: [], messages: [] };
  for (const line of blockLines(source)) {
    const n = line.n;
    const text = asciiDigits(line.text);
    if (/δ/.test(text) || /^\d+[A-Z][a-z]?.*NMR/.test(text)) {
      const s = parseNmrSentence(text, n);
      if (s.header) readHeader(spec, s.header);
      spec.peaks.push(...s.peaks);
      continue;
    }
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      const v = kv.value;
      switch (kv.key) {
        case "nucleus":
        case "nuc":
          spec.nucleus = v.replace(/\s+/g, "").replace(/^H1$/i, "1H").replace(/^C13$/i, "13C");
          break;
        case "freq":
        case "frequency":
        case "field":
        case "mhz": {
          const f = num(v.replace(/\s*MHz$/i, ""));
          if (f && f > 0) spec.freq = f;
          else spec.messages.push(`freq: "${v}" should be a frequency such as 400 MHz`);
          break;
        }
        case "solvent":
          spec.solvent = v;
          break;
        case "temp":
        case "temperature":
        case "t":
          spec.temperature = v;
          break;
        case "formula":
          spec.formula = v;
          break;
        case "decimals": {
          const d = num(v);
          if (d !== void 0 && d >= 0 && d <= 4) spec.decimals = Math.round(d);
          break;
        }
        default:
          spec.messages.push(`unknown option "${kv.key}"`);
      }
      continue;
    }
    spec.peaks.push(readRow(n, cells(text)));
  }
  spec.freq ?? (spec.freq = defaults.freq);
  spec.solvent ?? (spec.solvent = defaults.solvent);
  spec.solventData = findSolvent(spec.solvent);
  if (spec.formula) {
    const f = tryParseFormula(spec.formula);
    if (f) spec.formulaH = f.counts.H ?? 0;
    else spec.messages.push(`formula "${spec.formula}" could not be read`);
  }
  spec.peaks.sort((a, b) => b.shift - a.shift);
  return spec;
}
function fmtShift(v, d) {
  const s = v.toFixed(d);
  return s.startsWith("-") ? "\u2212" + s.slice(1) : s;
}
function peakText(p, decimals, isProton) {
  const shift = p.shiftLow !== void 0 ? `${fmtShift(p.shift, decimals)}\u2013${fmtShift(p.shiftLow, decimals)}` : fmtShift(p.shift, decimals);
  const inner = [];
  if (p.mult) inner.push(p.mult);
  if (p.j.length) inner.push(`${p.jLabel ?? "J"} = ${p.j.map((j) => j.toFixed(1)).join(", ")} Hz`);
  if (p.nH !== void 0 && isProton) inner.push(`${Number.isInteger(p.nH) ? p.nH : p.nH.toFixed(1)}H`);
  if (p.assign) inner.push(p.assign);
  return inner.length ? `${shift} (${inner.join(", ")})` : shift;
}
function nmrSentence(spec) {
  const d = spec.decimals ?? defaultDecimals(spec.nucleus);
  const isProton = /^1H/.test(spec.nucleus);
  const cond = [spec.freq ? `${spec.freq} MHz` : "", spec.solvent ?? "", spec.temperature ?? ""].filter(Boolean).join(", ");
  const peaks = spec.peaks.filter((p) => Number.isFinite(p.shift)).map((p) => peakText(p, d, isProton));
  return `${nucleusLabel(spec.nucleus)} NMR${cond ? ` (${cond})` : ""} \u03B4 ${peaks.join(", ")}.`;
}
function checkNmr(spec) {
  const checks = { suspects: [], multiplicityIssues: [] };
  const isProton = /^1H/.test(spec.nucleus);
  if (isProton) {
    let total = 0;
    let any = false;
    for (const p of spec.peaks) if (p.nH !== void 0) {
      total += p.nH;
      any = true;
    }
    if (any) checks.totalH = total;
  }
  for (const p of spec.peaks) {
    const parts = splittings(p.mult);
    if (parts && parts.length > 0 && p.j.length > 0 && p.j.length !== parts.length) {
      checks.multiplicityIssues.push(`${fmtShift(p.shift, 2)} (${p.mult}) has ${p.j.length} J value${p.j.length > 1 ? "s" : ""}; a ${p.mult} needs ${parts.length}`);
    }
    if (parts && parts.length > 0 && p.j.length === 0 && isProton) {
      checks.multiplicityIssues.push(`${fmtShift(p.shift, 2)} (${p.mult}) has no J value`);
    }
  }
  const sol = spec.solventData;
  if (isProton && sol) {
    const near = (a, b) => Math.abs(a - b) <= 0.02;
    for (const p of spec.peaks) {
      if (p.shiftLow !== void 0) continue;
      for (const r of sol.h) if (near(p.shift, r)) checks.suspects.push({ shift: p.shift, what: `residual ${sol.name}` });
      if (sol.water !== void 0 && near(p.shift, sol.water)) checks.suspects.push({ shift: p.shift, what: `water in ${sol.name}` });
      for (const imp of NMR_IMPURITIES) {
        const s = imp.shifts[sol.name];
        if (!s || imp.name === "water") continue;
        const vals = s.match(/\d+\.\d+/g)?.map(Number) ?? [];
        if (vals.some((v) => near(p.shift, v))) checks.suspects.push({ shift: p.shift, what: imp.name });
      }
    }
  }
  return checks;
}
function schematicSpectrum(spec, points = 3e3) {
  const freq = spec.freq ?? 400;
  const lines2 = [];
  const isProton = /^1H/.test(spec.nucleus);
  for (const p of spec.peaks) {
    if (!Number.isFinite(p.shift)) continue;
    const area = isProton ? p.nH ?? 1 : 1;
    const parts = splittings(p.mult);
    if (p.shiftLow !== void 0 || parts === void 0) {
      const hi2 = p.shift;
      const lo2 = p.shiftLow ?? p.shift;
      const k = 7;
      const width = Math.max((hi2 - lo2) / k, 6 / freq);
      for (let i = 0; i < k; i++) lines2.push({ ppm: lo2 + (hi2 - lo2) * (i + 0.5) / k, h: area / k, w: width * freq * 0.7 });
      continue;
    }
    let sticks = [{ off: 0, h: area }];
    parts.forEach((partners, idx) => {
      const jHz = p.j[idx] ?? p.j[p.j.length - 1] ?? 7;
      const next = [];
      const coeff = [1];
      for (let i = 0; i < partners; i++) {
        for (let j = coeff.length; j > 0; j--) coeff[j] = (coeff[j] ?? 0) + coeff[j - 1];
      }
      const sum = 2 ** partners;
      for (const s of sticks) {
        for (let c2 = 0; c2 <= partners; c2++) next.push({ off: s.off + (c2 - partners / 2) * jHz, h: s.h * coeff[c2] / sum });
      }
      sticks = next;
    });
    const broad = /br/i.test(p.mult ?? "");
    for (const s of sticks) lines2.push({ ppm: p.shift + s.off / freq, h: s.h, w: broad ? 8 : 1.2 });
  }
  if (lines2.length === 0) return { x: [], y: [] };
  let lo = Math.min(...lines2.map((l) => l.ppm));
  let hi = Math.max(...lines2.map((l) => l.ppm));
  const pad = Math.max((hi - lo) * 0.08, isProton ? 0.3 : 5);
  lo -= pad;
  hi += pad;
  const x = [];
  const y = [];
  const step = (hi - lo) / (points - 1);
  const minW = 2 * step * freq;
  for (let i = 0; i < points; i++) {
    const ppm = hi - i * step;
    let v = 0;
    for (const l of lines2) {
      const g = Math.max(l.w, minW) / freq / 2;
      v += l.h / g / (1 + ((ppm - l.ppm) / g) ** 2);
    }
    x.push(ppm);
    y.push(v);
  }
  const max = Math.max(...y);
  return { x, y: y.map((v) => v / max) };
}

// src/chem/hrms.ts
function parseIon(input) {
  let s = input.trim().replace(/[\u2212\u2013]/g, "-").replace(/\s+/g, "").replace(/[⁺]/g, "+").replace(/[⁻]/g, "-").replace(/[•·˙∙]/g, "");
  let inner;
  let charge;
  if (s.startsWith("[")) {
    const close = s.lastIndexOf("]");
    if (close < 0) throw new FormulaError(`missing "]" in ion "${input}"`);
    inner = s.slice(1, close);
    const tail = s.slice(close + 1).replace(/^\^/, "");
    const m = /^(\d*)([+-])$/.exec(tail) || /^([+-])(\d*)$/.exec(tail);
    if (!m) throw new FormulaError(`add the charge after "]", e.g. [M+H]+`);
    const [digits, sign] = /\d/.test(m[1]) || m[1] === "" ? [m[1], m[2]] : [m[2], m[1]];
    charge = (sign === "-" ? -1 : 1) * (digits ? parseInt(digits, 10) : 1);
  } else {
    const m = /([+-])$/.exec(s);
    if (!m) throw new FormulaError(`add the charge, e.g. [M+H]+ or M+`);
    charge = m[1] === "-" ? -1 : 1;
    inner = s.slice(0, -1);
  }
  const head = /^(\d*)M/.exec(inner);
  if (!head) throw new FormulaError(`the ion must start with M, e.g. [M+H]+`);
  const multiplier = head[1] ? parseInt(head[1], 10) : 1;
  const terms = [];
  let rest = inner.slice(head[0].length);
  const termRe = /^([+-])(\d*)([^+-]+)/;
  while (rest) {
    const t = termRe.exec(rest);
    if (!t) throw new FormulaError(`could not read "${rest}" in ion "${input}"`);
    const coef = t[2] ? parseInt(t[2], 10) : 1;
    const parsed = parseFormula(t[3]);
    terms.push({ sign: t[1] === "-" ? -1 : 1, coef, text: t[3], counts: parsed.counts });
    rest = rest.slice(t[0].length);
  }
  const label = "[" + (multiplier > 1 ? multiplier : "") + "M" + terms.map((t) => (t.sign > 0 ? "+" : "-") + (t.coef > 1 ? t.coef : "") + t.text).join("") + "]" + chargeLabel(charge);
  return { multiplier, terms, charge, label };
}
function computeHrms(formula, ion, found) {
  const parsed = parseFormula(formula);
  let spec;
  if (ion && ion.trim()) {
    spec = parseIon(ion);
  } else {
    if (parsed.charge === 0) throw new FormulaError(`add "ion:", e.g. ion: [M+H]+`);
    spec = { multiplier: 1, terms: [], charge: parsed.charge, label: "[M]" + chargeLabel(parsed.charge) };
  }
  const counts = {};
  for (const [el, n] of Object.entries(parsed.counts)) counts[el] = n * spec.multiplier;
  for (const term of spec.terms) {
    for (const [el, n] of Object.entries(term.counts)) counts[el] = (counts[el] ?? 0) + term.sign * term.coef * n;
  }
  for (const [el, n] of Object.entries(counts)) {
    if (n < -1e-9) throw new FormulaError(`the ion would have ${n} ${el}: M has too few ${el} to lose`);
    if (Math.abs(n) < 1e-9) delete counts[el];
  }
  const z = spec.charge;
  const mz = (monoisotopicMass(counts) - z * ELECTRON_MASS) / Math.abs(z);
  const result = { ion: spec, ionFormula: hillFormula(counts), ionCounts: counts, mz };
  if (found !== void 0 && found.trim() !== "") {
    const f = parseFloat(found);
    if (!Number.isFinite(f)) throw new FormulaError(`"found" must be a number`);
    result.found = f;
    result.foundText = found.trim();
    result.ppm = (f - mz) / mz * 1e6;
    result.deltaMilli = (f - mz) * 1e3;
  }
  return result;
}
function hrmsSentence(r, method = "ESI") {
  const calcd = r.mz.toFixed(4);
  const head = `HRMS (${method}) m/z: ${r.ion.label} calcd for ${r.ionFormula}${chargeLabel(r.ion.charge)} ${calcd}`;
  return r.foundText ? `${head}; found ${r.foundText}.` : `${head}; found \u2014.`;
}

// src/notes/export.ts
function csvCell(v) {
  if (v === void 0 || v === null) return "";
  let s = Array.isArray(v) ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v);
  s = s.replace(/^\[\[(.*?)(\|.*)?\]\]$/, "$1");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function toCsv(rows, columns) {
  return [columns.join(","), ...rows.map((r) => columns.map((c2) => csvCell(r[c2])).join(","))].join("\n") + "\n";
}
function stripFrontmatter(md) {
  return md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}
function extractSection(md, re) {
  const lines2 = stripFrontmatter(md).split(/\r?\n/);
  let start = -1;
  let level = 0;
  let fence = false;
  for (let k = 0; k < lines2.length; k++) {
    if (/^\s*(```|~~~)/.test(lines2[k])) fence = !fence;
    if (fence) continue;
    const m = /^(#{1,6})\s+(.*)$/.exec(lines2[k]);
    if (!m) continue;
    if (start >= 0 && m[1].length <= level) return lines2.slice(start + 1, k).join("\n").trim();
    if (start < 0 && re.test(m[2])) {
      start = k;
      level = m[1].length;
    }
  }
  return start >= 0 ? lines2.slice(start + 1).join("\n").trim() : void 0;
}
function codeBlocks(md) {
  const out = [];
  const re = /^(```+|~~~+)\s*([\w-]*)[^\n]*\n([\s\S]*?)^\1\s*$/gm;
  let m;
  while (m = re.exec(md)) out.push({ lang: m[2].toLowerCase(), body: m[3], start: m.index, end: m.index + m[0].length });
  return out;
}
function eaSentence(body) {
  const lines2 = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let formula, found;
  for (const l of lines2) {
    const kv = /^(\w+)\s*:\s*(.*)$/.exec(l);
    if (kv?.[1] === "formula") formula = kv[2];
    else if (kv?.[1] === "found") found = kv[2];
    else if (!kv && !formula) formula = l;
  }
  if (!formula) return void 0;
  try {
    const p = parseFormula(formula);
    const hill = hillFormula(p.counts);
    const ea = composition(p.counts).filter((c2) => ["C", "H", "N", "S"].includes(c2.element));
    if (!ea.length) return void 0;
    let s = `Anal. Calcd for ${hill}: ${ea.map((c2) => `${c2.element}, ${halfUp(c2.percent, 2)}`).join("; ")}.`;
    if (found && found.trim()) {
      const f = {};
      const re = /([A-Z][a-z]?)\s*[,:=]?\s*(\d+(?:\.\d+)?)/g;
      let m;
      while (m = re.exec(found)) f[m[1]] = parseFloat(m[2]);
      const rows = ea.filter((c2) => f[c2.element] !== void 0);
      if (rows.length) s += ` Found: ${rows.map((c2) => `${c2.element}, ${f[c2.element].toFixed(2)}`).join("; ")}.`;
    }
    return s;
  } catch {
    return void 0;
  }
}
function keyValues(body) {
  const kv = {};
  for (const l of body.split(/\r?\n/)) {
    const m = /^\s*(\w+)\s*:\s*(.*)$/.exec(l);
    if (m) kv[m[1].toLowerCase()] = m[2].trim();
  }
  return kv;
}
function siText(md, defaults = {}) {
  const section = extractSection(md, /characteri[sz]ation|analytical data|data/i) ?? "";
  let out = "";
  let last = 0;
  for (const b of codeBlocks(section)) {
    out += section.slice(last, b.start);
    last = b.end;
    try {
      if (b.lang === "nmr") {
        const spec = parseNmr(b.body, defaults);
        if (spec.peaks.length) out += nmrSentence(spec) + "\n";
      } else if (b.lang === "hrms") {
        const kv = keyValues(b.body);
        if (kv.formula) out += hrmsSentence(computeHrms(kv.formula, kv.ion, kv.found), kv.method || "ESI") + "\n";
      } else if (b.lang === "formula") {
        const s = eaSentence(b.body);
        if (s) out += s + "\n";
      }
    } catch {
    }
  }
  out += section.slice(last);
  return out.split(/\r?\n/).map((l) => l.replace(/^\s*[-*]\s+/, "").trimEnd()).filter((l) => l.trim() && !/^(δ|found:?)\s*$/i.test(l.trim()) && !/δ\s*$/.test(l.trim())).join("\n\n");
}
function lastName(author) {
  const a = author.trim();
  if (a.includes(",")) return a.split(",")[0].trim();
  const parts = a.split(/\s+/);
  return parts[parts.length - 1] ?? a;
}
function authorList(v) {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v !== "string") return [];
  return v.split(/\s*;\s*|\s+and\s+|,\s+(?=[A-Z][a-z]*\.?\s)/).filter(Boolean);
}
function citeKey(fm) {
  const authors = authorList(fm.authors);
  const first = authors.length ? lastName(authors[0]) : "anon";
  const word = String(fm.title ?? "").split(/\s+/).find((w) => w.length > 3 && !/^(the|and|with|from|into|via|for|of)$/i.test(w)) ?? "";
  return (first + (fm.year ?? "") + word).normalize("NFD").replace(/[^A-Za-z0-9]/g, "");
}
function bibtex(fm) {
  const field = (k, v) => v === void 0 || v === null || v === "" ? "" : `  ${k} = {${String(v).replace(/[{}]/g, "")}},
`;
  const authors = authorList(fm.authors);
  return `@article{${citeKey(fm)},
` + field("author", authors.join(" and ")) + field("title", fm.title) + field("journal", fm.journal) + field("year", fm.year) + field("volume", fm.volume) + field("number", fm.issue) + field("pages", fm.pages) + field("doi", fm.doi) + "}\n";
}
function retitleHeading(body, oldId, newId, newTitle) {
  const lines2 = body.split("\n");
  const k = lines2.findIndex((l) => /^#\s/.test(l));
  if (k >= 0 && (oldId === "" || lines2[k].includes(oldId))) lines2[k] = `# ${newId} \xB7 ${newTitle}`;
  return lines2.join("\n");
}

// src/activity-log.ts
var import_obsidian = require("obsidian");

// src/notes/activity.ts
var IGNORED_PROPS = /* @__PURE__ */ new Set(["aliases", "cssclasses", "cssclass", "position"]);
function sectionsOf(text) {
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
  const out = /* @__PURE__ */ new Map();
  let current = "";
  let buf = [];
  let fence = "";
  const flush = () => {
    const key = out.has(current) ? `${current} (${[...out.keys()].filter((k) => k === current || k.startsWith(current + " (")).length + 1})` : current;
    out.set(key, buf.join("\n").trim());
  };
  for (const line of body.split(/\r?\n/)) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (f) fence = fence ? line.trim().startsWith(fence) ? "" : fence : f[1];
    const h = !fence && /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (h) {
      flush();
      current = h[2].replace(/[`*_=]/g, "").trim();
      buf = [];
    } else buf.push(line);
  }
  flush();
  if (out.get("") === "") out.delete("");
  return out;
}
function changedSections(before, after) {
  const a = sectionsOf(before);
  const b = sectionsOf(after);
  const out = [];
  for (const [k, v] of b) if (a.get(k) !== v) out.push(k || "top");
  return out;
}
var same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
function changedProps(before, after) {
  const out = {};
  const keys = /* @__PURE__ */ new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  for (const k of keys) {
    if (IGNORED_PROPS.has(k)) continue;
    const x = before?.[k];
    const y = after?.[k];
    if (!same(x, y)) out[k] = [x ?? null, y ?? null];
  }
  return out;
}
function mergeEdit(into, add) {
  const sections = [.../* @__PURE__ */ new Set([...into.sections ?? [], ...add.sections ?? []])];
  const props = { ...into.props ?? {} };
  for (const [k, [x, y]] of Object.entries(add.props ?? {})) props[k] = k in props ? [props[k][0], y] : [x, y];
  for (const k of Object.keys(props)) if (same(props[k][0], props[k][1])) delete props[k];
  return { ...into, sections: sections.length ? sections : void 0, props: Object.keys(props).length ? props : void 0 };
}
function parseLog(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const e = JSON.parse(line);
      if (e && typeof e.t === "string" && typeof e.path === "string") out.push(e);
    } catch {
    }
  }
  return out;
}
function logMonths(from, to) {
  const out = [];
  const d = new Date(from.getFullYear(), from.getMonth(), 1);
  while (d < to) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}
var dayOf = (t) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
function buildWeek(events, notes, from, to, isData) {
  const inWeek = (t) => {
    if (t === void 0 || t === "") return false;
    const ms = typeof t === "number" ? t : Date.parse(t.length === 10 ? `${t}T12:00:00` : t);
    return ms >= from.getTime() && ms < to.getTime();
  };
  const byPath = new Map(notes.map((n) => [n.path, n]));
  const renamed = /* @__PURE__ */ new Map();
  for (const e of events) if (e.kind === "rename" && e.from) renamed.set(e.from, e.path);
  const current = (p) => {
    for (let i = 0; i < 20 && renamed.has(p); i++) p = renamed.get(p);
    return p;
  };
  const acts = /* @__PURE__ */ new Map();
  const act = (path) => {
    const note = byPath.get(path);
    if (!note) return void 0;
    let a = acts.get(path);
    if (!a) acts.set(path, a = { note, created: false, days: [], sections: [], props: {}, finished: false });
    return a;
  };
  const dataFiles = /* @__PURE__ */ new Set();
  const deleted = /* @__PURE__ */ new Set();
  const days = /* @__PURE__ */ new Set();
  for (const e of events.filter((x) => inWeek(x.t)).sort((x, y) => x.t.localeCompare(y.t))) {
    days.add(dayOf(e.t));
    const path = current(e.path);
    if (e.kind === "delete") {
      if (!byPath.has(path)) deleted.add(e.path);
      continue;
    }
    if (isData(path) && e.kind === "create") {
      if (!path.endsWith(".md")) dataFiles.add(path);
      continue;
    }
    const a = act(path);
    if (!a) continue;
    if (e.kind === "create") a.created = true;
    if (!a.days.includes(dayOf(e.t))) a.days.push(dayOf(e.t));
    for (const s of e.sections ?? []) if (!a.sections.includes(s)) a.sections.push(s);
    for (const [k, [x, y]] of Object.entries(e.props ?? {})) a.props[k] = k in a.props ? [a.props[k][0], y] : [x, y];
  }
  for (const n of notes) {
    if (n.type === "template" || n.type === "checkin" || n.type === "report") continue;
    const madeThisWeek = n.type === "experiment" && inWeek(n.date);
    if (madeThisWeek || inWeek(n.mtime) || inWeek(n.completed)) {
      const a = act(n.path);
      if (madeThisWeek) a.created = true;
      if (inWeek(n.mtime) && !a.days.includes(dayOf(n.mtime))) a.days.push(dayOf(n.mtime));
    }
  }
  for (const a of acts.values()) {
    for (const [k, [x, y]] of Object.entries(a.props)) if (same(x, y)) delete a.props[k];
    a.days.sort();
    for (const d of a.days) days.add(d);
    const status = a.props.status;
    a.finished = status !== void 0 && String(status[1]).toLowerCase() === "done" || inWeek(a.note.completed);
  }
  const all = [...acts.values()];
  const pageOrder = (x, y) => (x.note.notebook ?? 0) - (y.note.notebook ?? 0) || (x.note.page ?? 0) - (y.note.page ?? 0) || (x.note.id ?? x.note.path).localeCompare(y.note.id ?? y.note.path);
  const ofType = (t) => all.filter((a) => a.note.type === t);
  return {
    from,
    to,
    experiments: ofType("experiment").sort(pageOrder),
    otherNotes: all.filter((a) => !["experiment", "compound", "paper", "notebook", "checkin", "report"].includes(a.note.type ?? "") && a.note.path.endsWith(".md")).sort((x, y) => x.note.path.localeCompare(y.note.path)),
    newCompounds: ofType("compound").filter((a) => a.created).map((a) => a.note),
    newPapers: ofType("paper").filter((a) => a.created).map((a) => a.note),
    papersRead: ofType("paper").filter((a) => a.props.read && a.props.read[1] === true).map((a) => a.note),
    newNotebooks: ofType("notebook").filter((a) => a.created).map((a) => a.note),
    dataFiles: [...dataFiles].sort(),
    deleted: [...deleted].sort(),
    activeDays: [...days].sort()
  };
}

// src/activity-log.ts
var LOG_DIR = ".chem-notebook/activity";
var QUIET_MS = 9e4;
var ActivityLog = class {
  constructor(app, enabled, ignore) {
    /** Properties and text of notes as last seen. */
    this.props = /* @__PURE__ */ new Map();
    this.texts = /* @__PURE__ */ new Map();
    this.pending = /* @__PURE__ */ new Map();
    this.queue = [];
    this.writing = Promise.resolve();
    this.app = app;
    this.enabled = enabled;
    this.ignore = ignore;
  }
  /** Remembers how every note looks now. Call when the vault is loaded. */
  start(register) {
    for (const f of this.app.vault.getMarkdownFiles()) {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      if (fm) this.props.set(f.path, strip(fm));
    }
    const on = (source, name, cb) => {
      const ref = source.on(name, cb);
      register(() => source.offref(ref));
    };
    on(this.app.vault, "create", (f) => {
      if (f instanceof import_obsidian.TFile && this.wanted(f.path)) this.add({ t: now(), kind: "create", path: f.path });
    });
    on(this.app.vault, "delete", (f) => {
      if (!(f instanceof import_obsidian.TFile) || !this.wanted(f.path)) return;
      this.flushOne(f.path);
      this.props.delete(f.path);
      this.texts.delete(f.path);
      this.add({ t: now(), kind: "delete", path: f.path });
    });
    on(this.app.vault, "rename", (f, from) => {
      if (!(f instanceof import_obsidian.TFile) || !this.wanted(f.path)) return;
      this.flushOne(from);
      for (const m of [this.props, this.texts]) {
        if (m.has(from)) {
          m.set(f.path, m.get(from));
          m.delete(from);
        }
      }
      this.add({ t: now(), kind: "rename", path: f.path, from });
    });
    on(this.app.workspace, "file-open", (f) => {
      if (f && f.extension === "md" && this.wanted(f.path)) void this.app.vault.cachedRead(f).then((t) => this.texts.set(f.path, t));
    });
    on(this.app.metadataCache, "changed", (f, data) => {
      if (!this.wanted(f.path)) return;
      const fm = strip(this.app.metadataCache.getFileCache(f)?.frontmatter ?? {});
      const before = this.props.get(f.path);
      const oldText = this.texts.get(f.path);
      this.props.set(f.path, fm);
      this.texts.set(f.path, data);
      if (!this.enabled()) return;
      const props = before ? changedProps(before, fm) : {};
      const sections = oldText !== void 0 ? changedSections(oldText, data) : [];
      if (oldText !== void 0 && oldText === data) return;
      this.edit({ t: now(), kind: "edit", path: f.path, sections: sections.length ? sections : void 0, props: Object.keys(props).length ? props : void 0 });
    });
  }
  wanted(path) {
    return !path.startsWith(".") && !path.includes("/.") && !this.ignore(path);
  }
  edit(e) {
    const p = this.pending.get(e.path);
    if (p) window.clearTimeout(p.timer);
    const event = p ? mergeEdit(p.event, e) : e;
    this.pending.set(e.path, { event, timer: window.setTimeout(() => this.flushOne(e.path), QUIET_MS) });
  }
  flushOne(path) {
    const p = this.pending.get(path);
    if (!p) return;
    window.clearTimeout(p.timer);
    this.pending.delete(path);
    this.add(p.event);
  }
  /** Writes pending edits now (on unload, and before a weekly update). */
  async flush() {
    for (const path of [...this.pending.keys()]) this.flushOne(path);
    await this.writing;
  }
  add(e) {
    if (!this.enabled()) return;
    this.queue.push(e);
    this.writing = this.writing.then(() => this.write()).catch((err) => console.error("Chem Notebook activity log:", err));
  }
  async write() {
    const batch = this.queue.splice(0);
    if (!batch.length) return;
    const adapter = this.app.vault.adapter;
    for (const dir of [".chem-notebook", LOG_DIR]) if (!await adapter.exists(dir)) await adapter.mkdir(dir);
    const byMonth = /* @__PURE__ */ new Map();
    for (const e of batch) {
      const m = e.t.slice(0, 7);
      byMonth.set(m, [...byMonth.get(m) ?? [], e]);
    }
    for (const [m, events] of byMonth) {
      const path = (0, import_obsidian.normalizePath)(`${LOG_DIR}/${m}.jsonl`);
      const lines2 = events.map((e) => JSON.stringify(e)).join("\n") + "\n";
      const old = await adapter.exists(path) ? await adapter.read(path) : "";
      await adapter.write(path, old + (old && !old.endsWith("\n") ? "\n" : "") + lines2);
    }
  }
  /** Events between two times, read from the monthly files. */
  async read(from, to) {
    await this.flush();
    const out = [];
    for (const m of logMonths(from, to)) {
      const path = (0, import_obsidian.normalizePath)(`${LOG_DIR}/${m}.jsonl`);
      if (await this.app.vault.adapter.exists(path)) out.push(...parseLog(await this.app.vault.adapter.read(path)));
    }
    return out.filter((e) => {
      const t = Date.parse(e.t);
      return t >= from.getTime() && t < to.getTime();
    });
  }
};
function now() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function strip(fm) {
  const { position: _p, ...rest } = fm;
  return JSON.parse(JSON.stringify(rest));
}

// src/notes/weekly.ts
function weekWindow(at, endDay = 4, endHour = 17) {
  const to = new Date(at);
  to.setHours(endHour, 0, 0, 0);
  const ahead = (endDay - to.getDay() + 7) % 7;
  to.setDate(to.getDate() + ahead);
  if (to.getTime() <= at.getTime()) to.setDate(to.getDate() + 7);
  const from = new Date(to);
  from.setDate(from.getDate() - 7);
  return { from, to };
}
function reportWindow(now2, endDay = 4, endHour = 17) {
  const cur = weekWindow(now2, endDay, endHour);
  if (now2.getTime() - cur.from.getTime() < 3 * 864e5) return weekWindow(new Date(cur.from.getTime() - 1), endDay, endHour);
  return cur;
}
function weekOfDay(day, endDay = 4, endHour = 17) {
  return weekWindow(/* @__PURE__ */ new Date(`${day}T12:00:00`), endDay, endHour);
}
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
var LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function isoDay(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dayLabel(day, long = false) {
  const d = /* @__PURE__ */ new Date(`${day}T12:00:00`);
  return long ? `${LONG_DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
function hourText(d) {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ":00"} ${h < 12 ? "am" : "pm"}`;
}
function windowLabel(w) {
  const first = new Date(w.from.getTime() + 864e5);
  const last = w.to;
  return `${DAYS[first.getDay()]} ${first.getDate()} ${MONTHS[first.getMonth()]} \u2013 ${DAYS[last.getDay()]} ${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}, ${hourText(last)}`;
}
function windowDays(w) {
  const out = [];
  const d = new Date(w.from.getTime() + 864e5);
  d.setHours(12, 0, 0, 0);
  while (d.getTime() <= w.to.getTime() + 12 * 36e5 && out.length < 7) {
    out.push(isoDay(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
var QUESTIONS = [
  { key: "completed", heading: "Completed today", question: "What did you complete today?", hint: "Tasks, experiments, analyses, writing, any milestone. One per line." },
  { key: "working", heading: "Currently working on", question: "What are you working on now?", hint: "One per line." },
  { key: "challenges", heading: "Challenges and issues", question: "Any challenges or issues affecting your progress?", hint: "Leave empty if none." },
  { key: "support", heading: "Support or feedback needed", question: "Do you need feedback, a decision or guidance from your supervisor?", hint: "Leave empty if not." },
  { key: "priorities", heading: "Priorities for next week", question: "What are your top 2\u20133 priorities?", hint: "One per line." }
];
var lines = (text) => text.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s*)?/, "").trim()).filter((l) => l && !/^expected completion\s*:/i.test(l) && l !== "\u2013");
function parseCheckin(text, date) {
  const c2 = { date, completed: [], working: [], expected: "", challenges: [], support: [], priorities: [] };
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
  const parts = body.split(/^#{1,6}\s+/m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const head = (nl < 0 ? part : part.slice(0, nl)).toLowerCase();
    const content = nl < 0 ? "" : part.slice(nl + 1);
    const key = /complet|done|achiev/.test(head) ? "completed" : /working|progress|ongoing/.test(head) ? "working" : /challeng|issue|problem/.test(head) ? "challenges" : /support|feedback|guidance|help/.test(head) ? "support" : /priorit|next|plan/.test(head) ? "priorities" : void 0;
    if (!key) continue;
    c2[key].push(...lines(content));
    const exp = /expected completion\s*:\s*(.+)/i.exec(content);
    if (exp && key === "working") c2.expected = exp[1].trim();
  }
  return c2;
}
function checkinNote(c2, week) {
  const list = (xs) => xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- \u2013";
  const out = [
    "---",
    "type: checkin",
    `date: ${c2.date}`,
    `week_ending: ${isoDay(week.to)}`,
    "tags:",
    "  - checkin",
    "---",
    `# Check-in \xB7 ${dayLabel(c2.date, true)}`,
    ""
  ];
  for (const q of QUESTIONS) {
    out.push(`## ${q.heading}`, list(c2[q.key]));
    if (q.key === "working") out.push(`Expected completion: ${c2.expected || "\u2013"}`);
    out.push("");
  }
  return out.join("\n");
}
var val = (v) => v === null || v === void 0 || v === "" ? "" : String(v).replace(/^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]$/, (_m, a, b) => b ?? a);
function pageName(a) {
  const n = a.note;
  const title = n.title ?? n.path.split("/").pop().replace(/\.md$/, "");
  return n.id ? `${n.id}, ${title}` : title;
}
var CHARACTERIZATION = { nmr: "NMR", hrms: "HRMS", ea: "EA", xray: "X-ray" };
function notebookLines(r) {
  const completed = [];
  const working = [];
  for (const a of r.experiments) {
    const extra = [];
    const y = a.props.yield?.[1] ?? (a.finished ? a.note.yield : void 0);
    if (val(y)) extra.push(`yield ${val(y)}%`);
    const fe = a.props.fe_percent?.[1];
    if (val(fe)) extra.push(`FE ${val(fe)}%`);
    const char = Object.entries(CHARACTERIZATION).filter(([k]) => a.props[k] && /^(done|received|ok|yes|complete|recorded)/i.test(val(a.props[k][1]))).map(([, label]) => label);
    if (a.finished) completed.push(`Finished ${pageName(a)}${extra.length ? ` (${extra.join(", ")})` : ""}`);
    else {
      if (char.length) completed.push(`${char.join(", ")} for ${pageName(a)}`);
      const status = val(a.props.status?.[1] ?? a.note.status);
      if (!/^(done|failed|cancell?ed|abandoned)$/i.test(status)) working.push(`${pageName(a)}${status ? ` (${status})` : ""}`);
    }
  }
  if (r.newCompounds.length) completed.push(`New compound notes: ${r.newCompounds.map((n) => n.title ?? n.path.split("/").pop().replace(/\.md$/, "")).join(", ")}`);
  if (r.papersRead.length) completed.push(`Read ${r.papersRead.map((n) => n.title ?? n.path.split("/").pop().replace(/\.md$/, "")).join("; ")}`);
  return { completed, working };
}
function combine(own, fromNotebook) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const l of own) {
    const k = l.toLowerCase().replace(/\s+/g, " ");
    if (!seen.has(k)) {
      seen.add(k);
      out.push(l);
    }
  }
  const text = out.join(" ").toLowerCase();
  for (const l of fromNotebook) {
    const id = /^(?:finished\s+|.*\bfor\s+)?([A-Za-z0-9.]+-\d+(?:-\d+)?)\b/i.exec(l)?.[1]?.toLowerCase();
    if (id && text.includes(id)) continue;
    out.push(l);
  }
  return out;
}
var DEFAULT_WEEKLY_EMAIL = `Dear Dr. {{supervisor}},

I hope you are well.

Here is a brief update on my progress this week:

1. Completed this week
{{completed}}

2. Currently working on
{{working_on}}
* Expected completion: {{expected_completion}}

3. Challenges/Issues
{{challenges}}

4. Support/Feedback needed
{{support}}

5. Priorities for next week
{{priorities}}

Thank you for your continued guidance.
Have a lovely weekend!

Best regards,
{{name}}
`;
function weeklyVars(checkins, r, s, w) {
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date));
  const latest = (k) => [...sorted].reverse().find((c2) => c2[k].length)?.[k] ?? [];
  const all = (k) => sorted.flatMap((c2) => c2[k]);
  const nb = r ? notebookLines(r) : { completed: [], working: [] };
  const bullets = (xs, empty) => xs.length ? xs.map((x) => `* ${x}`).join("\n") : `* ${empty}`;
  const expected = [...sorted].reverse().find((c2) => c2.expected && c2.expected !== "\u2013")?.expected ?? "";
  return {
    supervisor: s.supervisor || "[Supervisor's Name]",
    name: s.name || "[Your Name]",
    period: windowLabel(w),
    completed: bullets(combine(all("completed"), nb.completed), "[Chapter/section/task completed]"),
    working_on: bullets(combine(latest("working"), nb.working), "[What you are working on]"),
    expected_completion: expected ? prettyDate(expected) : "[Date]",
    challenges: bullets(combine(all("challenges"), []), "No major challenges this week."),
    support: bullets(combine(all("support"), []), "No immediate support needed this week."),
    priorities: bullets(latest("priorities"), "[Your top 2\u20133 priorities]"),
    checkin_days: String(sorted.length)
  };
}
function prettyDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.trim())) return s;
  const d = /* @__PURE__ */ new Date(`${s.trim()}T12:00:00`);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function fillWeekly(template, vars) {
  return template.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").replace(/%%[\s\S]*?%%\n?/g, "").replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (whole, k) => k in vars ? vars[k] : whole).replace(/^\s+/, "");
}
function emailSubject(w, name) {
  const first = new Date(w.from.getTime() + 864e5);
  const last = w.to;
  const range = first.getMonth() === last.getMonth() ? `${first.getDate()}\u2013${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}` : `${first.getDate()} ${MONTHS[first.getMonth()]} \u2013 ${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}`;
  return `Weekly update, ${range}${name ? ` (${name})` : ""}`;
}
function dayLines(r) {
  const out = [];
  for (const a of r.experiments) {
    const name = pageName(a);
    const sections = a.sections.filter((s) => s !== "top" && !/^(aim|notes?)$/i.test(s));
    const y = val(a.props.yield?.[1]);
    if (a.finished) out.push(`Finished ${name}${y ? ` (yield ${y}%)` : ""}`);
    else if (a.created) out.push(`Started ${name}`);
    else if (sections.length) out.push(`${name}: ${sections.slice(0, 4).join(", ")}`);
    else out.push(`Worked on ${name}`);
  }
  for (const n of r.newCompounds) out.push(`Added compound ${n.title ?? n.path.split("/").pop().replace(/\.md$/, "")}`);
  for (const n of r.papersRead) out.push(`Read ${n.title ?? n.path.split("/").pop().replace(/\.md$/, "")}`);
  if (r.dataFiles.length) out.push(`Added ${r.dataFiles.length} data file${r.dataFiles.length === 1 ? "" : "s"} (${r.dataFiles.slice(0, 3).map((p) => p.split("/").pop()).join(", ")}${r.dataFiles.length > 3 ? ", \u2026" : ""})`);
  return out;
}

// src/ui/week.ts
var import_obsidian2 = require("obsidian");
var WEEK_VIEW = "chem-notebook-week";
var WeekView = class extends import_obsidian2.ItemView {
  constructor(leaf, host) {
    super(leaf);
    this.day = isoDay(/* @__PURE__ */ new Date());
    this.dirty = false;
    this.host = host;
  }
  getViewType() {
    return WEEK_VIEW;
  }
  getDisplayText() {
    return "Check-in and weekly update";
  }
  getIcon() {
    return "calendar-check";
  }
  async onOpen() {
    this.day = isoDay(/* @__PURE__ */ new Date());
    await this.render();
  }
  /** Opens the form for another day (to fill a missed check-in). */
  async showDay(day) {
    if (this.dirty && !window.confirm("Leave without saving this check-in?")) return;
    this.day = day;
    await this.render();
  }
  async render() {
    this.dirty = false;
    const root = this.contentEl;
    root.empty();
    root.addClass("chem-nb-week-view");
    const today = isoDay(/* @__PURE__ */ new Date());
    const week = weekWindow(/* @__PURE__ */ new Date(`${this.day}T12:00:00`), this.host.endDay(), this.host.endHour());
    const head = root.createDiv("chem-nb-week-head");
    head.createEl("h2", { text: this.day === today ? "Daily check-in" : `Check-in for ${dayLabel(this.day, true)}` });
    const due = this.dueText(week);
    head.createDiv({ cls: "chem-nb-muted", text: `${this.day === today ? dayLabel(today, true) + " \xB7 " : ""}Week ${windowLabel(week)}${due ? " \xB7 " + due : ""}` });
    const strip2 = root.createDiv({ cls: "chem-nb-week-strip", attr: { role: "list", "aria-label": "Check-ins this week" } });
    for (const d of windowDays(week)) {
      const done = !!this.host.checkinFile(d);
      const b = strip2.createEl("button", {
        cls: `chem-nb-week-day${done ? " is-done" : ""}${d === this.day ? " is-current" : ""}${d > today ? " is-future" : ""}`,
        attr: { type: "button", role: "listitem", title: done ? `${dayLabel(d, true)}: answered` : `${dayLabel(d, true)}: not answered yet`, "aria-current": d === this.day ? "date" : "false" }
      });
      b.createDiv({ cls: "chem-nb-week-dayname", text: dayLabel(d).split(" ")[0] });
      b.createDiv({ cls: "chem-nb-week-date", text: dayLabel(d).split(" ").slice(1).join(" ") });
      b.createDiv({ cls: "chem-nb-week-mark", text: done ? "\u2713" : d > today ? "" : "\u2013" });
      if (d <= today) b.addEventListener("click", () => void this.showDay(d));
      else b.disabled = true;
    }
    const existing = await this.host.readCheckin(this.day);
    const previous = existing ? null : await this.host.lastCheckinBefore(this.day);
    const form = root.createEl("form", { cls: "chem-nb-checkin" });
    form.addEventListener("submit", (e) => e.preventDefault());
    const status = document.createElement("span");
    status.className = "chem-nb-muted";
    if (existing) status.setText("Saved. Change anything and save again.");
    const fields = /* @__PURE__ */ new Map();
    let expected;
    for (const [i, q] of QUESTIONS.entries()) {
      const box = form.createDiv("chem-nb-question");
      const id = `chem-nb-q-${q.key}`;
      box.createEl("label", { text: `${i + 1}. ${q.question}`, attr: { for: id } });
      const carried = !existing && previous && (q.key === "working" || q.key === "priorities") && previous[q.key].length;
      box.createDiv({ cls: "chem-nb-muted chem-nb-question-hint", text: carried ? `Carried over from ${dayLabel(previous.date)}; edit what changed.` : q.hint });
      if (q.key === "completed" && this.day === today) {
        const lines2 = await this.host.todayLines();
        if (lines2.length) {
          const rec = box.createDiv("chem-nb-recorded");
          rec.createDiv({ cls: "chem-nb-recorded-title", text: "Recorded in the notebook today" });
          const ul = rec.createEl("ul");
          for (const l of lines2) ul.createEl("li", { text: l });
          const add = rec.createEl("button", { text: "Add these to my answer", attr: { type: "button" } });
          add.addEventListener("click", () => {
            const ta2 = fields.get("completed");
            const have = new Set(ta2.value.split("\n").map((x) => x.trim()));
            ta2.value = [...ta2.value.split("\n").filter((x) => x.trim()), ...lines2.filter((l) => !have.has(l))].join("\n");
            this.dirty = true;
            ta2.focus();
          });
        }
      }
      const value = existing ? existing[q.key] : carried ? previous[q.key] : [];
      const ta = box.createEl("textarea", { attr: { id, rows: String(Math.max(2, Math.min(8, value.length + 1))), placeholder: q.key === "challenges" || q.key === "support" ? "Leave empty if none" : "One item per line" } });
      ta.value = value.join("\n");
      ta.addEventListener("input", () => {
        this.dirty = true;
        status.setText("Not saved yet");
      });
      fields.set(q.key, ta);
      if (q.key === "working") {
        const row2 = box.createDiv("chem-nb-expected");
        row2.createEl("label", { text: "Expected completion", attr: { for: "chem-nb-expected" } });
        expected = row2.createEl("input", { type: "date", attr: { id: "chem-nb-expected" } });
        expected.value = (existing?.expected ?? previous?.expected ?? "").match(/^\d{4}-\d{2}-\d{2}$/) ? existing?.expected ?? previous?.expected ?? "" : "";
        expected.addEventListener("input", () => this.dirty = true);
      }
    }
    const actions = form.createDiv("chem-nb-checkin-actions");
    const save = actions.createEl("button", { cls: "mod-cta", text: existing ? "Save changes" : "Save check-in", attr: { type: "submit" } });
    actions.appendChild(status);
    const file = this.host.checkinFile(this.day);
    if (file) {
      const open = actions.createEl("button", { text: "Open the note", attr: { type: "button" } });
      open.addEventListener("click", () => void this.host.openFile(file));
    }
    save.addEventListener("click", async () => {
      const get = (k) => fields.get(k).value.split("\n").map((x) => x.replace(/^\s*[-*•]\s*/, "").trim()).filter(Boolean);
      const c2 = { date: this.day, completed: get("completed"), working: get("working"), expected: expected.value, challenges: get("challenges"), support: get("support"), priorities: get("priorities") };
      try {
        save.disabled = true;
        await this.host.saveCheckin(c2);
        this.dirty = false;
        new import_obsidian2.Notice(`Check-in for ${dayLabel(this.day)} saved`);
        await this.render();
      } catch (e) {
        new import_obsidian2.Notice(`Could not save: ${e.message}`);
        save.disabled = false;
      }
    });
    const wk = root.createDiv("chem-nb-weekly");
    wk.createEl("h2", { text: "Weekly update" });
    const reportWeek = reportWindow(/* @__PURE__ */ new Date(), this.host.endDay(), this.host.endHour());
    const choices = [[`Week ${windowLabel(reportWeek)}`, reportWeek]];
    const before = weekWindow(new Date(reportWeek.from.getTime() - 1), this.host.endDay(), this.host.endHour());
    choices.push([`Week before (${windowLabel(before)})`, before]);
    wk.createEl("p", { cls: "chem-nb-muted", text: "Written in your email format from this week's check-ins and what the notebook recorded (pages started and finished, yields, characterization). Edit it before sending." });
    const row = wk.createDiv("chem-nb-weekly-row");
    const select = row.createEl("select", { cls: "dropdown", attr: { "aria-label": "Which week" } });
    choices.forEach(([label], i) => select.createEl("option", { text: label, value: String(i) }));
    const write = row.createEl("button", { cls: "mod-cta", text: "Write the weekly update", attr: { type: "button" } });
    const out = wk.createDiv("chem-nb-weekly-out");
    write.addEventListener("click", async () => {
      write.disabled = true;
      try {
        const w = choices[parseInt(select.value, 10)][1];
        const { file: file2, text, subject } = await this.host.writeWeekly(w);
        this.showEmail(out, file2, text, subject);
      } catch (e) {
        new import_obsidian2.Notice(`Could not write the update: ${e.message}`);
      } finally {
        write.disabled = false;
      }
    });
  }
  dueText(week) {
    const now2 = Date.now();
    if (now2 > week.to.getTime()) return "";
    const hours = (week.to.getTime() - now2) / 36e5;
    if (hours < 24) return `weekly update due today at ${week.to.getHours() % 12 || 12}:${String(week.to.getMinutes()).padStart(2, "0")} ${week.to.getHours() < 12 ? "am" : "pm"}`;
    const days = Math.ceil(hours / 24);
    return `weekly update due in ${days} day${days === 1 ? "" : "s"}`;
  }
  showEmail(out, file, text, subject) {
    out.empty();
    const subj = out.createDiv("chem-nb-weekly-subject");
    subj.createSpan({ cls: "chem-nb-muted", text: "Subject: " });
    subj.createSpan({ text: subject });
    const ta = out.createEl("textarea", { cls: "chem-nb-weekly-text", attr: { rows: "24", "aria-label": "Weekly update email" } });
    ta.value = text;
    let timer;
    ta.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void this.host.saveWeeklyText(file, ta.value), 800);
    });
    const actions = out.createDiv("chem-nb-checkin-actions");
    const copy = actions.createEl("button", { cls: "mod-cta", text: "Copy email", attr: { type: "button" } });
    copy.addEventListener("click", async () => {
      await navigator.clipboard.writeText(ta.value);
      new import_obsidian2.Notice("Copied. Paste it into your email.");
    });
    const mail = actions.createEl("button", { text: "Open in my email app", attr: { type: "button" } });
    mail.addEventListener("click", () => {
      const to = this.host.supervisorEmail();
      window.open(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(ta.value)}`, "_self");
    });
    const open = actions.createEl("button", { text: "Open the saved note", attr: { type: "button" } });
    open.addEventListener("click", () => void this.host.openFile(file));
    actions.createSpan({ cls: "chem-nb-muted", text: `Saved as ${file.path}` });
  }
};

// src/notes/numbering.ts
function pageId(prefix, notebook, page, digits) {
  return `${prefix}-${notebook}-${String(page).padStart(digits, "0")}`;
}
function notebookName(notebook) {
  return `Notebook ${String(notebook).padStart(2, "0")}`;
}
function parsePageId(id) {
  const m = /^[A-Za-z0-9.]+-(\d{1,4})-(\d{1,5})(?:\b|$)/.exec(id.trim());
  if (!m) return void 0;
  const notebook = parseInt(m[1], 10);
  const page = parseInt(m[2], 10);
  return notebook > 0 && page > 0 ? { notebook, page } : void 0;
}
function pageOf(fm, basename = "") {
  const int = (v) => typeof v === "number" ? v : typeof v === "string" && /^\s*\d+\s*$/.test(v) ? parseInt(v, 10) : NaN;
  const nb = int(fm?.notebook);
  const pg = int(fm?.page);
  if (nb > 0 && pg > 0) return { notebook: nb, page: pg };
  return parsePageId(typeof fm?.id === "string" ? fm.id : "") ?? parsePageId(basename);
}
function nextPage(used, current, pagesPerNotebook = 0) {
  const nb = Math.max(1, Math.floor(current) || 1);
  const last = used.filter((p) => p.notebook === nb).reduce((m, p) => Math.max(m, p.page), 0);
  if (pagesPerNotebook > 0 && last >= pagesPerNotebook) {
    const next = Math.max(nb, ...used.map((p) => p.notebook)) + 1;
    return { notebook: next, page: 1, newNotebook: true };
  }
  return { notebook: nb, page: last + 1, newNotebook: false };
}
function nextNotebook(used, current, notebooksWithContents = []) {
  return Math.max(current || 0, ...used.map((p) => p.notebook), ...notebooksWithContents) + 1;
}
function parsePageQuery(q) {
  const s = q.trim();
  const id = parsePageId(s);
  if (id) return id;
  const m = /^(?:nb|notebook)?\s*(\d+)\s*(?:[-./,: ]|\s*p(?:age)?\.?)\s*(\d+)$/i.exec(s);
  return m ? { notebook: parseInt(m[1], 10), page: parseInt(m[2], 10) } : void 0;
}

// src/notes/template.ts
var YAML_RESERVED = /^(true|false|yes|no|on|off|null|~|y|n)$/i;
function yamlScalar(value) {
  if (value === "") return "";
  const safe = /^[A-Za-z0-9_][A-Za-z0-9 _.,()'+\-\/]*$/.test(value) && !YAML_RESERVED.test(value) && !/\s$/.test(value);
  return safe ? value : JSON.stringify(value);
}
function renderTemplate(template, vars) {
  const fill = (text, yaml) => text.replace(/\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}/g, (whole, name) => {
    const v = vars[name];
    if (v === void 0) return whole;
    return yaml ? yamlScalar(v) : v;
  });
  const fm = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(template);
  if (!fm) return fill(template, false);
  const head = fillFrontmatter(fm[1], vars, fill);
  return `---
${head}
---${fm[2]}` + fill(template.slice(fm[0].length), false);
}
function fillFrontmatter(head, vars, fill) {
  return head.split(/\r?\n/).map((line) => {
    const m = /^(\s*(?:-\s+|[A-Za-z0-9_ -]+:\s*))(.*)$/.exec(line);
    if (!m || !m[2].includes("{{")) return line;
    const value = m[2];
    if (/^\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\}$/.test(value.trim())) return (m[1] + fill(value.trim(), true)).trimEnd();
    const raw = fill(value, false);
    if (raw === value) return line;
    return (m[1] + yamlScalar(raw.replace(/^"(.*)"$/, "$1"))).trimEnd();
  }).join("\n");
}
function safeFileName(name, maxLength = 80) {
  let s = name.replace(/[\\/:]/g, "-").replace(/[*?"<>|#^[\]]/g, "").replace(/\s+/g, " ").trim();
  if (s.length > maxLength) s = s.slice(0, maxLength).replace(/\s+\S*$/, "").trim() || s.slice(0, maxLength);
  s = s.replace(/[. ]+$/, "");
  return s || "Untitled";
}
function nextId(existing, prefix, digits) {
  const re = new RegExp(`^${escapeRegExp(prefix)}-(\\d+)\\b`);
  let max = 0;
  for (const id of existing) {
    const m = re.exec(id.trim());
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${String(max + 1).padStart(digits, "0")}`;
}
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function pad2(n) {
  return String(n).padStart(2, "0");
}
function isoDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function clockTime(d) {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function cleanDoi(input) {
  const m = /(10\.\d{4,9}\/\S+)/.exec(input.trim());
  if (!m) return void 0;
  return m[1].replace(/[.,;)\]]+$/, "");
}
function stripTags(s) {
  return s.replace(/<jats:title>[\s\S]*?<\/jats:title>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function initials(given) {
  return given.split(/[\s]+/).filter(Boolean).map(
    (part) => part.split("-").map((p) => p ? p[0].toUpperCase() + "." : "").join("-")
  ).join(" ");
}
function crossrefVars(work) {
  const authors = (work.author ?? []).map((a) => ({
    family: a.family ?? a.name ?? "",
    given: a.given ?? ""
  }));
  const yearOf = (d) => d?.["date-parts"]?.[0]?.[0];
  const year = String(
    yearOf(work["published-print"]) ?? yearOf(work["journal-issue"]?.["published-print"]) ?? yearOf(work.issued) ?? yearOf(work.published) ?? ""
  );
  const title = stripTags(work.title?.[0] ?? "");
  const journal = stripTags(work["container-title"]?.[0] ?? "");
  const journalShort = stripTags(work["short-container-title"]?.[0] ?? journal);
  const pages = work.page ?? work["article-number"] ?? "";
  const acsAuthors = authors.map((a) => a.given ? `${a.family}, ${initials(a.given)}` : a.family).join("; ");
  const parts = [`${acsAuthors}${acsAuthors ? " " : ""}${title}.`, journalShort && `*${journalShort}*`];
  let citation = parts.filter(Boolean).join(" ");
  if (year) citation += ` **${year}**`;
  if (work.volume) citation += `, *${work.volume}*`;
  if (work.issue) citation += ` (${work.issue})`;
  if (pages) citation += `, ${pages}`;
  citation += ".";
  if (work.DOI) citation += ` https://doi.org/${work.DOI}`;
  return {
    doi: work.DOI ?? "",
    title,
    authors: authors.map((a) => [a.given, a.family].filter(Boolean).join(" ")).join(", "),
    first_author: authors[0]?.family ?? "",
    journal,
    journal_short: journalShort,
    year,
    volume: work.volume ?? "",
    issue: work.issue ?? "",
    pages,
    url: work.DOI ? `https://doi.org/${work.DOI}` : work.URL ?? "",
    citation,
    abstract: work.abstract ? stripTags(work.abstract) : ""
  };
}
function paperFileName(vars) {
  const words = (vars.title ?? "").split(/\s+/).slice(0, 8).join(" ");
  return safeFileName([vars.first_author, vars.year, words].filter(Boolean).join(" "));
}

// src/settings.ts
var import_obsidian3 = require("obsidian");
var DEFAULT_SETTINGS = {
  author: "",
  idPrefix: "EX",
  idDigits: 3,
  numbering: "notebook",
  notebook: 1,
  pagesPerNotebook: 0,
  experimentsFolder: "Experiments",
  projectsFolder: "Projects",
  compoundsFolder: "Compounds",
  literatureFolder: "Literature",
  templatesFolder: "Templates",
  dataFolder: "Data",
  exportsFolder: "Exports",
  folderPerProject: false,
  statuses: "planned, running, analysis, done, failed, on hold",
  allowCrossref: true,
  nmrFrequency: 400,
  nmrSolvent: "CDCl3",
  nmrPicture: true,
  cvConvention: "IUPAC",
  isotopePattern: true,
  rdkit: true,
  timeFormat: "24h",
  supervisorName: "",
  supervisorEmail: "",
  signature: "",
  weekEndDay: 4,
  weekEndHour: 17,
  checkinsFolder: "Check-ins",
  reportsFolder: "Reports",
  checkinReminder: true,
  activityLog: true
};
var ChemNotebookSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    const s = this.plugin.settings;
    const save = () => this.plugin.saveSettings();
    new import_obsidian3.Setting(containerEl).setName("Experiments").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Your name or initials").setDesc("Written into the author property of new notes.").addText((t) => t.setPlaceholder("e.g. A. Chemist").setValue(s.author).onChange(async (v) => {
      s.author = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Experiment ID prefix").setDesc("Your initials work well: SS gives SS-3-047 (notebook 3, page 47), or SS-001 with plain numbering.").addText((t) => t.setValue(s.idPrefix).onChange(async (v) => {
      s.idPrefix = v.trim().replace(/[^A-Za-z0-9.]/g, "") || "EX";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Numbering").setDesc("Notebook and page: like a paper notebook, each experiment is the next page of the current notebook and is saved in Experiments/Notebook 03/. Plain: one running number in one folder.").addDropdown(
      (d) => d.addOptions({ notebook: "Notebook and page (SS-3-047)", sequential: "Plain (SS-047)" }).setValue(s.numbering).onChange(async (v) => {
        s.numbering = v;
        await save();
        this.display();
      })
    );
    if (s.numbering === "notebook") {
      new import_obsidian3.Setting(containerEl).setName("Current notebook").setDesc("New pages go into this notebook. \u201CStart a new notebook\u201D in the command list moves on to the next one.").addText((t) => t.setValue(String(s.notebook)).onChange(async (v) => {
        const n = parseInt(v, 10);
        if (n > 0) {
          s.notebook = n;
          await save();
        }
      }));
      new import_obsidian3.Setting(containerEl).setName("Pages per notebook").setDesc("Start the next notebook automatically after this many pages, e.g. 150 to match a paper notebook. 0 never moves on by itself.").addText((t) => t.setValue(String(s.pagesPerNotebook)).onChange(async (v) => {
        s.pagesPerNotebook = Math.max(0, parseInt(v, 10) || 0);
        await save();
      }));
    }
    new import_obsidian3.Setting(containerEl).setName(s.numbering === "notebook" ? "Digits in the page number" : "Digits in the number").addDropdown((d) => d.addOptions({ "3": "3 (001)", "4": "4 (0001)" }).setValue(String(s.idDigits)).onChange(async (v) => {
      s.idDigits = parseInt(v, 10);
      await save();
    }));
    if (s.numbering === "sequential") {
      new import_obsidian3.Setting(containerEl).setName("Subfolder per project").setDesc("Put new experiments in Experiments/<project>/ instead of one folder.").addToggle((t) => t.setValue(s.folderPerProject).onChange(async (v) => {
        s.folderPerProject = v;
        await save();
      }));
    }
    new import_obsidian3.Setting(containerEl).setName("Statuses").setDesc("Columns of the experiment board and choices of \u201CSet experiment status\u201D, in order, separated by commas.").addText((t) => t.setValue(s.statuses).onChange(async (v) => {
      s.statuses = v || DEFAULT_SETTINGS.statuses;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Time stamps").addDropdown((d) => d.addOptions({ "24h": "24-hour (14:05)", "12h": "12-hour (2:05 PM)" }).setValue(s.timeFormat).onChange(async (v) => {
      s.timeFormat = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Check-ins and weekly update").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Supervisor's name").setDesc("For the greeting: \u201CDear Dr. \u2026,\u201D.").addText((t) => t.setPlaceholder("e.g. Smith").setValue(s.supervisorName).onChange(async (v) => {
      s.supervisorName = v.trim().replace(/^dr\.?\s+/i, "");
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Supervisor's email (optional)").setDesc("Fills the \u201CTo\u201D field when you choose \u201COpen in my email app\u201D. Stays in this notebook.").addText((t) => t.setValue(s.supervisorEmail).onChange(async (v) => {
      s.supervisorEmail = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Your name for the signature").addText((t) => t.setPlaceholder(s.author || "Your name").setValue(s.signature).onChange(async (v) => {
      s.signature = v.trim();
      await save();
    }));
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    new import_obsidian3.Setting(containerEl).setName("The week ends on").setDesc("Check-ins and notebook changes up to this time go into that week's update. Default: Thursday 5 pm, so the week runs Friday to Thursday.").addDropdown((d) => d.addOptions(Object.fromEntries(days.map((x, i) => [String(i), x]))).setValue(String(s.weekEndDay)).onChange(async (v) => {
      s.weekEndDay = parseInt(v, 10);
      await save();
    })).addDropdown(
      (d) => d.addOptions(Object.fromEntries(Array.from({ length: 24 }, (_, h) => [String(h), `${h % 12 || 12}:00 ${h < 12 ? "am" : "pm"}`]))).setValue(String(s.weekEndHour)).onChange(async (v) => {
        s.weekEndHour = parseInt(v, 10);
        await save();
      })
    );
    new import_obsidian3.Setting(containerEl).setName("Daily reminder").setDesc("Once a day, ask the check-in questions if today's check-in is not answered yet.").addToggle((t) => t.setValue(s.checkinReminder).onChange(async (v) => {
      s.checkinReminder = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Keep a record of changes").setDesc("Notes which pages you created, which sections you edited and which properties changed (status, yield, NMR\u2026), so the weekly update can list them. Saved inside the notebook in .chem-notebook/activity.").addToggle((t) => t.setValue(s.activityLog).onChange(async (v) => {
      s.activityLog = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Blocks").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Default NMR frequency (MHz)").setDesc("Used by nmr blocks that do not say freq:. \xB9\xB3C and other nuclei are scaled from the \xB9H value.").addText((t) => t.setValue(String(s.nmrFrequency)).onChange(async (v) => {
      s.nmrFrequency = parseFloat(v) || 400;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Default NMR solvent").addText((t) => t.setValue(s.nmrSolvent).onChange(async (v) => {
      s.nmrSolvent = v.trim() || "CDCl3";
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Draw schematic NMR spectra").addToggle((t) => t.setValue(s.nmrPicture).onChange(async (v) => {
      s.nmrPicture = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Voltammogram convention").setDesc("IUPAC: positive potentials to the right, oxidation current positive. US: the axis is reversed.").addDropdown((d) => d.addOptions({ IUPAC: "IUPAC", US: "US (polarographic)" }).setValue(s.cvConvention).onChange(async (v) => {
      s.cvConvention = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Isotope pattern in HRMS blocks").addToggle((t) => t.setValue(s.isotopePattern).onChange(async (v) => {
      s.isotopePattern = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Structures with RDKit").setDesc("Draws smiles and scheme blocks and runs structure search with the RDKit copy in the plugin folder (no internet).").addToggle((t) => t.setValue(s.rdkit).onChange(async (v) => {
      s.rdkit = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Internet").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Look up DOIs at Crossref").setDesc("The only feature that goes online: \u201CNew literature note from DOI\u201D asks api.crossref.org for the title, authors and journal. Turn off to keep the notebook fully offline; the command then makes a note you fill in by hand.").addToggle((t) => t.setValue(s.allowCrossref).onChange(async (v) => {
      s.allowCrossref = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Folders").setHeading();
    const folder = (name, key) => new import_obsidian3.Setting(containerEl).setName(name).addText(
      (t) => t.setValue(String(s[key])).onChange(async (v) => {
        s[key] = v.trim().replace(/^\/+|\/+$/g, "") || String(DEFAULT_SETTINGS[key]);
        await save();
      })
    );
    folder("Experiments", "experimentsFolder");
    folder("Projects", "projectsFolder");
    folder("Compounds", "compoundsFolder");
    folder("Literature", "literatureFolder");
    folder("Templates", "templatesFolder");
    folder("Instrument data", "dataFolder");
    folder("Exports (CSV, BibTeX, SI)", "exportsFolder");
    folder("Daily check-ins", "checkinsFolder");
    folder("Weekly updates", "reportsFolder");
  }
};

// src/ui/board.ts
var import_obsidian4 = require("obsidian");
var BOARD_VIEW = "chem-notebook-board";
var linkText = (v) => typeof v === "string" ? v.replace(/^\[\[|\]\]$/g, "").split("|")[0] : "";
var BoardView = class extends import_obsidian4.ItemView {
  constructor(leaf, host) {
    super(leaf);
    this.project = "";
    this.query = "";
    this.host = host;
  }
  getViewType() {
    return BOARD_VIEW;
  }
  getDisplayText() {
    return "Experiment board";
  }
  getIcon() {
    return "kanban-square";
  }
  async onOpen() {
    this.registerEvent(this.app.metadataCache.on("changed", () => this.schedule()));
    this.registerEvent(this.app.vault.on("delete", () => this.schedule()));
    this.registerEvent(this.app.vault.on("rename", () => this.schedule()));
    this.render();
  }
  schedule() {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.render(), 300);
  }
  cards() {
    return this.host.experiments().map((file) => {
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
      return {
        file,
        id: String(fm.id ?? ""),
        title: String(fm.title ?? file.basename),
        status: String(fm.status ?? "planned").toLowerCase(),
        project: linkText(fm.project),
        date: String(fm.date ?? ""),
        kind: String(fm.kind ?? "")
      };
    });
  }
  render() {
    const root = this.contentEl;
    root.empty();
    root.addClass("chem-nb-board-view");
    const all = this.cards();
    const projects = [...new Set(all.map((c2) => c2.project).filter(Boolean))].sort();
    const bar = root.createDiv({ cls: "chem-nb-board-bar" });
    const sel = bar.createEl("select", { cls: "dropdown" });
    sel.createEl("option", { value: "", text: "All projects" });
    for (const p of projects) sel.createEl("option", { value: p, text: p });
    sel.value = this.project;
    sel.addEventListener("change", () => {
      this.project = sel.value;
      this.render();
    });
    const search = bar.createEl("input", { type: "search", placeholder: "Filter by ID or title", value: this.query });
    search.addEventListener("input", () => {
      this.query = search.value;
      const pos = search.selectionStart;
      this.render();
      const again = this.contentEl.querySelector(".chem-nb-board-bar input");
      again?.focus();
      if (pos !== null) again?.setSelectionRange(pos, pos);
    });
    const q = this.query.toLowerCase();
    const shown = all.filter((c2) => (!this.project || c2.project === this.project) && (!q || `${c2.id} ${c2.title}`.toLowerCase().includes(q)));
    bar.createSpan({ cls: "chem-nb-muted", text: `${shown.length} experiment${shown.length === 1 ? "" : "s"} \xB7 drag a card to change its status` });
    const statuses = this.host.statuses();
    const extra = [...new Set(shown.map((c2) => c2.status))].filter((s) => !statuses.includes(s));
    const cols = root.createDiv({ cls: "chem-nb-board" });
    for (const status of [...statuses, ...extra]) {
      const col = cols.createDiv({ cls: "chem-nb-board-col" });
      const items = shown.filter((c2) => c2.status === status).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
      const head = col.createDiv({ cls: "chem-nb-board-head" });
      head.createSpan({ text: status });
      head.createSpan({ cls: "chem-nb-board-count", text: String(items.length) });
      const list = col.createDiv({ cls: "chem-nb-board-list" });
      col.addEventListener("dragover", (e) => {
        e.preventDefault();
        col.addClass("is-over");
      });
      col.addEventListener("dragleave", () => col.removeClass("is-over"));
      col.addEventListener("drop", async (e) => {
        e.preventDefault();
        col.removeClass("is-over");
        const path = e.dataTransfer?.getData("text/plain");
        const file = path ? this.app.vault.getAbstractFileByPath(path) : null;
        if (!(file instanceof import_obsidian4.TFile)) return;
        await this.app.fileManager.processFrontMatter(file, (fm) => {
          fm.status = status;
          if (status === "done" && !fm.completed) fm.completed = isoDate(/* @__PURE__ */ new Date());
        });
        new import_obsidian4.Notice(`${file.basename}: ${status}`);
      });
      for (const c2 of items) {
        const card = list.createDiv({ cls: "chem-nb-card", attr: { draggable: "true" } });
        card.addEventListener("dragstart", (e) => e.dataTransfer?.setData("text/plain", c2.file.path));
        card.createDiv({ cls: "chem-nb-card-id", text: [c2.id, c2.kind].filter(Boolean).join(" \xB7 ") });
        card.createDiv({ cls: "chem-nb-card-title", text: c2.title });
        const meta = [c2.project, c2.date].filter(Boolean).join(" \xB7 ");
        if (meta) card.createDiv({ cls: "chem-nb-card-meta", text: meta });
        card.addEventListener("click", (e) => this.app.workspace.getLeaf(e.ctrlKey || e.metaKey).openFile(c2.file));
      }
      if (items.length === 0) list.createDiv({ cls: "chem-nb-card-empty", text: "\u2014" });
    }
  }
};

// src/ui/modals.ts
var import_obsidian6 = require("obsidian");

// src/ui/dom.ts
var import_obsidian5 = require("obsidian");
function appendFormula(parent, formula) {
  const span = parent.createSpan({ cls: "chem-nb-formula" });
  for (const piece of formulaPieces(formula)) {
    if (piece.kind === "sub") span.createEl("sub", { text: piece.text });
    else if (piece.kind === "sup") span.createEl("sup", { text: piece.text });
    else span.appendText(piece.text);
  }
  return span;
}
function copyButton(parent, label, text) {
  const btn = parent.createEl("button", { cls: "chem-nb-copy", text: label });
  btn.addEventListener("click", async (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    try {
      await navigator.clipboard.writeText(text());
      new import_obsidian5.Notice("Copied");
    } catch {
      new import_obsidian5.Notice("Could not copy to the clipboard");
    }
  });
  return btn;
}
function errorBox(parent, messages) {
  if (messages.length === 0) return;
  const box = parent.createDiv({ cls: "chem-nb-errors" });
  for (const m of messages) richText(box.createDiv(), m);
}
function blockRoot(el, kind) {
  return el.createDiv({ cls: ["chem-nb-block", `chem-nb-${kind}`] });
}
function richText(parent, text) {
  const parts = text.split(/(`[^`]+`)/);
  for (const p of parts) {
    if (p.startsWith("`") && p.endsWith("`") && p.length > 1) parent.createEl("code", { text: p.slice(1, -1) });
    else if (p) parent.appendText(p);
  }
}
function simpleTable(parent, headers, rows, cls = "") {
  const table = parent.createDiv({ cls: "chem-nb-table-wrap" }).createEl("table", { cls: `chem-nb-table ${cls}`.trim() });
  const hr = table.createEl("thead").createEl("tr");
  for (const [h, n] of headers) hr.createEl("th", { text: h, cls: n ? "chem-nb-num" : "" });
  const tb = table.createEl("tbody");
  for (const r of rows) {
    const tr = tb.createEl("tr");
    r.forEach((c2, k) => {
      const td = tr.createEl("td", { cls: headers[k]?.[1] ? "chem-nb-num" : "" });
      if (typeof c2 === "string") td.setText(c2);
      else c2(td);
    });
  }
  return table;
}
function kvGrid(parent, rows) {
  const grid = parent.createDiv({ cls: "chem-nb-kv" });
  for (const [k, v] of rows) {
    grid.createDiv({ cls: "chem-nb-k", text: k });
    const cell = grid.createDiv({ cls: "chem-nb-v" });
    if (typeof v === "string") cell.setText(v);
    else v(cell);
  }
  return grid;
}
function hint(parent, text) {
  richText(parent.createDiv({ cls: "chem-nb-muted chem-nb-hint" }), text);
}

// src/ui/modals.ts
function submitOnEnter(modal, fn) {
  modal.contentEl.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter" && !evt.isComposing && evt.target.tagName === "INPUT") {
      evt.preventDefault();
      fn();
    }
  });
}
var NewExperimentModal = class extends import_obsidian6.Modal {
  constructor(app, projects, templates, previewId, onSubmit, defaults = {}) {
    super(app);
    this.projects = projects;
    this.templates = templates;
    this.previewId = previewId;
    this.onSubmit = onSubmit;
    this.input = { title: "", project: defaults.project ?? "", template: defaults.template ?? templates[0] ?? "" };
  }
  onOpen() {
    const { contentEl } = this;
    this.setTitle(`New experiment ${this.previewId()}`);
    new import_obsidian6.Setting(contentEl).setName("Title").addText((t) => {
      t.setPlaceholder("e.g. Synthesis of [Cp*Ir(bpy)Cl]Cl").onChange((v) => this.input.title = v);
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    new import_obsidian6.Setting(contentEl).setName("Project").addDropdown((d) => {
      d.addOption("", "\u2014 none \u2014");
      for (const p of this.projects) d.addOption(p, p);
      d.setValue(this.input.project).onChange((v) => this.input.project = v);
    });
    new import_obsidian6.Setting(contentEl).setName("Template").setDesc("Add your own: a note in the Templates folder whose name starts with \u201CExperiment\u201D.").addDropdown((d) => {
      for (const t of this.templates) d.addOption(t, t.replace(/^Experiment\s*[-–—:]\s*/, ""));
      d.setValue(this.input.template).onChange((v) => this.input.template = v);
    });
    new import_obsidian6.Setting(contentEl).addButton((b) => b.setButtonText("Create").setCta().onClick(() => this.submit()));
    submitOnEnter(this, () => this.submit());
  }
  async submit() {
    if (!this.input.title.trim()) {
      new import_obsidian6.Notice("Give the experiment a title");
      return;
    }
    this.close();
    await this.onSubmit({ ...this.input, title: this.input.title.trim() });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var FieldsModal = class extends import_obsidian6.Modal {
  constructor(app, heading, fields, action, onSubmit) {
    super(app);
    this.heading = heading;
    this.fields = fields;
    this.action = action;
    this.onSubmit = onSubmit;
    this.values = {};
  }
  onOpen() {
    this.setTitle(this.heading);
    let first = true;
    for (const f of this.fields) {
      this.values[f.key] = "";
      const setting = new import_obsidian6.Setting(this.contentEl).setName(f.name);
      if (f.desc) setting.setDesc(f.desc);
      const note = this.contentEl.createDiv({ cls: "chem-nb-modal-note" });
      setting.addText((t) => {
        t.setPlaceholder(f.placeholder ?? "").onChange((v) => {
          this.values[f.key] = v;
          if (f.onInput) {
            note.empty();
            f.onInput(v, note);
          }
        });
        if (first) window.setTimeout(() => t.inputEl.focus(), 0);
        first = false;
      });
    }
    new import_obsidian6.Setting(this.contentEl).addButton((b) => b.setButtonText(this.action).setCta().onClick(() => this.submit()));
    submitOnEnter(this, () => this.submit());
  }
  async submit() {
    for (const f of this.fields) {
      if (f.required && !this.values[f.key]?.trim()) {
        new import_obsidian6.Notice(`${f.name} is needed`);
        return;
      }
    }
    this.close();
    const trimmed = {};
    for (const [k, v] of Object.entries(this.values)) trimmed[k] = v.trim();
    await this.onSubmit(trimmed);
  }
  onClose() {
    this.contentEl.empty();
  }
};
function formulaPreview(value, note) {
  if (!value.trim()) return;
  const parsed = tryParseFormula(value);
  if (!parsed) {
    note.setText("Not a formula yet");
    return;
  }
  appendFormula(note, hillFormula(parsed.counts) + chargeLabel(parsed.charge));
  note.appendText(` \xB7 ${formatMolarMass(molarMass(parsed.counts))} g/mol`);
}
var MolarMassModal = class extends import_obsidian6.Modal {
  constructor(app, editor) {
    super(app);
    this.editor = editor;
    this.value = "";
  }
  onOpen() {
    this.setTitle("Molar mass");
    const out = this.contentEl.createDiv({ cls: "chem-nb-calc" });
    new import_obsidian6.Setting(this.contentEl).setName("Formula").setDesc("Abbreviations work: [Cp*IrCl2]2, Pd(PPh3)4, [nBu4N][PF6], CuSO4\xB75H2O.").addText((t) => {
      t.setPlaceholder("C10H8N2").onChange((v) => {
        this.value = v;
        this.show(out);
      });
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    this.contentEl.appendChild(out);
    const buttons = new import_obsidian6.Setting(this.contentEl);
    if (this.editor) {
      buttons.addButton(
        (b) => b.setButtonText("Insert molar mass").onClick(() => this.insert((f, mw) => `${f} (${mw} g/mol)`))
      );
      buttons.addButton(
        (b) => b.setButtonText("Insert formula block").setCta().onClick(() => this.insert((_f, _mw, raw) => "```formula\n" + raw + "\n```\n"))
      );
    }
  }
  show(out) {
    out.empty();
    const parsed = tryParseFormula(this.value);
    if (!this.value.trim()) return;
    if (!parsed) {
      out.setText("Not a formula yet");
      return;
    }
    const head = out.createDiv({ cls: "chem-nb-formula-head" });
    appendFormula(head, hillFormula(parsed.counts) + chargeLabel(parsed.charge));
    out.createDiv({ text: `${formatMolarMass(molarMass(parsed.counts))} g/mol \xB7 exact mass ${monoisotopicMass(parsed.counts).toFixed(4)}` });
    out.createDiv({
      cls: "chem-nb-muted",
      text: composition(parsed.counts).map((c2) => `${c2.element} ${c2.percent.toFixed(2)}%`).join(", ")
    });
  }
  insert(make) {
    const parsed = tryParseFormula(this.value);
    if (!parsed || !this.editor) {
      new import_obsidian6.Notice("Type a formula first");
      return;
    }
    this.editor.replaceSelection(make(hillFormula(parsed.counts), formatMolarMass(molarMass(parsed.counts)), this.value.trim()));
    this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ChoiceModal = class extends import_obsidian6.SuggestModal {
  constructor(app, choices, placeholder, onChoose) {
    super(app);
    this.choices = choices;
    this.onChoose = onChoose;
    this.setPlaceholder(placeholder);
  }
  getSuggestions(query) {
    const q = query.toLowerCase();
    return this.choices.filter((c2) => c2.toLowerCase().includes(q));
  }
  renderSuggestion(value, el) {
    el.setText(value);
  }
  onChooseSuggestion(item) {
    this.onChoose(item);
  }
};

// src/ui/rdkit.ts
var import_obsidian7 = require("obsidian");

// src/chem/molecule.ts
var SYMBOL_BY_Z = [];
for (const [sym, e] of Object.entries(ELEMENTS)) if (sym !== "D" && sym !== "T") SYMBOL_BY_Z[e.z] = sym;
function countsFromRdkitJson(text) {
  const json = JSON.parse(text);
  const def = { z: 6, impHs: 0, chg: 0, isotope: 0, ...json.defaults?.atom ?? {} };
  const counts = {};
  let charge = 0;
  const add = (sym, n) => {
    if (n) counts[sym] = (counts[sym] ?? 0) + n;
  };
  for (const mol of json.molecules ?? []) {
    for (const a of mol.atoms ?? []) {
      const z = a.z ?? def.z;
      const iso = a.isotope ?? def.isotope ?? 0;
      let sym = SYMBOL_BY_Z[z];
      if (z === 1 && iso === 2) sym = "D";
      if (z === 1 && iso === 3) sym = "T";
      if (z === 0) continue;
      if (!sym) throw new Error(`no element with atomic number ${z}`);
      add(sym, 1);
      add("H", a.impHs ?? def.impHs ?? 0);
      charge += a.chg ?? def.chg ?? 0;
    }
  }
  return { counts, charge };
}
function tanimoto(a, b) {
  let both = 0, either = 0;
  const n = Math.min(a.length, b.length);
  for (let k = 0; k < n; k++) {
    const x = a.charCodeAt(k) === 49;
    const y = b.charCodeAt(k) === 49;
    if (x && y) both++;
    if (x || y) either++;
  }
  return either === 0 ? 0 : both / either;
}

// src/ui/rdkit.ts
var loading;
function getRdkit(app, pluginDir) {
  if (!loading) {
    loading = (async () => {
      const dir = (0, import_obsidian7.normalizePath)(`${pluginDir}/rdkit`);
      const js = await app.vault.adapter.read(`${dir}/RDKit_minimal.js`);
      const wasm = await app.vault.adapter.readBinary(`${dir}/RDKit_minimal.wasm`);
      const module2 = { exports: {} };
      const factory = new Function("module", "exports", `${js}
;return typeof initRDKitModule !== "undefined" ? initRDKitModule : module.exports;`);
      const init = factory(module2, module2.exports);
      const url = URL.createObjectURL(new Blob([wasm], { type: "application/wasm" }));
      try {
        return await init({ locateFile: () => url });
      } finally {
        URL.revokeObjectURL(url);
      }
    })();
    loading.catch(() => loading = void 0);
  }
  return loading;
}
function molInfo(rd, mol) {
  const { counts, charge } = countsFromRdkitJson(mol.get_json());
  let inchi, inchikey;
  try {
    inchi = mol.get_inchi() || void 0;
    if (inchi) inchikey = rd.get_inchikey_for_inchi(inchi) || void 0;
  } catch {
  }
  return {
    smiles: mol.get_smiles(),
    formula: hillFormula(counts) + chargeLabel(charge),
    charge,
    counts,
    mw: molarMass(counts),
    exact: monoisotopicMass(counts),
    inchi,
    inchikey
  };
}
function appendSvg(parent, svgText) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const node = doc.documentElement;
  if (!node || node.nodeName !== "svg") return void 0;
  const svg = document.importNode(node, true);
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  parent.appendChild(svg);
  return svg;
}
function drawMol(parent, mol, o = {}) {
  const details = {
    width: o.width ?? 320,
    height: o.height ?? 220,
    backgroundColour: [1, 1, 1, 0],
    bondLineWidth: 1.6,
    fixedBondLength: 28,
    padding: 0.08,
    ...o.highlight ?? {}
  };
  const box = parent.createDiv({ cls: "chem-nb-mol" });
  appendSvg(box, mol.get_svg_with_highlights(JSON.stringify(details)));
}
function readMol(rd, input) {
  const mol = rd.get_mol(input.trim(), JSON.stringify({ removeHs: false }));
  if (!mol || !mol.is_valid()) {
    mol?.delete();
    throw new Error(`RDKit could not read "${input.length > 60 ? input.slice(0, 57) + "\u2026" : input}"`);
  }
  return mol;
}

// src/chem/isotopes.ts
function tidy(d, tol, prune) {
  d.sort((a, b) => a.m - b.m);
  const out = [];
  for (const pk of d) {
    const last = out[out.length - 1];
    if (last && pk.m - last.m < tol) {
      const p = last.p + pk.p;
      last.m = (last.m * last.p + pk.m * pk.p) / p;
      last.p = p;
    } else out.push({ ...pk });
  }
  const max = Math.max(...out.map((x) => x.p));
  return out.filter((x) => x.p >= max * prune);
}
function convolve(a, b, tol, prune) {
  const out = [];
  for (const x of a) for (const y of b) out.push({ m: x.m + y.m, p: x.p * y.p });
  return tidy(out, tol, prune);
}
function power(d, n, tol, prune) {
  let result = [{ m: 0, p: 1 }];
  let base = d;
  let k = n;
  while (k > 0) {
    if (k & 1) result = convolve(result, base, tol, prune);
    k >>= 1;
    if (k) base = convolve(base, base, tol, prune);
  }
  return result;
}
function isotopePattern(counts, charge = 0, tol = 0.01, minRel = 0.1) {
  let dist = [{ m: 0, p: 1 }];
  const prune = 1e-6;
  for (const [el, n] of Object.entries(counts)) {
    if (n <= 0) continue;
    const data = ELEMENTS[el];
    if (!data) throw new Error(`unknown element ${el}`);
    const iso = data.isotopes.map(([m, p]) => ({ m, p }));
    if (!Number.isInteger(n)) throw new Error(`isotope patterns need whole atom counts (${el}${n})`);
    dist = convolve(dist, power(iso, n, tol, prune), tol, prune);
  }
  const z = Math.abs(charge) || 1;
  const max = Math.max(...dist.map((d) => d.p));
  return dist.map((d) => ({ mz: (d.m - charge * ELECTRON_MASS) / z, rel: 100 * d.p / max, abundance: d.p })).filter((d) => d.rel >= minRel);
}

// src/blocks/data.ts
function splitFields(line, delimiter) {
  if (delimiter === " ") return line.trim().split(/\s+/);
  return line.split(delimiter).map((f) => f.trim());
}
function toNumber(field, decimalComma) {
  if (field === void 0) return NaN;
  let f = field.trim().replace(/^"|"$/g, "");
  if (decimalComma) f = f.replace(",", ".");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(f)) return NaN;
  return parseFloat(f);
}
function detectDelimiter(lines2) {
  const numeric = lines2.filter((l) => /\d/.test(l) && /^[\s\d.,;eE+\-"]+$/.test(l));
  const sample = (numeric.length >= 2 ? numeric : lines2.filter((l) => /\d/.test(l))).slice(-50);
  const score = (d) => {
    const counts = sample.map((l) => l.split(d).length - 1);
    const nonzero = counts.filter((c2) => c2 > 0);
    if (nonzero.length < sample.length * 0.8) return 0;
    const mode = nonzero.sort((a, b) => a - b)[Math.floor(nonzero.length / 2)];
    return nonzero.filter((c2) => c2 === mode).length;
  };
  let best = " ";
  let bestScore = 0;
  for (const d of ["	", ";", ","]) {
    const s = score(d);
    if (s > bestScore) {
      best = d;
      bestScore = s;
    }
  }
  return best;
}
function parseColumns(text, xWant, yWant) {
  const warnings = [];
  const lines2 = text.split(/\r?\n/);
  const delimiter = detectDelimiter(lines2);
  const rows = lines2.map((l) => l.trim() ? splitFields(l.replace(/^\uFEFF/, ""), delimiter) : []);
  const decimalComma = delimiter !== "," && rows.some((r) => r.some((f) => /^[+-]?\d+,\d+([eE][+-]?\d+)?$/.test(f)));
  const firstData = rows.findIndex((r) => r.filter((f) => Number.isFinite(toNumber(f, decimalComma))).length >= 2);
  if (firstData < 0) return { x: [], y: [], headers: [], warnings: ["no numeric data found"] };
  const headerLines = rows.slice(Math.max(0, firstData - 6), firstData).reverse();
  const resolve = (want, fallback) => {
    if (want === void 0 || want === "") return { col: fallback };
    if (/^\d+$/.test(want)) return { col: parseInt(want, 10) - 1 };
    for (const h of headerLines) {
      const idx = h.findIndex((f) => f.replace(/^"|"$/g, "") === want);
      if (idx >= 0) return { col: idx, header: h[idx] };
    }
    for (const h of headerLines) {
      const idx = h.findIndex((f) => f.toLowerCase().includes(want.toLowerCase()));
      if (idx >= 0) return { col: idx, header: h[idx] };
    }
    warnings.push(`column "${want}" not found; using column ${fallback + 1}`);
    return { col: fallback };
  };
  const numericCols = rows[firstData].map((f, idx) => Number.isFinite(toNumber(f, decimalComma)) ? idx : -1).filter((idx) => idx >= 0);
  const xr = resolve(xWant, numericCols[0]);
  const yr = resolve(yWant, numericCols[1] ?? numericCols[0] + 1);
  const headerFor = (col, found) => {
    if (found) return found.replace(/^"|"$/g, "");
    for (const h of headerLines) if (h.length > col && !Number.isFinite(toNumber(h[col], decimalComma)) && h[col]) return h[col].replace(/^"|"$/g, "");
    return void 0;
  };
  const x = [];
  const y = [];
  for (let r = firstData; r < rows.length; r++) {
    const row = rows[r];
    const xv = toNumber(row[xr.col], decimalComma);
    const yv = toNumber(row[yr.col], decimalComma);
    if (!Number.isFinite(xv) || !Number.isFinite(yv)) continue;
    x.push(xv);
    y.push(yv);
  }
  if (x.length < 2) warnings.push("fewer than two data points");
  const headers = (headerLines[0] ?? []).map((h) => h.replace(/^"|"$/g, ""));
  return { x, y, xHeader: headerFor(xr.col, xr.header), yHeader: headerFor(yr.col, yr.header), headers, warnings };
}
function inlineColumns(lines2) {
  const x = [];
  const y = [];
  for (const l of lines2) {
    const parts = l.split(/[|,;\t]|\s+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length < 2) continue;
    const a = toNumber(parts[0].replace(/\u2212/g, "-"), false);
    const b = toNumber(parts[1].replace(/\u2212/g, "-"), false);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      x.push(a);
      y.push(b);
    }
  }
  return { x, y };
}
function potentialFactor(text) {
  if (!text) return void 0;
  if (/(^|[^a-z])mV\b/.test(text)) return 1e-3;
  if (/(^|[\s/(\[])V\b/.test(text) || /^V$/.test(text.trim())) return 1;
  return void 0;
}
function currentFactor(text) {
  if (!text) return void 0;
  const t = text.trim();
  if (/(^|[^a-zA-Z])mA\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(µ|μ|u)A\b/.test(t)) return 1e-6;
  if (/(^|[^a-zA-Z])nA\b/.test(t)) return 1e-9;
  if (/(^|[\s/(\[])A\b/.test(t) || /^A$/.test(t)) return 1;
  return void 0;
}
function timeFactor(text) {
  if (!text) return void 0;
  const t = text.trim();
  if (/(^|[^a-zA-Z])ms\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(min|minutes?)\b/.test(t)) return 60;
  if (/(^|[^a-zA-Z])(h|hr|hours?)\b/.test(t)) return 3600;
  if (/(^|[^a-zA-Z])(s|sec|seconds?)\b/.test(t)) return 1;
  return void 0;
}
function chargeFactor(text) {
  if (!text) return void 0;
  const t = text.trim();
  if (/(^|[^a-zA-Z])mC\b/.test(t)) return 1e-3;
  if (/(^|[^a-zA-Z])(µ|μ|u)C\b/.test(t)) return 1e-6;
  if (/(^|[\s/(\[])C\b/.test(t) || /^C$/.test(t)) return 1;
  return void 0;
}

// src/blocks/cv.ts
function parseCvOptions(source) {
  const opts = { traces: [], convention: "IUPAC", peaks: false, errors: [] };
  const defaults = {};
  let current;
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^([A-Za-z_ ]+?)\s*:\s*(.*)$/.exec(line);
    if (!m) {
      opts.errors.push(`could not read "${line}" (expected key: value)`);
      continue;
    }
    const key = m[1].toLowerCase().replace(/\s+/g, "_");
    const value = m[2].trim().replace(/^\[\[(.*)\]\]$/, "$1");
    const target = current ?? defaults;
    switch (key) {
      case "file":
        current = { ...defaults, file: value };
        opts.traces.push(current);
        break;
      case "label":
        if (current) current.label = value;
        else opts.errors.push("label: goes after its file: line");
        break;
      case "x":
      case "potential":
        target.x = value;
        break;
      case "y":
      case "current":
        target.y = value;
        break;
      case "cycle":
      case "scan": {
        const v = /^last$/i.test(value) ? "last" : parseInt(value, 10);
        if (v === "last" || Number.isInteger(v) && v > 0) target.cycle = v;
        else opts.errors.push(`cycle: "${value}" should be a number such as 2, or last`);
        break;
      }
      case "x_unit":
        target.xUnit = value;
        break;
      case "y_unit":
        target.yUnit = value;
        break;
      case "title":
        opts.title = value;
        break;
      case "fc":
      case "e_fc":
      case "ferrocene": {
        const v = parsePotential(value);
        if (v === void 0) opts.errors.push(`fc: "${value}" should be a potential in V, e.g. fc: 0.452`);
        else opts.fc = v;
        break;
      }
      case "shift": {
        const v = parsePotential(value);
        if (v === void 0) opts.errors.push(`shift: "${value}" should be a potential in V`);
        else opts.shift = v;
        break;
      }
      case "reference":
      case "ref":
        opts.reference = value;
        break;
      case "convention":
        if (/^us|polarographic|american/i.test(value)) opts.convention = "US";
        else if (/^iupac/i.test(value)) opts.convention = "IUPAC";
        else opts.errors.push(`convention: "${value}" should be IUPAC or US`);
        break;
      case "area": {
        const q = parseQuantity(value, ["area"]) ?? (/^[\d.]+$/.test(value) ? { value: parseFloat(value), kind: "area", rest: "" } : void 0);
        if (q && q.value > 0) opts.area = q.value;
        else opts.errors.push(`area: "${value}" should be in cm2`);
        break;
      }
      case "peaks": {
        const on = /^(true|yes|on|1)$/i.test(value);
        if (current) current.peaks = on;
        else opts.peaks = on;
        break;
      }
      default:
        opts.errors.push(`unknown option "${m[1]}"`);
    }
  }
  if (opts.traces.length === 0) opts.errors.push("add a data file: file: Data/my-cv.csv");
  return opts;
}
function parsePotential(value) {
  const q = parseQuantity(value, ["potential"]);
  if (q) return q.value;
  if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(value.trim())) return parseFloat(value);
  return void 0;
}
function parseCvData(text, spec) {
  const cols = parseColumns(text, spec.x, spec.y);
  const warnings = [...cols.warnings];
  if (cols.x.length === 0) return { e: new Float64Array(), i: new Float64Array(), warnings };
  const xf = potentialFactor(spec.xUnit) ?? potentialFactor(cols.xHeader) ?? 1;
  let yf = currentFactor(spec.yUnit) ?? currentFactor(cols.yHeader);
  if (yf === void 0) {
    yf = 1;
    if (!spec.yUnit) warnings.push("current unit not in the header; assuming A (set y_unit: mA if needed)");
  }
  let e = cols.x.map((v) => v * xf);
  let i = cols.y.map((v) => v * yf);
  if (spec.cycle !== void 0) {
    const picked = pickCycle(e, spec.cycle);
    if (picked) {
      e = e.slice(picked[0], picked[1] + 1);
      i = i.slice(picked[0], picked[1] + 1);
    } else warnings.push(`cycle ${spec.cycle} not found (the file has ${Math.ceil(sweeps(e).length / 2)} cycles)`);
  }
  return { e: Float64Array.from(e), i: Float64Array.from(i), xHeader: cols.xHeader, yHeader: cols.yHeader, warnings };
}
function sweeps(e) {
  const n = e.length;
  if (n < 2) return [];
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < n; k++) {
    if (e[k] < lo) lo = e[k];
    if (e[k] > hi) hi = e[k];
  }
  const tol = (hi - lo) * 0.01;
  const out = [];
  let start = 0;
  let dir = 0;
  let extreme = 0;
  for (let k = 1; k < n; k++) {
    if (dir === 0) {
      if (Math.abs(e[k] - e[start]) > tol) {
        dir = Math.sign(e[k] - e[start]);
        extreme = k;
      }
      continue;
    }
    if ((e[k] - e[extreme]) * dir > 0) extreme = k;
    else if (Math.abs(e[k] - e[extreme]) > tol) {
      out.push([start, extreme]);
      start = extreme;
      dir = -dir;
      extreme = k;
    }
  }
  out.push([start, n - 1]);
  return out;
}
function pickCycle(e, which) {
  const s = sweeps(e);
  if (s.length === 0) return void 0;
  const cycles = Math.ceil(s.length / 2);
  const c2 = which === "last" ? cycles : which;
  if (c2 < 1 || c2 > cycles) return void 0;
  const a = s[(c2 - 1) * 2];
  const b = s[Math.min((c2 - 1) * 2 + 1, s.length - 1)];
  return [a[0], b[1]];
}
function findPeaks(e, i, convention) {
  if (e.length < 3) return void 0;
  let maxIdx = 0;
  let minIdx = 0;
  for (let k = 1; k < i.length; k++) {
    if (i[k] > i[maxIdx]) maxIdx = k;
    if (i[k] < i[minIdx]) minIdx = k;
  }
  const [a, c2] = convention === "IUPAC" ? [maxIdx, minIdx] : [minIdx, maxIdx];
  return {
    epa: e[a],
    ipa: i[a],
    epc: e[c2],
    ipc: i[c2],
    eHalf: (e[a] + e[c2]) / 2,
    dEp: Math.abs(e[a] - e[c2])
  };
}
function referencing(opts) {
  if (opts.fc !== void 0) return { offset: -opts.fc + (opts.shift ?? 0), label: "Fc\u207A/Fc" };
  return { offset: opts.shift ?? 0, label: opts.reference ?? "ref." };
}
function niceTicks(min, max, target = 6) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (min === max) {
    const pad = Math.abs(min) * 0.1 || 1;
    min -= pad;
    max += pad;
  }
  const raw = (max - min) / Math.max(1, target - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  let step = mag;
  let bestScore = Infinity;
  for (const m of [mag / 10, mag, mag * 10]) {
    for (const f of [1, 2, 2.5, 5]) {
      const s = f * m;
      const count = Math.floor(max / s + 1e-9) - Math.ceil(min / s - 1e-9) + 1;
      if (count < 2) continue;
      const score = Math.abs(count - target) + (f === 2.5 ? 0.5 : 0);
      if (score < bestScore) {
        bestScore = score;
        step = s;
      }
    }
  }
  const start = Math.ceil(min / step - 1e-9) * step;
  const ticks = [];
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(12)));
  return ticks;
}
function currentUnit(maxAbs, density) {
  const suffix = density ? "/cm\xB2" : "";
  if (maxAbs >= 0.1) return { factor: 1, label: `A${suffix}` };
  if (maxAbs >= 1e-4) return { factor: 1e3, label: `mA${suffix}` };
  if (maxAbs >= 1e-7) return { factor: 1e6, label: `\xB5A${suffix}` };
  return { factor: 1e9, label: `nA${suffix}` };
}
function decimate(n, max) {
  if (n <= max) return Array.from({ length: n }, (_, k) => k);
  const step = n / max;
  const idx = [];
  for (let k = 0; k < max; k++) idx.push(Math.floor(k * step));
  if (idx[idx.length - 1] !== n - 1) idx.push(n - 1);
  return idx;
}

// src/ui/chart.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var MAX_POINTS = 4e3;
function svgEl(parent, tag, attrs) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent.appendChild(node);
  return node;
}
function decimalsFor(ticks) {
  if (ticks.length < 2) return 2;
  const step = Math.abs(ticks[1] - ticks[0]);
  let d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  if (Math.abs(Math.round(step * 10 ** d) - step * 10 ** d) > 1e-6) d += 1;
  return Math.min(d, 6);
}
function fmtNum(v, decimals) {
  const s = v.toFixed(decimals);
  if (/^-0(\.0+)?$/.test(s)) return s.slice(1);
  return s.startsWith("-") ? "\u2212" + s.slice(1) : s;
}
function legend(parent, items) {
  const box = parent.createDiv({ cls: "chem-nb-legend" });
  for (const it of items) {
    const item = box.createSpan({ cls: "chem-nb-legend-item" });
    item.createSpan({ cls: `chem-nb-key chem-nb-s${it.slot % 8 + 1}` });
    item.createSpan({ text: it.label });
  }
}
function renderChart(parent, series, opts) {
  const W = 720;
  const H = opts.height ?? 400;
  const M = { left: opts.hideYTicks ? 30 : 72, right: 18, top: 14, bottom: 50 };
  const visible = series.filter((s) => s.x.length > 0);
  if (opts.title) parent.createDiv({ cls: "chem-nb-cv-title", text: opts.title });
  const legendItems = visible.filter((s) => !s.quiet).map((s, k) => ({ label: s.label, slot: s.slot ?? k }));
  if ((opts.legend ?? legendItems.length > 1) && legendItems.length > 0) legend(parent, legendItems);
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const s of visible) {
    for (let k = 0; k < s.x.length; k++) {
      const x = s.x[k], y = s.y[k];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      if (opts.xDomain && (x < opts.xDomain[0] || x > opts.xDomain[1])) continue;
      if (x < xMin) xMin = x;
      if (x > xMax) xMax = x;
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
    }
    if (s.kind === "stick") {
      yMin = Math.min(yMin, 0);
    }
  }
  for (const m of opts.markers ?? []) {
    yMin = Math.min(yMin, m.y);
    yMax = Math.max(yMax, m.y);
  }
  if (opts.xDomain) [xMin, xMax] = opts.xDomain;
  if (opts.yDomain) [yMin, yMax] = opts.yDomain;
  else {
    const pad = (yMax - yMin) * 0.06 || Math.abs(yMax) * 0.1 || 1;
    yMin -= pad;
    yMax += pad;
  }
  if (!Number.isFinite(xMin) || !Number.isFinite(yMin)) return;
  if (xMin === xMax) {
    xMin -= 1;
    xMax += 1;
  }
  const xTicks = niceTicks(xMin, xMax, 7);
  const yTicks = niceTicks(yMin, yMax, 6);
  const plotL = M.left, plotR = W - M.right, plotT = M.top, plotB = H - M.bottom;
  const sx = (v) => {
    const f = (v - xMin) / (xMax - xMin || 1);
    return opts.reverseX ? plotR - f * (plotR - plotL) : plotL + f * (plotR - plotL);
  };
  const sy = (v) => plotB - (v - yMin) / (yMax - yMin || 1) * (plotB - plotT);
  const box = parent.createDiv({ cls: "chem-nb-cv-box" });
  const chart = svgEl(box, "svg", { viewBox: `0 0 ${W} ${H}`, class: "chem-nb-cv-svg", role: "img" });
  svgEl(chart, "title", {}).textContent = `${opts.title ?? "Chart"}: ${opts.yLabel} against ${opts.xLabel}`;
  const clipId = `chem-nb-clip-${Math.random().toString(36).slice(2)}`;
  const defs = svgEl(chart, "defs", {});
  const clip = svgEl(defs, "clipPath", { id: clipId });
  svgEl(clip, "rect", { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT });
  const xd = decimalsFor(xTicks);
  const yd = decimalsFor(yTicks);
  for (const v of xTicks) {
    if (v < xMin - 1e-12 || v > xMax + 1e-12) continue;
    const x = sx(v);
    svgEl(chart, "line", { x1: x, x2: x, y1: plotT, y2: plotB, class: "chem-nb-grid" });
    svgEl(chart, "text", { x, y: plotB + 18, class: "chem-nb-tick", "text-anchor": "middle" }).textContent = fmtNum(v, xd);
  }
  const showZero = opts.zeroLine ?? (yMin < 0 && yMax > 0);
  for (const v of yTicks) {
    if (v < yMin || v > yMax) continue;
    const y = sy(v);
    svgEl(chart, "line", { x1: plotL, x2: plotR, y1: y, y2: y, class: v === 0 && showZero ? "chem-nb-zero" : "chem-nb-grid" });
    if (!opts.hideYTicks) svgEl(chart, "text", { x: plotL - 8, y: y + 4, class: "chem-nb-tick", "text-anchor": "end" }).textContent = fmtNum(v, yd);
  }
  svgEl(chart, "line", { x1: plotL, x2: plotR, y1: plotB, y2: plotB, class: "chem-nb-axis" });
  svgEl(chart, "text", { x: (plotL + plotR) / 2, y: H - 8, class: "chem-nb-axis-label", "text-anchor": "middle" }).textContent = opts.xLabel;
  svgEl(chart, "text", { x: 0, y: 0, class: "chem-nb-axis-label", "text-anchor": "middle", transform: `translate(16 ${(plotT + plotB) / 2}) rotate(-90)` }).textContent = opts.yLabel;
  if (opts.corner) svgEl(chart, "text", { x: plotR - 4, y: plotT + 14, class: "chem-nb-tick", "text-anchor": "end" }).textContent = opts.corner;
  const layer = svgEl(chart, "g", { "clip-path": `url(#${clipId})` });
  const drawn = [];
  visible.forEach((s, k) => {
    const slot = s.slot ?? k;
    const cls = `chem-nb-s${slot % 8 + 1}`;
    const idx = decimate(s.x.length, MAX_POINTS);
    const inDomain = (x) => !opts.xDomain || x >= opts.xDomain[0] && x <= opts.xDomain[1];
    if ((s.kind ?? "line") === "line") {
      let d = "";
      let pen = false;
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) {
          pen = false;
          continue;
        }
        d += `${pen ? "L" : "M"}${sx(xv).toFixed(1)} ${sy(yv).toFixed(1)}`;
        pen = true;
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
      svgEl(layer, "path", { d, class: `chem-nb-line ${cls}${s.dashed ? " chem-nb-dashed" : ""}` });
    } else if (s.kind === "scatter") {
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) continue;
        svgEl(layer, "circle", { cx: sx(xv), cy: sy(yv), r: 4, class: `chem-nb-dot ${cls}` });
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
    } else {
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) continue;
        svgEl(layer, "line", { x1: sx(xv), x2: sx(xv), y1: sy(0), y2: sy(yv), class: `chem-nb-stick ${cls}` });
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
    }
  });
  for (const m of opts.markers ?? []) {
    const cx = sx(m.x), cy = sy(m.y);
    svgEl(chart, "circle", { cx, cy, r: 4.5, class: `chem-nb-dot chem-nb-s${m.slot % 8 + 1}${m.ring ? " chem-nb-ring" : ""}` });
    if (m.label) {
      const right = cx < (plotL + plotR) / 2;
      svgEl(chart, "text", { x: cx + (right ? 8 : -8), y: Math.max(plotT + 10, cy - 8), class: "chem-nb-mark-label", "text-anchor": right ? "start" : "end" }).textContent = m.label;
    }
  }
  if (drawn.length === 0) return;
  const cursor = svgEl(chart, "circle", { r: 4, class: "chem-nb-dot chem-nb-cursor", visibility: "hidden" });
  const tip = box.createDiv({ cls: "chem-nb-tip" });
  tip.hide();
  const hit = svgEl(chart, "rect", { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT, class: "chem-nb-hit" });
  const fmtTip = opts.tip ?? ((x, y) => ({ value: fmtNum(y, Math.max(yd + 1, 2)), sub: `${opts.xLabel}: ${fmtNum(x, xd + 1)}` }));
  hit.addEventListener("pointermove", (evt) => {
    const ctm = chart.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(evt.clientX, evt.clientY).matrixTransform(ctm.inverse());
    let best = -1;
    let bestD = Infinity;
    for (let k = 0; k < drawn.length; k++) {
      const dist = (drawn[k].x - p.x) ** 2 + (drawn[k].y - p.y) ** 2;
      if (dist < bestD) {
        bestD = dist;
        best = k;
      }
    }
    if (best < 0) return;
    const pt = drawn[best];
    const s = visible[pt.s];
    const slot = s.slot ?? pt.s;
    cursor.setAttribute("cx", String(pt.x));
    cursor.setAttribute("cy", String(pt.y));
    cursor.setAttribute("class", `chem-nb-dot chem-nb-cursor chem-nb-s${slot % 8 + 1}`);
    cursor.setAttribute("visibility", "visible");
    tip.empty();
    const t = fmtTip(pt.dx, pt.dy);
    tip.createDiv({ cls: "chem-nb-tip-value", text: t.value });
    tip.createDiv({ cls: "chem-nb-tip-sub", text: t.sub });
    if (legendItems.length > 1) {
      const lab = tip.createDiv({ cls: "chem-nb-tip-sub" });
      lab.createSpan({ cls: `chem-nb-key chem-nb-s${slot % 8 + 1}` });
      lab.appendText(s.label);
    }
    tip.show();
    const rect = box.getBoundingClientRect();
    const scale = rect.width / W;
    tip.style.left = `${Math.min(pt.x * scale + 12, rect.width - tip.offsetWidth - 4)}px`;
    tip.style.top = `${Math.max(pt.y * scale - tip.offsetHeight - 10, 0)}px`;
  });
  hit.addEventListener("pointerleave", () => {
    cursor.setAttribute("visibility", "hidden");
    tip.hide();
  });
}

// src/ui/render-analysis.ts
function keyValues2(source) {
  const out = {};
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) continue;
    const m = /^([A-Za-z_][A-Za-z_ ]*?)\s*:\s*(.*)$/.exec(line);
    if (m && !/^[A-Z][a-z]?$/.test(m[1])) out[m[1].toLowerCase().replace(/\s+/g, "_")] = m[2].trim();
    else if (out._ === void 0) out._ = line;
  }
  return out;
}
function renderHrms(source, el, showPattern = true) {
  const root = blockRoot(el, "hrms");
  const kv = keyValues2(source);
  const formula = kv.formula ?? kv._;
  if (!formula) {
    errorBox(root, ["Add `formula: C25H19Cl2N3` (the neutral molecule M) and `ion: [M+H]+`."]);
    return;
  }
  try {
    const r = computeHrms(formula, kv.ion, kv.found);
    const method = kv.method ?? kv.source ?? "ESI";
    const grid = root.createDiv({ cls: "chem-nb-kv" });
    const row = (label, fill) => {
      grid.createDiv({ cls: "chem-nb-k", text: label });
      fill(grid.createDiv({ cls: "chem-nb-v" }));
    };
    row("Ion", (c2) => {
      c2.appendText(r.ion.label + " \xB7 ");
      appendFormula(c2, r.ionFormula + chargeLabel(r.ion.charge));
    });
    row("Calcd m/z", (c2) => c2.createSpan({ cls: "chem-nb-strong", text: r.mz.toFixed(4) }));
    if (r.found !== void 0) {
      row("Found", (c2) => c2.appendText(r.foundText));
      row("Error", (c2) => {
        const ppm = r.ppm;
        const span = c2.createSpan({ text: `${ppm >= 0 ? "+" : ""}${ppm.toFixed(1)} ppm (${r.deltaMilli >= 0 ? "+" : ""}${r.deltaMilli.toFixed(1)} mDa)` });
        if (Math.abs(ppm) > 5) {
          span.addClass("chem-nb-flag");
          c2.createSpan({ cls: "chem-nb-muted", text: "  \u26A0 more than 5 ppm" });
        }
      });
    }
    const sentence = hrmsSentence(r, method);
    const si = root.createDiv({ cls: "chem-nb-si" });
    si.createSpan({ text: sentence });
    copyButton(si, "Copy", () => sentence);
    if (showPattern && !/^\s*pattern\s*:\s*(false|no|off)/im.test(source)) {
      const unitRes = /^\s*resolution\s*:\s*(unit|low|nominal)/im.test(source);
      const peaks = isotopePattern(r.ionCounts, r.ion.charge, unitRes ? 0.5 : 0.01, 0.5);
      if (peaks.length > 1) {
        const fig = root.createDiv({ cls: "chem-nb-pattern" });
        const markers = peaks.filter((p) => p.rel >= 10).map((p) => ({ x: p.mz, y: p.rel, slot: 0, label: p.mz.toFixed(unitRes ? 1 : 3) }));
        const found = r.found;
        renderChart(fig, [{ label: "calcd pattern", x: peaks.map((p) => p.mz), y: peaks.map((p) => p.rel), kind: "stick" }], {
          xLabel: "m/z",
          yLabel: "relative intensity (%)",
          height: 230,
          legend: false,
          markers: found !== void 0 ? [...markers.slice(0, 6), { x: found, y: 100, slot: 1, ring: true, label: markers.some((m) => Math.abs(m.x - found) < 0.6) ? void 0 : "found" }] : markers.slice(0, 6),
          corner: `calcd isotope pattern${found !== void 0 ? " \xB7 ring = found" : ""}`,
          yDomain: [0, 112],
          tip: (x, y) => ({ value: `m/z ${x.toFixed(4)}`, sub: `${y.toFixed(1)}% of the tallest peak` })
        });
        const base = peaks.reduce((a, b) => b.rel > a.rel ? b : a);
        if (Math.abs(base.mz - r.mz) > 0.3) {
          root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `The tallest peak of the pattern is at m/z ${base.mz.toFixed(4)}, not at the calcd value from the most abundant isotopes (${r.mz.toFixed(4)}).` });
        }
      }
    }
  } catch (e) {
    errorBox(root, [e.message]);
  }
}
function parseFound(text) {
  const found = {};
  const re = /([A-Z][a-z]?)\s*[,:=]?\s*(\d+(?:\.\d+)?)/g;
  let m;
  while (m = re.exec(text)) found[m[1]] = parseFloat(m[2]);
  return found;
}
var EA_ELEMENTS = ["C", "H", "N", "S"];
function renderFormula(source, el) {
  const root = blockRoot(el, "formula");
  const kv = keyValues2(source);
  const text = kv.formula ?? kv._;
  if (!text) {
    errorBox(root, ["Write a formula on the first line, e.g. `C20H24Cl2IrN2\xB70.5CH2Cl2`, and optionally `found: C 42.10, H 4.31, N 4.85`."]);
    return;
  }
  try {
    const parsed = parseFormula(text);
    const hill = hillFormula(parsed.counts);
    const mw = molarMass(parsed.counts);
    const mono = monoisotopicMass(parsed.counts);
    const comp = composition(parsed.counts);
    const head = root.createDiv({ cls: "chem-nb-formula-head" });
    appendFormula(head, hill + chargeLabel(parsed.charge));
    if (kv.name) head.createSpan({ cls: "chem-nb-muted", text: `  ${kv.name}` });
    const grid = root.createDiv({ cls: "chem-nb-kv" });
    grid.createDiv({ cls: "chem-nb-k", text: "Molar mass" });
    grid.createDiv({ cls: "chem-nb-v chem-nb-strong", text: `${formatMolarMass(mw)} g/mol` });
    grid.createDiv({ cls: "chem-nb-k", text: "Exact mass" });
    grid.createDiv({ cls: "chem-nb-v", text: `${mono.toFixed(4)} (monoisotopic, neutral)` });
    grid.createDiv({ cls: "chem-nb-k", text: "Composition" });
    grid.createDiv({ cls: "chem-nb-v", text: comp.map((c2) => `${c2.element} ${halfUp(c2.percent, 2)}%`).join(", ") });
    const ea = comp.filter((c2) => EA_ELEMENTS.includes(c2.element));
    if (ea.length > 0) {
      const calcd = `Anal. Calcd for ${hill}: ${ea.map((c2) => `${c2.element}, ${halfUp(c2.percent, 2)}`).join("; ")}.`;
      let sentence = calcd;
      if (kv.found) {
        const found = parseFound(kv.found);
        const rows = ea.filter((c2) => found[c2.element] !== void 0);
        if (rows.length > 0) {
          sentence += ` Found: ${rows.map((c2) => `${c2.element}, ${found[c2.element].toFixed(2)}`).join("; ")}.`;
          const table = root.createEl("table", { cls: "chem-nb-table chem-nb-ea" });
          const hr = table.createEl("thead").createEl("tr");
          for (const h of ["", "Calcd (%)", "Found (%)", "\u0394"]) hr.createEl("th", { text: h, cls: h ? "chem-nb-num" : "" });
          const tb = table.createEl("tbody");
          for (const c2 of rows) {
            const tr = tb.createEl("tr");
            tr.createEl("td", { text: c2.element });
            tr.createEl("td", { cls: "chem-nb-num", text: halfUp(c2.percent, 2) });
            tr.createEl("td", { cls: "chem-nb-num", text: found[c2.element].toFixed(2) });
            const d = found[c2.element] - c2.percent;
            const cell = tr.createEl("td", { cls: "chem-nb-num", text: `${d >= 0 ? "+" : ""}${d.toFixed(2)}` });
            if (Math.abs(d) > 0.4) {
              cell.addClass("chem-nb-flag");
              cell.appendText(" \u26A0");
            }
          }
          if (rows.some((c2) => Math.abs(found[c2.element] - c2.percent) > 0.4)) {
            root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "\u26A0 marks a difference above the usual \xB10.4% journal limit." });
          }
        }
      }
      const si = root.createDiv({ cls: "chem-nb-si" });
      si.createSpan({ text: sentence });
      copyButton(si, "Copy", () => sentence);
    }
  } catch (e) {
    errorBox(root, [`${text}: ${e.message}`]);
  }
}

// src/chem/ligands.ts
var c = (L, X, Z = 0) => ({ L, X, Z });
var LIGANDS = [
  // L (2 e)
  { names: ["CO", "carbonyl"], ...c(1, 0) },
  { names: ["CNR", "CNMe", "CNtBu", "CNXyl", "CNAr", "isocyanide"], ...c(1, 0) },
  { names: ["PR3", "PPh3", "PMe3", "PEt3", "PCy3", "PtBu3", "PMe2Ph", "PMePh2", "P(OMe)3", "P(OPh)3", "P(OEt)3", "AsPh3", "phosphine", "phosphite"], ...c(1, 0) },
  { names: ["NH3", "NMe3", "NEt3", "amine", "DMAP", "quinuclidine"], ...c(1, 0) },
  { names: ["py", "pyridine", "pyr", "lutidine", "picoline"], ...c(1, 0) },
  { names: ["MeCN", "NCMe", "CH3CN", "acetonitrile", "PhCN", "NCPh", "nitrile"], ...c(1, 0) },
  { names: ["THF", "Et2O", "OEt2", "DME (\u03BA1)", "H2O", "OH2", "aqua", "MeOH", "acetone", "DMF", "OPPh3", "ether"], ...c(1, 0) },
  { names: ["DMSO", "SMe2", "Me2S", "tht", "thioether"], ...c(1, 0) },
  { names: ["N2", "dinitrogen"], ...c(1, 0) },
  { names: ["H2", "dihydrogen"], ...c(1, 0), note: "\u03B7\xB2-H\u2082 (\u03C3 complex)" },
  { names: ["C2H4", "ethylene", "alkene", "olefin", "alkyne", "C2H2"], ...c(1, 0), note: "\u03B7\xB2" },
  { names: ["NHC", "IMes", "IPr", "SIMes", "SIPr", "ICy", "IMe", "IAd", "ItBu", "CAAC", "carbene (Fischer)"], ...c(1, 0) },
  // L2 (4 e)
  { names: ["bpy", "bipy", "2,2'-bipyridine", "dmbpy", "dtbbpy", "dtbpy", "4,4'-dtbbpy", "phen", "1,10-phenanthroline", "bpz", "diimine"], ...c(2, 0) },
  { names: ["tmeda", "en", "ethylenediamine", "dme", "diamine"], ...c(2, 0) },
  { names: ["dppe", "dppp", "dppb", "dppf", "dppm", "dmpe", "dcpe", "dcpp", "xantphos", "binap", "BINAP", "DPEphos", "diphosphine"], ...c(2, 0) },
  { names: ["cod", "COD", "1,5-cyclooctadiene", "nbd", "norbornadiene", "diene", "butadiene"], ...c(2, 0), note: "\u03B7\u2074 diene" },
  // L3 (6 e)
  { names: ["tpy", "terpy", "terpyridine", "tacn", "Me3tacn", "tmtacn", "triphos", "tpm", "Tpm"], ...c(3, 0) },
  {
    names: ["arene", "C6H6", "benzene", "C6Me6", "hexamethylbenzene", "p-cymene", "cymene", "mesitylene", "toluene"],
    ...c(3, 0),
    by: { 2: c(1, 0), 4: c(2, 0), 6: c(3, 0) },
    note: "\u03B7\u2076 unless written otherwise"
  },
  // X (1 e)
  { names: ["H", "hydride"], ...c(0, 1) },
  { names: ["F", "Cl", "Br", "I", "halide", "fluoride", "chloride", "bromide", "iodide"], ...c(0, 1), note: "terminal; a bridging halide is LX" },
  { names: ["Me", "Et", "nBu", "Bu", "iPr", "tBu", "Ph", "Ar", "aryl", "alkyl", "Bn", "CH2Ph", "benzyl", "Np", "CH2tBu", "CH2SiMe3", "CF3", "C6F5", "Mes", "vinyl", "alkynyl", "CCPh", "CCH", "methyl", "phenyl"], ...c(0, 1) },
  { names: ["OTf", "triflate", "OMe", "OEt", "OtBu", "OiPr", "OPh", "OAr", "OR", "OH", "hydroxide", "alkoxide", "aryloxide", "ONO2", "NO3", "OClO3", "ClO4"], ...c(0, 1) },
  { names: ["NR2", "NMe2", "NEt2", "NiPr2", "N(SiMe3)2", "HMDS", "NHPh", "amido", "NH2"], ...c(0, 1), note: "can also donate the N lone pair (LX)" },
  { names: ["SR", "SPh", "SMe", "thiolate", "SH"], ...c(0, 1) },
  { names: ["SiR3", "SiMe3", "SiPh3", "SiH3", "silyl", "SnMe3", "SnBu3", "stannyl", "Bpin", "Bcat", "boryl", "BR2"], ...c(0, 1) },
  { names: ["CN", "cyanide", "NCS", "SCN", "N3", "azide", "NCO"], ...c(0, 1) },
  { names: ["COMe", "C(O)Me", "COR", "C(O)R", "acyl", "CO2Me", "CHO", "formyl"], ...c(0, 1), note: "\u03B7\xB9-acyl" },
  { names: ["OCHO", "formate", "HCO2", "HCOO", "O2CH"], ...c(0, 1), by: { 1: c(0, 1), 2: c(1, 1) }, note: "\u03BA\xB9 unless written \u03BA\xB2" },
  { names: ["OAc", "acetate", "O2CMe", "OPiv", "pivalate", "OBz", "benzoate", "carboxylate", "O2CR", "TFA", "OCOCF3"], ...c(0, 1), by: { 1: c(0, 1), 2: c(1, 1) }, note: "\u03BA\xB9 unless written \u03BA\xB2" },
  { names: ["M-M", "M\u2013M", "metal-metal bond"], ...c(0, 1), note: "each metal\u2013metal bond adds one electron" },
  // LX (3 e)
  { names: ["allyl", "C3H5", "methallyl", "crotyl"], ...c(1, 1), by: { 1: c(0, 1), 3: c(1, 1) }, note: "\u03B7\xB3 unless written \u03B7\xB9" },
  { names: ["acac", "hfac", "tfac", "dpm", "tmhd", "acetylacetonate", "diketonate"], ...c(1, 1) },
  { names: ["ppy", "2-phenylpyridyl", "bzq", "benzo[h]quinolinyl", "piq", "dfppy", "F2ppy", "cyclometalated"], ...c(1, 1) },
  { names: ["pic", "picolinate", "quinolinolate", "8-quinolinolate", "oxinate", "amidinate", "guanidinate"], ...c(1, 1) },
  { names: ["NO", "nitrosyl", "NO (linear)"], ...c(1, 1), note: "linear NO counted as 3 e (bent NO is X)" },
  { names: ["\u03BC-Cl", "mu-Cl", "\u03BC-Br", "mu-Br", "\u03BC-I", "\u03BC-OR", "\u03BC-OMe", "bridging halide"], ...c(1, 1), note: "bridging: 1 e to one metal and 2 e to the other" },
  { names: ["Bp", "H2B(pz)2", "dihydrobis(pyrazolyl)borate"], ...c(1, 1) },
  // L2X (5 e)
  {
    names: ["Cp", "C5H5", "cyclopentadienyl", "Cp*", "C5Me5", "Cp'", "C5H4Me", "MeCp", "CpMe", "Ind", "indenyl", "Flu", "fluorenyl", "Cpttt", "Cp^tt"],
    ...c(2, 1),
    by: { 1: c(0, 1), 3: c(1, 1), 5: c(2, 1) },
    note: "\u03B7\u2075 unless written otherwise"
  },
  { names: ["Tp", "Tp*", "TpMe2", "HB(pz)3", "tris(pyrazolyl)borate", "Tm", "tris(mercaptoimidazolyl)borate"], ...c(2, 1), note: "\u03BA\xB3" },
  { names: ["PCP", "POCOP", "NCN", "PNP", "PNP-amido", "pincer (anionic)", "CNC (anionic)", "PCP pincer"], ...c(2, 1), note: "anionic pincer, \u03BA\xB3" },
  { names: ["pentadienyl"], ...c(2, 1), by: { 1: c(0, 1), 3: c(1, 1), 5: c(2, 1) } },
  // L3 neutral pincers are under tpy; L2X2 (6 e)
  { names: ["porphyrin", "por", "TPP", "OEP", "TMP", "phthalocyanine", "Pc", "salen", "salophen", "salan", "corrin"], ...c(2, 2), note: "dianionic macrocycle" },
  // X2
  { names: ["O", "oxo", "=O"], ...c(0, 2), note: "terminal oxo" },
  { names: ["S", "sulfido", "=S", "Se", "selenido"], ...c(0, 2) },
  { names: ["NR", "NAr", "NtBu", "NPh", "NMes", "imido", "=NR"], ...c(0, 2), note: "bent imido; linear imido is LX\u2082 (4 e)" },
  { names: ["CR2", "=CR2", "CHPh", "=CHPh", "CHtBu", "alkylidene", "carbene (Schrock)"], ...c(0, 2) },
  { names: ["O2", "peroxo", "\u03B72-O2"], ...c(0, 2), note: "\u03B7\xB2-peroxo" },
  { names: ["cat", "catecholate", "pinacolate", "ox", "oxalate", "C2O4", "CO3", "carbonate", "SO4", "sulfate"], ...c(0, 2), note: "\u03BA\xB2 dianion" },
  // X3
  { names: ["N", "nitrido", "\u2261N"], ...c(0, 3) },
  { names: ["CR", "\u2261CR", "CtBu", "\u2261CtBu", "alkylidyne", "carbyne"], ...c(0, 3) },
  // LX2
  { names: ["NAr (linear)", "linear imido"], ...c(1, 2) },
  // Z (0 e)
  { names: ["BR3", "BPh3", "B(C6F5)3", "BCF", "BF3", "AlMe3", "AlCl3", "AlR3", "GaCl3", "borane"], ...c(0, 0, 1), note: "Lewis acid acceptor" }
];
var INDEX = /* @__PURE__ */ new Map();
for (const l of LIGANDS) for (const n of l.names) if (!INDEX.has(n)) INDEX.set(n, l);
var LOWER = /* @__PURE__ */ new Map();
for (const l of LIGANDS) for (const n of l.names) if (!LOWER.has(n.toLowerCase())) LOWER.set(n.toLowerCase(), l);
function findLigand(name) {
  return INDEX.get(name) ?? LOWER.get(name.toLowerCase());
}
function transitionGroup(z) {
  if (z >= 21 && z <= 30) return z - 18;
  if (z >= 39 && z <= 48) return z - 36;
  if (z === 57 || z === 89) return 3;
  if (z >= 72 && z <= 80) return z - 68;
  return void 0;
}

// src/blocks/electrons.ts
var SUB = { "0": "\u2080", "1": "\u2081", "2": "\u2082", "3": "\u2083", "4": "\u2084", "5": "\u2085", "6": "\u2086", "7": "\u2087", "8": "\u2088", "9": "\u2089" };
var sub = (n) => n === 1 ? "" : String(n).replace(/\d/g, (d) => SUB[d]);
function mlxClass(L, X, Z, charge = 0) {
  const core = "M" + (L ? `L${sub(L)}` : "") + (X ? `X${sub(X)}` : "") + (Z ? `Z${sub(Z)}` : "");
  if (!charge) return core;
  const q = Math.abs(charge) === 1 ? "" : String(Math.abs(charge));
  return `[${core}]${q}${charge > 0 ? "+" : "\u2212"}`;
}
function neutralEquivalent(L, X, Z, charge) {
  let l = L, x = X, z = Z;
  if (charge > 0) {
    for (let k = 0; k < charge; k++) {
      if (x > 0) {
        x--;
        l++;
      } else if (l > 0) {
        l--;
        z++;
      }
    }
  } else if (charge < 0) {
    for (let k = 0; k < -charge; k++) {
      if (z > 0) {
        z--;
        l++;
      } else if (l > 0) {
        l--;
        x++;
      } else x++;
    }
  }
  return { L: l, X: x, Z: z };
}
function parseLigand(text) {
  let t = text.trim();
  let count = 1;
  const lead = /^(\d+)\s*[×x*]?\s+(.+)$/.exec(t) ?? /^(\d+)\s*[×x*]\s*(.+)$/.exec(t);
  const trail = /^(.+?)\s*(?:[×x*]\s*(\d+)|\)(\d+))$/.exec(t);
  if (lead) {
    count = parseInt(lead[1], 10);
    t = lead[2];
  } else if (trail) {
    count = parseInt(trail[2] ?? trail[3], 10);
    t = trail[1].replace(/^\(/, "");
  }
  let hapto;
  let by;
  const h = /^(η|eta|h|κ|kappa|k)\s*\^?(\d)\s*[-:]?\s*(.+)$/i.exec(t);
  if (h && findLigand(h[3])) {
    const isEta = /^(η|eta|h)$/i.test(h[1]);
    hapto = `${isEta ? "\u03B7" : "\u03BA"}${h[2]}`;
    by = parseInt(h[2], 10);
    t = h[3];
  }
  const def = findLigand(t);
  const lig = { text, name: t, count, hapto };
  if (!def) {
    lig.error = `unknown ligand "${t}": write its type instead, e.g. "${t} (L)", "${t} (X)" or "${t} (LX)"`;
    const typed = /^(.+?)\s*\(\s*(L\d?X?\d?Z?\d?|X\d?|Z\d?)\s*\)$/.exec(t);
    if (typed) {
      const ty = typed[2];
      const get = (letter) => {
        const m = new RegExp(`${letter}(\\d?)`).exec(ty);
        return m ? m[1] ? parseInt(m[1], 10) : 1 : 0;
      };
      lig.name = typed[1];
      lig.cls = { L: get("L"), X: get("X"), Z: get("Z") };
      lig.error = void 0;
    }
  } else {
    lig.cls = by !== void 0 && def.by?.[by] || { L: def.L, X: def.X, Z: def.Z };
    if (by !== void 0 && def.by && !def.by[by]) lig.error = `${hapto}-${t} is unusual; counted as ${classText(lig.cls)}`;
    lig.note = by !== void 0 ? void 0 : def.note;
  }
  if (lig.cls) {
    lig.neutral = count * (2 * lig.cls.L + lig.cls.X);
    lig.ionic = count * (2 * lig.cls.L + 2 * lig.cls.X);
  }
  return lig;
}
function classText(c2) {
  const sub2 = (n) => String(n).replace(/\d/g, (d) => "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089"[Number(d)]);
  const part = (letter, n) => n === 0 ? "" : n === 1 ? letter : `${letter}${sub2(n)}`;
  return part("L", c2.L) + part("X", c2.X) + part("Z", c2.Z) || "\u2014";
}
function splitList(text) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (let k = 0; k < text.length; k++) {
    const ch = text[k];
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    const inName = ch === "," && /\d$/.test(cur) && /^\d/.test(text.slice(k + 1));
    if ((ch === "," || ch === ";" || ch === "|") && depth === 0 && !inName) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map((s) => s.trim()).filter(Boolean);
}
function countElectrons(source) {
  const res = { charge: 0, ligands: [], L: 0, X: 0, Z: 0, messages: [] };
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && (kv.key === "metal" || kv.key === "m")) {
      res.metal = kv.value.replace(/[^A-Za-z]/g, "");
      continue;
    }
    if (kv && (kv.key === "charge" || kv.key === "q")) {
      const t = kv.value.replace(/\s/g, "").replace("\u2212", "-");
      const m = /^([+-]?)(\d*)([+-]?)$/.exec(t);
      if (m && (m[1] || m[3] || m[2])) {
        const sign = (m[1] || m[3]) === "-" ? -1 : 1;
        res.charge = sign * (m[2] ? parseInt(m[2], 10) : 1);
        if (t === "0") res.charge = 0;
      } else res.messages.push(`charge "${kv.value}" should be a number such as +1, 2- or 0`);
      continue;
    }
    if (kv && (kv.key === "ligands" || kv.key === "ligand" || kv.key === "l")) {
      for (const part of splitList(kv.value)) res.ligands.push(parseLigand(part));
      continue;
    }
    if (kv) {
      res.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    for (const part of splitList(text.replace(/^[-*•]\s*/, ""))) res.ligands.push(parseLigand(part));
  }
  if (!res.metal) {
    res.messages.push("Add `metal: Ir` (the element symbol).");
    return res;
  }
  const el = ELEMENTS[res.metal];
  if (!el) {
    res.messages.push(`"${res.metal}" is not an element symbol`);
    return res;
  }
  res.group = transitionGroup(el.z);
  if (res.group === void 0) {
    res.messages.push(`${res.metal} is not a d-block metal; this count is for transition-metal complexes`);
    return res;
  }
  for (const l of res.ligands) {
    if (!l.cls) continue;
    res.L += l.count * l.cls.L;
    res.X += l.count * l.cls.X;
    res.Z += l.count * l.cls.Z;
  }
  res.electrons = res.group + 2 * res.L + res.X - res.charge;
  res.oxidationState = res.X + res.charge;
  res.dCount = res.group - res.oxidationState;
  if (res.dCount < 0) res.messages.push(`oxidation state +${res.oxidationState} is above the group number; check the ligand types and charge`);
  res.mlx = mlxClass(res.L, res.X, res.Z, res.charge);
  const eq = neutralEquivalent(res.L, res.X, res.Z, res.charge);
  res.equivalent = mlxClass(eq.L, eq.X, eq.Z, 0);
  if (res.Z > 0) res.messages.push("Z ligands are left out of the oxidation state here; conventions differ.");
  return res;
}
function countSummary(r) {
  if (r.electrons === void 0 || r.oxidationState === void 0 || r.dCount === void 0) return "";
  const roman = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const os = r.oxidationState >= 0 && r.oxidationState < roman.length ? roman[r.oxidationState] : String(r.oxidationState);
  return `${r.electrons}-electron, ${r.metal}(${os}), d${r.dCount >= 0 ? r.dCount : "?"}`;
}

// src/blocks/potential.ts
var REFERENCES = [
  { id: "she", label: "SHE", vsShe: 0, aliases: ["she", "nhe"] },
  { id: "sce", label: "SCE", vsShe: 0.241, aliases: ["sce", "saturatedcalomel", "hg/hg2cl2", "hghg2cl2"] },
  { id: "agclsat", label: "Ag/AgCl (sat. KCl)", vsShe: 0.197, aliases: ["ag/agcl", "agagcl", "ag/agcl(sat.kcl)", "ag/agclsatkcl", "ag/agcl(satkcl)", "ag/agcl(saturatedkcl)", "ag/agclsat"] },
  { id: "agcl3", label: "Ag/AgCl (3 M KCl)", vsShe: 0.21, aliases: ["ag/agcl(3mkcl)", "ag/agcl3mkcl", "ag/agcl(3m)", "ag/agcl3m"] },
  { id: "agcl35", label: "Ag/AgCl (3.5 M KCl)", vsShe: 0.205, aliases: ["ag/agcl(3.5mkcl)", "ag/agcl3.5mkcl", "ag/agcl(3.5m)"] },
  { id: "agcl1", label: "Ag/AgCl (1 M KCl)", vsShe: 0.235, aliases: ["ag/agcl(1mkcl)", "ag/agcl1mkcl", "ag/agcl(1m)"] },
  { id: "hgo", label: "Hg/HgO (1 M KOH)", vsShe: 0.098, aliases: ["hg/hgo", "hghgo", "hg/hgo(1mkoh)", "mmo"] },
  { id: "mse", label: "Hg/Hg\u2082SO\u2084 (sat. K\u2082SO\u2084)", vsShe: 0.64, aliases: ["mse", "hg/hg2so4", "hghg2so4", "mercurysulfate"] }
];
var FC_VS_SCE_MECN = 0.38;
function normRef(text) {
  return text.toLowerCase().replace(/[\s.,·]/g, "").replace(/saturated/g, "sat").replace(/₂/g, "2").replace(/⁺/g, "+");
}
function readPotential(text) {
  const q = parseQuantity(text, ["potential"]);
  if (q && !q.rest) return q.value;
  return num(text);
}
function parsePotentials(source) {
  const res = {
    fcVsShe: FC_VS_SCE_MECN + 0.241,
    fcNote: "Fc\u207A/Fc taken as +0.38 V vs SCE (MeCN)",
    custom: [],
    rows: [],
    messages: []
  };
  const lines2 = blockLines(source);
  const pending = [];
  const customFc = [];
  const findRef = (name) => {
    const k = normRef(name);
    return [...REFERENCES, ...res.custom].find((r) => r.aliases.includes(k) || normRef(r.label) === k);
  };
  for (const { n, text } of lines2) {
    const kv = keyValue(text);
    if (kv && kv.key === "ph") {
      const v = num(kv.value);
      if (v === void 0) res.messages.push(`pH "${kv.value}" should be a number`);
      else res.pH = v;
    } else if (kv && (kv.key === "fc" || kv.key === "ferrocene")) {
      const m = /^(.+?)\s+vs\.?\s+(.+)$/i.exec(kv.value);
      const v = m ? readPotential(m[1]) : void 0;
      const ref = m ? findRef(m[2]) : void 0;
      if (v === void 0 || !m) res.messages.push(`fc: "${kv.value}" should read like 0.40 V vs SCE`);
      else if (!ref) {
        customFc.push({ name: m[2].trim(), fc: v });
      } else {
        res.fcVsShe = v + ref.vsShe;
        res.fcNote = `Fc\u207A/Fc taken as ${v >= 0 ? "+" : ""}${v} V vs ${ref.label}`;
      }
    } else if (kv && (kv.key === "ref" || kv.key === "reference")) {
      const parts = cells(kv.value);
      const fcCell = parts.slice(1).find((p) => /^fc\b/i.test(p));
      const v = fcCell ? readPotential(fcCell.replace(/^fc\s*[:=]?\s*/i, "")) : void 0;
      if (!parts[0] || v === void 0) res.messages.push(`ref: "${kv.value}" should read like Ag wire | fc 0.352 V (where Fc+/Fc appears vs this reference)`);
      else customFc.push({ name: parts[0], fc: v });
    } else pending.push({ n, text });
  }
  for (const c2 of customFc) {
    res.custom.push({ id: `custom-${normRef(c2.name)}`, label: c2.name, vsShe: res.fcVsShe - c2.fc, aliases: [normRef(c2.name)], note: `calibrated: Fc\u207A/Fc at ${c2.fc} V` });
  }
  const scales = () => {
    const list = [
      { label: "Fc\u207A/Fc", vsShe: res.fcVsShe, note: res.fcNote },
      ...REFERENCES.filter((r) => r.id !== "agcl35" && r.id !== "agcl1").map((r) => ({ label: r.label, vsShe: r.vsShe }))
    ];
    if (res.pH !== void 0) list.push({ label: `RHE (pH ${res.pH})`, vsShe: -0.05916 * res.pH });
    for (const c2 of res.custom) list.push({ label: c2.label, vsShe: c2.vsShe, note: c2.note });
    return list;
  };
  for (const { n, text } of pending) {
    const row = { line: n, input: text, on: [] };
    const m = /^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i.exec(text);
    if (!m) {
      row.error = `write "value V vs reference", e.g. -1.20 V vs SCE`;
      res.rows.push(row);
      continue;
    }
    const v = readPotential(m[1]);
    const refText = m[2].trim();
    let vsShe;
    if (/^(fc|fc\+?\/fc|fc\+\/0|fc\/fc\+|ferrocene|ferrocenium\/ferrocene)$/i.test(normRef(refText))) vsShe = res.fcVsShe;
    else if (/^rhe$/i.test(normRef(refText))) {
      if (res.pH === void 0) row.error = "add `pH:` to convert from RHE";
      else vsShe = -0.05916 * res.pH;
    } else vsShe = findRef(refText)?.vsShe;
    if (v === void 0) row.error = `"${m[1]}" is not a potential`;
    else if (vsShe === void 0 && !row.error) row.error = `unknown reference "${refText}" (SCE, SHE, Ag/AgCl, Ag/AgCl (3 M KCl), Hg/HgO, MSE, RHE, Fc, or one defined with ref:)`;
    if (!row.error && v !== void 0 && vsShe !== void 0) {
      row.value = v;
      row.from = refText;
      const she = v + vsShe;
      for (const s of scales()) row.on.push({ label: s.label, value: she - s.vsShe, note: s.note });
    }
    res.rows.push(row);
  }
  if (res.rows.length === 0) res.messages.push("Add a line such as `-1.20 V vs SCE`.");
  return res;
}

// src/blocks/qnmr.ts
function readSpecies(line, parts, isStandard) {
  const s = { line, name: parts[0], errors: [] };
  const numbers = [];
  for (const raw of parts.slice(1)) {
    const c2 = raw.trim();
    if (!c2) continue;
    const h = /^(\d+(?:\.\d+)?)\s*H$/.exec(c2);
    if (h) {
      s.nH = parseFloat(h[1]);
      continue;
    }
    const q = parseQuantity(c2, ["mass", "amount", "molarMass"]);
    if (q) {
      if (q.kind === "mass") s.givenMass = q.value;
      else if (q.kind === "amount") s.givenMol = q.value;
      else s.mw = q.value;
      continue;
    }
    const v = num(c2.replace(/^(I|integral)\s*[=:]\s*/i, ""));
    if (v !== void 0) {
      numbers.push(v);
      continue;
    }
    const f = /^[A-Z([]/.test(c2) ? tryParseFormula(c2) : void 0;
    if (f) {
      s.formula = hillFormula(f.counts);
      s.mw ?? (s.mw = molarMass(f.counts));
      continue;
    }
    s.errors.push(`could not read "${c2}"`);
  }
  if (numbers.length) s.integral = numbers[0];
  if (s.mw === void 0) {
    const f = tryParseFormula(s.name);
    if (f && !/\s/.test(s.name)) {
      s.formula = hillFormula(f.counts);
      s.mw = molarMass(f.counts);
    }
  }
  if (s.nH === void 0) s.errors.push("add the number of protons in the integrated signal, e.g. 3H");
  if (s.integral === void 0) s.errors.push("add the integral, e.g. 1.00");
  if (isStandard && s.givenMol === void 0) {
    if (s.givenMass !== void 0 && s.mw !== void 0) s.givenMol = s.givenMass / s.mw;
    else if (s.givenMass !== void 0) s.errors.push("the standard needs a formula or g/mol to turn its mass into mmol");
    else s.errors.push("add the amount of standard, e.g. 16.8 mg or 0.100 mmol");
  }
  return s;
}
function parseQnmr(source) {
  const res = { products: [], aliquotFactor: 1, messages: [] };
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["standard", "std", "internal_standard", "is"].includes(kv.key)) {
      res.standard = readSpecies(n, cells(kv.value), true);
      continue;
    }
    if (kv && ["scale", "theoretical", "expected", "substrate"].includes(kv.key) && !kv.value.includes("|")) {
      const q = parseQuantity(kv.value, ["amount"]);
      if (q) res.scaleMol = q.value;
      else res.messages.push(`scale "${kv.value}" should be an amount such as 0.50 mmol`);
      continue;
    }
    if (kv && kv.key === "aliquot") {
      const m = /^(.+?)\s+(?:of|from|\/)\s+(.+)$/.exec(kv.value);
      const a = m && parseQuantity(m[1], ["volume", "mass"]);
      const b = m && parseQuantity(m[2], ["volume", "mass"]);
      if (a && b && a.kind === b.kind && a.value > 0) res.aliquotFactor = b.value / a.value;
      else res.messages.push(`aliquot "${kv.value}" should read like 0.50 mL of 5.0 mL`);
      continue;
    }
    const parts = cells(text);
    res.products.push(readSpecies(n, parts, false));
  }
  const std = res.standard;
  if (!std) {
    res.messages.push("Add `standard: name | amount | formula | nH | integral`.");
    return res;
  }
  if (std.givenMol === void 0 || !std.nH || !std.integral) return res;
  const perH = std.givenMol / (std.integral / std.nH);
  for (const p of res.products) {
    if (p.nH === void 0 || p.integral === void 0 || p.nH === 0) continue;
    p.mol = p.integral / p.nH * perH * res.aliquotFactor;
    if (p.mw !== void 0) p.mass = p.mol * p.mw;
    if (res.scaleMol) p.yieldPct = 100 * p.mol / res.scaleMol;
  }
  return res;
}

// src/chem/liquids.ts
var LIQUIDS = [
  { names: ["water", "H2O"], formula: "H2O", density: 0.997 },
  { names: ["acetonitrile", "MeCN", "CH3CN"], formula: "C2H3N", density: 0.786 },
  { names: ["tetrahydrofuran", "THF"], formula: "C4H8O", density: 0.889 },
  { names: ["2-methyltetrahydrofuran", "2-MeTHF", "MeTHF"], formula: "C5H10O", density: 0.854 },
  { names: ["diethyl ether", "ether", "Et2O"], formula: "C4H10O", density: 0.713 },
  { names: ["methyl tert-butyl ether", "MTBE", "tBuOMe"], formula: "C5H12O", density: 0.74 },
  { names: ["dichloromethane", "DCM", "CH2Cl2", "methylene chloride"], formula: "CH2Cl2", density: 1.325 },
  { names: ["chloroform", "CHCl3"], formula: "CHCl3", density: 1.49 },
  { names: ["carbon tetrachloride", "CCl4"], formula: "CCl4", density: 1.594 },
  { names: ["1,2-dichloroethane", "DCE"], formula: "C2H4Cl2", density: 1.256 },
  { names: ["methanol", "MeOH"], formula: "CH4O", density: 0.792 },
  { names: ["ethanol", "EtOH"], formula: "C2H6O", density: 0.789 },
  { names: ["2-propanol", "isopropanol", "iPrOH", "IPA"], formula: "C3H8O", density: 0.785 },
  { names: ["1-butanol", "n-butanol", "nBuOH"], formula: "C4H10O", density: 0.81 },
  { names: ["tert-butanol", "tBuOH"], formula: "C4H10O", density: 0.775 },
  { names: ["ethylene glycol"], formula: "C2H6O2", density: 1.113 },
  { names: ["glycerol"], formula: "C3H8O3", density: 1.261 },
  { names: ["acetone"], formula: "C3H6O", density: 0.791 },
  { names: ["ethyl acetate", "EtOAc"], formula: "C4H8O2", density: 0.902 },
  { names: ["toluene", "PhMe"], formula: "C7H8", density: 0.867 },
  { names: ["benzene", "C6H6"], formula: "C6H6", density: 0.874 },
  { names: ["mesitylene", "1,3,5-trimethylbenzene"], formula: "C9H12", density: 0.864 },
  { names: ["chlorobenzene", "PhCl"], formula: "C6H5Cl", density: 1.106 },
  { names: ["1,2-dichlorobenzene", "o-dichlorobenzene", "o-DCB", "ODCB"], formula: "C6H4Cl2", density: 1.306 },
  { names: ["bromobenzene", "PhBr"], formula: "C6H5Br", density: 1.495 },
  { names: ["iodobenzene", "PhI"], formula: "C6H5I", density: 1.823 },
  { names: ["anisole", "PhOMe"], formula: "C7H8O", density: 0.995 },
  { names: ["4-bromoanisole"], formula: "C7H7BrO", density: 1.494 },
  { names: ["benzonitrile", "PhCN"], formula: "C7H5N", density: 1.01 },
  { names: ["nitrobenzene", "PhNO2"], formula: "C6H5NO2", density: 1.196 },
  { names: ["nitromethane", "MeNO2", "CH3NO2"], formula: "CH3NO2", density: 1.127 },
  { names: ["hexane", "n-hexane"], formula: "C6H14", density: 0.659 },
  { names: ["heptane", "n-heptane"], formula: "C7H16", density: 0.684 },
  { names: ["pentane", "n-pentane"], formula: "C5H12", density: 0.626 },
  { names: ["cyclohexane"], formula: "C6H12", density: 0.779 },
  { names: ["N,N-dimethylformamide", "DMF"], formula: "C3H7NO", density: 0.944 },
  { names: ["N,N-dimethylacetamide", "DMA", "DMAc"], formula: "C4H9NO", density: 0.937 },
  { names: ["N-methyl-2-pyrrolidone", "NMP"], formula: "C5H9NO", density: 1.028 },
  { names: ["dimethyl sulfoxide", "DMSO"], formula: "C2H6OS", density: 1.1 },
  { names: ["hexamethylphosphoramide", "HMPA"], formula: "C6H18N3OP", density: 1.03 },
  { names: ["DMPU"], formula: "C6H12N2O", density: 1.06 },
  { names: ["1,4-dioxane", "dioxane"], formula: "C4H8O2", density: 1.034 },
  { names: ["1,2-dimethoxyethane", "DME", "glyme"], formula: "C4H10O2", density: 0.867 },
  { names: ["propylene carbonate", "PC"], formula: "C4H6O3", density: 1.204 },
  { names: ["carbon disulfide", "CS2"], formula: "CS2", density: 1.266 },
  { names: ["triethylamine", "Et3N", "NEt3", "TEA"], formula: "C6H15N", density: 0.726 },
  { names: ["N,N-diisopropylethylamine", "DIPEA", "iPr2NEt", "H\xFCnig's base"], formula: "C8H19N", density: 0.742 },
  { names: ["pyridine", "py"], formula: "C5H5N", density: 0.978 },
  { names: ["2,6-lutidine"], formula: "C7H9N", density: 0.92 },
  { names: ["piperidine"], formula: "C5H11N", density: 0.862 },
  { names: ["DBU", "1,8-diazabicyclo[5.4.0]undec-7-ene"], formula: "C9H16N2", density: 1.018 },
  { names: ["TMEDA", "tetramethylethylenediamine"], formula: "C6H16N2", density: 0.775 },
  { names: ["aniline", "PhNH2"], formula: "C6H7N", density: 1.022 },
  { names: ["acetic acid", "AcOH"], formula: "C2H4O2", density: 1.049 },
  { names: ["formic acid", "HCOOH", "HCO2H"], formula: "CH2O2", density: 1.22 },
  { names: ["trifluoroacetic acid", "TFA"], formula: "C2HF3O2", density: 1.489 },
  { names: ["hexafluoroisopropanol", "HFIP"], formula: "C3H2F6O", density: 1.596 },
  { names: ["acetic anhydride", "Ac2O"], formula: "C4H6O3", density: 1.082 },
  { names: ["acetophenone"], formula: "C8H8O", density: 1.028 },
  { names: ["benzaldehyde", "PhCHO"], formula: "C7H6O", density: 1.044 },
  { names: ["cyclohexanone"], formula: "C6H10O", density: 0.947 },
  { names: ["1-phenylethanol"], formula: "C8H10O", density: 1.012 },
  { names: ["benzyl alcohol", "BnOH"], formula: "C7H8O", density: 1.045 },
  { names: ["styrene"], formula: "C8H8", density: 0.906 },
  { names: ["benzyl bromide", "BnBr"], formula: "C7H7Br", density: 1.438 },
  { names: ["allyl bromide"], formula: "C3H5Br", density: 1.398 },
  { names: ["iodomethane", "methyl iodide", "MeI"], formula: "CH3I", density: 2.28 },
  { names: ["dibromomethane", "CH2Br2"], formula: "CH2Br2", density: 2.477 },
  { names: ["chlorotrimethylsilane", "TMSCl", "Me3SiCl"], formula: "C3H9ClSi", density: 0.856 },
  { names: ["triethylsilane", "Et3SiH"], formula: "C6H16Si", density: 0.728 },
  { names: ["trimethyl borate", "B(OMe)3"], formula: "C3H9BO3", density: 0.932 },
  { names: ["triisopropyl borate", "B(OiPr)3"], formula: "C9H21BO3", density: 0.815 },
  { names: ["titanium isopropoxide", "Ti(OiPr)4"], formula: "C12H28O4Ti", density: 0.96 },
  { names: ["boron trifluoride etherate", "BF3\xB7OEt2", "BF3.OEt2"], formula: "C4H10BF3O", density: 1.15 }
];
var INDEX2 = /* @__PURE__ */ new Map();
for (const l of LIQUIDS) for (const n of l.names) INDEX2.set(n.toLowerCase(), l);
function findLiquid(name) {
  return INDEX2.get(name.trim().toLowerCase());
}

// src/blocks/solution.ts
function concText(m) {
  if (m >= 0.1) return `${sig(m)} M`;
  if (m >= 1e-4) return `${sig(m * 1e3)} mM`;
  return `${sig(m * 1e6)} \xB5M`;
}
function parseSolutions(source) {
  const rows = [];
  for (const { n, text } of blockLines(source)) {
    const row = { line: n, input: text };
    const parts = text.split(/\s*(?:\||→|->|\bto\b|\bof\b|\bin\b)\s*/).map((s) => s.trim()).filter(Boolean);
    const molarities = [];
    let volume;
    let mass;
    let mol;
    let density;
    let mw;
    const names = [];
    for (const p of parts.map((s) => s.replace(/^(make|prepare|dilute|dissolve|take|need)\s+/i, ""))) {
      const q = parseQuantity(p, ["molarity", "volume", "mass", "amount", "density", "molarMass"]);
      if (q) {
        if (q.kind === "molarity") molarities.push(q.value);
        else if (q.kind === "volume") volume = q.value;
        else if (q.kind === "mass") mass = q.value;
        else if (q.kind === "amount") mol = q.value;
        else if (q.kind === "density") density = q.value;
        else mw = q.value;
        if (q.rest) names.push(q.rest);
        continue;
      }
      names.push(p);
    }
    for (const nm of names) {
      if (mw !== void 0) break;
      const liquid = findLiquid(nm);
      const f = tryParseFormula(liquid?.formula ?? nm);
      if (f && !/\s/.test(liquid?.formula ?? nm)) {
        mw = molarMass(f.counts);
        row.name = nm;
        if (liquid && density === void 0 && mass === void 0 && mol === void 0 && molarities.length === 0) density = liquid.density;
      }
    }
    row.name ?? (row.name = names[0]);
    row.mw = mw;
    const mwNote = mw !== void 0 ? ` (${formatMolarMass(mw)} g/mol${row.name && tryParseFormula(row.name) ? `, ${hillFormula(tryParseFormula(row.name).counts)}` : ""})` : "";
    try {
      if (molarities.length >= 2 && volume !== void 0) {
        const [c1, c2] = molarities;
        if (c2 > c1) throw new Error("the target concentration is higher than the stock");
        const v1 = c2 * volume / c1;
        row.answer = `Take ${formatVolume(v1)} of the ${concText(c1)} stock and make up to ${formatVolume(volume)}`;
        row.working = `V\u2081 = C\u2082V\u2082/C\u2081 = ${concText(c2)} \xD7 ${formatVolume(volume)} / ${concText(c1)}; dilution \xD7${sig(c1 / c2)}`;
      } else if (molarities.length === 1 && volume !== void 0 && mass === void 0 && mol === void 0) {
        const c2 = molarities[0];
        const molNeeded = c2 * volume;
        if (mw === void 0) {
          row.answer = `${formatAmount(molNeeded)} in ${formatVolume(volume)}`;
          row.working = "add a formula or g/mol for the mass to weigh";
        } else {
          row.answer = `Weigh ${formatMass(molNeeded * mw)}${row.name ? ` of ${row.name}` : ""} and make up to ${formatVolume(volume)}`;
          row.working = `${concText(c2)} \xD7 ${formatVolume(volume)} = ${formatAmount(molNeeded)}${mwNote}`;
        }
      } else if (molarities.length === 1 && mol !== void 0) {
        const v = mol / molarities[0];
        row.answer = `Take ${formatVolume(v)} of the ${concText(molarities[0])} solution`;
        row.working = `V = n/C = ${formatAmount(mol)} / ${concText(molarities[0])}`;
      } else if (volume !== void 0 && (mass !== void 0 || mol !== void 0) && molarities.length === 0 && density === void 0) {
        const amount = mol ?? (mw !== void 0 ? mass / mw : void 0);
        if (amount === void 0) throw new Error("add a formula or g/mol to get the concentration");
        row.answer = `${concText(amount / volume)}${row.name ? ` ${row.name}` : ""}`;
        row.working = `${mol !== void 0 ? formatAmount(mol) : `${formatMass(mass)} = ${formatAmount(amount)}${mwNote}`} in ${formatVolume(volume)}${mass !== void 0 ? `; ${sig(mass * 1e3 / (volume * 1e3))} mg/mL` : ""}`;
      } else if (volume !== void 0 && density !== void 0) {
        if (mw === void 0) throw new Error("add a formula or g/mol");
        const g = volume * 1e3 * density;
        row.answer = `${formatVolume(volume)}${row.name ? ` of ${row.name}` : ""} = ${formatAmount(g / mw)} (${formatMass(g)})`;
        row.working = `${formatVolume(volume)} \xD7 ${density} g/mL${mwNote}`;
      } else if (mol !== void 0 && mw !== void 0 && volume === void 0) {
        row.answer = `${formatAmount(mol)} = ${formatMass(mol * mw)}${density ? ` = ${formatVolume(mol * mw / density / 1e3)}` : ""}`;
        row.working = `m = n \xD7 M${mwNote}`;
      } else if (mass !== void 0 && mw !== void 0 && volume === void 0) {
        row.answer = `${formatMass(mass)} = ${formatAmount(mass / mw)}${density ? ` = ${formatVolume(mass / density / 1e3)}` : ""}`;
        row.working = `n = m / M${mwNote}`;
      } else {
        throw new Error("give e.g. `10 mL | 0.10 M | TBAPF6`, `1.0 M \u2192 10 mM | 10 mL` or `12.3 mg | 5 mL | C10H8N2`");
      }
    } catch (e) {
      row.error = e.message;
    }
    rows.push(row);
  }
  return rows;
}

// src/blocks/thermo.ts
var KJ_PER_KCAL = 4.184;
function namedCells(parts) {
  const m = /* @__PURE__ */ new Map();
  for (const p of parts) {
    const kv = /^([A-Za-z°′'₂²]+(?:\(\w+\))?)\s*[:=]?\s*(.+)$/u.exec(p.trim());
    if (kv) m.set(kv[1].toLowerCase().replace(/[°′']/g, "o").replace(/²|₂/g, "2"), kv[2].trim());
    else m.set("_", p.trim());
  }
  return m;
}
function potential(text) {
  if (text === void 0) return void 0;
  const q = parseQuantity(text.replace(/\s*vs\.?.*$/i, ""), ["potential"]);
  if (q) return q.value;
  return num(text.replace(/\s*vs\.?.*$/i, ""));
}
function energy(text) {
  if (text === void 0) return void 0;
  const m = /^\s*([+−-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s*(kcal(?:\/mol| mol-1)?|kJ(?:\/mol| mol-1)?)?\s*$/i.exec(text.replace("\u2212", "-"));
  if (!m) return void 0;
  const v = parseFloat(m[1]);
  return m[2] && /^kj/i.test(m[2]) ? v / KJ_PER_KCAL : v;
}
var kcal = (v) => `${signed(v, 1)} kcal/mol`;
var kj = (v) => `${signed(v * KJ_PER_KCAL, 1)} kJ/mol`;
var volt = (v) => `${signed(v, 3)} V`;
function parseThermo(source) {
  const res = { temperature: 298.15, rows: [], messages: [] };
  const lines2 = blockLines(source);
  for (const { text } of lines2) {
    const kv = keyValue(text);
    if (kv && (kv.key === "t" || kv.key === "temperature")) {
      const m = /^(-?\d+\.?\d*)\s*(K|°C|C)?$/.exec(kv.value);
      if (m) res.temperature = m[2] && m[2] !== "K" ? parseFloat(m[1]) + 273.15 : parseFloat(m[1]);
      else res.messages.push(`T: "${kv.value}" should be like 298.15 K or 25 \xB0C`);
    }
  }
  const T = res.temperature;
  const RTln10 = GAS_CONSTANT * T * Math.LN10 / 1e3 / KJ_PER_KCAL;
  const F = FARADAY / 1e3 / KJ_PER_KCAL;
  const nernst = GAS_CONSTANT * T * Math.LN10 / FARADAY;
  for (const { n, text } of lines2) {
    const kv = keyValue(text);
    if (!kv || kv.key === "t" || kv.key === "temperature") continue;
    const parts = cells(kv.value);
    const c2 = namedCells(parts.slice(1));
    const first = parts[0];
    const row = { line: n, label: kv.key, result: "", details: [] };
    const nE = num(c2.get("n")) ?? 1;
    try {
      switch (kv.key) {
        case "e":
        case "potential": {
          const E = potential(first);
          if (E === void 0) throw new Error("give a potential, e.g. -1.20 V");
          const dG = -nE * F * E;
          row.label = `E = ${volt(E)}, n = ${nE}`;
          row.result = `\u0394G = ${kcal(dG)}`;
          row.details.push(kj(dG), "\u0394G = \u2212nFE");
          break;
        }
        case "dg":
        case "\u03B4g":
        case "deltag":
        case "g": {
          const dG = energy(first);
          if (dG === void 0) throw new Error("give an energy, e.g. 12.0 kcal/mol or 50 kJ/mol");
          const E = -dG / (nE * F);
          const logK = -dG / RTln10;
          row.label = `\u0394G = ${kcal(dG)}`;
          row.result = `E = ${volt(E)} (n = ${nE})`;
          row.details.push(`K = ${fmtK(logK)}`, kj(dG), "E = \u2212\u0394G/nF; K = 10^(\u2212\u0394G/2.303RT)");
          break;
        }
        case "k":
        case "keq": {
          const K = num(first);
          if (K === void 0 || K <= 0) throw new Error("give K as a positive number, e.g. 1e-5");
          const dG = -RTln10 * Math.log10(K);
          row.label = `K = ${first}`;
          row.result = `\u0394G = ${kcal(dG)}`;
          row.details.push(kj(dG), "\u0394G = \u22122.303RT log K");
          break;
        }
        case "pka":
        case "pk": {
          const p = num(first);
          if (p === void 0) throw new Error("give a pKa, e.g. 12.65");
          const dG = RTln10 * p;
          row.label = `pKa = ${p}`;
          row.result = `\u0394G = ${kcal(dG)}`;
          row.details.push(kj(dG), `\u0394G = 2.303RT\xB7pKa (${RTln10.toFixed(3)} kcal/mol per unit)`);
          break;
        }
        case "hydricity": {
          const all = namedCells(parts);
          const pKa = num(all.get("pka"));
          const E = potential(all.get("e") ?? all.get("eo") ?? all.get("e1/2"));
          if (pKa === void 0 || E === void 0) throw new Error("give `pKa 23.3 | E -1.40 V` (pKa of M\u2013H, E\xB0 of the M+/M\u2212 couple vs Fc+/Fc)");
          const water = /water|h2o|aq/i.test(all.get("solvent") ?? "");
          const constant = energy(all.get("constant")) ?? (water ? 34.2 : 79.6);
          const dG = RTln10 * pKa + 2 * F * E + constant;
          row.label = `pKa(M\u2013H) = ${pKa}, E\xB0(M\u207A/M\u207B) = ${volt(E)}`;
          row.result = `\u0394G\xB0H\u207B = ${kcal(dG)}`;
          row.details.push(`\u0394G\xB0H\u207B = ${RTln10.toFixed(3)}\xB7pKa + ${(2 * F).toFixed(1)}\xB7E\xB0 + ${constant} (${water ? "water, E vs NHE" : "MeCN, E vs Fc\u207A/Fc"})`);
          break;
        }
        case "h2":
        case "h2_evolution":
        case "protonation":
        case "hydrogenation": {
          const all = namedCells(parts);
          const hyd = energy(all.get("hydricity") ?? all.get("_"));
          const pKa = num(all.get("pka"));
          if (hyd === void 0 || pKa === void 0) throw new Error("give `hydricity 62.0 | pKa 12.65` (\u0394G\xB0H\u2212 of M\u2013H in kcal/mol, pKa of the acid)");
          if (kv.key === "hydrogenation") {
            const sub2 = energy(all.get("substrate")) ?? 88;
            const dG = hyd + RTln10 * pKa - sub2;
            row.label = `\u0394G\xB0H\u207B = ${kcal(hyd)}, pKa(HA) = ${pKa}`;
            row.result = `\u0394G(hydrogenation) = ${kcal(dG)}`;
            row.details.push(`\u0394G = \u0394G\xB0H\u207B(M\u2013H) + ${RTln10.toFixed(3)}\xB7pKa(HA) \u2212 ${sub2} (substrate H\u207A + H\u207B affinity; 88 for acetone in MeCN)`, dG < 0 ? "favorable" : "unfavorable");
          } else {
            const dG = hyd + RTln10 * pKa - 76;
            row.label = `\u0394G\xB0H\u207B = ${kcal(hyd)}, pKa(HA) = ${pKa}`;
            row.result = `\u0394G(H\u2082) = ${kcal(dG)}`;
            row.details.push(`\u0394G(H\u2082) = \u0394G\xB0H\u207B(M\u2013H) + ${RTln10.toFixed(3)}\xB7pKa(HA) \u2212 76.0 (MeCN)`, dG < 0 ? "H\u2082 evolution is favorable" : "H\u2082 evolution is uphill");
          }
          break;
        }
        case "acid":
        case "pcet": {
          const all = namedCells(parts);
          const pKa = num(all.get("pka") ?? (kv.key === "acid" ? all.get("_") : void 0));
          if (pKa === void 0) throw new Error("give the pKa of the acid, e.g. `pKa 12.65`");
          const E0 = potential(all.get("eo") ?? all.get("e")) ?? (kv.key === "acid" ? -0.028 : void 0);
          if (E0 === void 0) throw new Error("give E\xB0 of the couple, e.g. `E\xB0 0.10 V`");
          const Ep = E0 - nernst * pKa;
          row.label = kv.key === "acid" && !all.get("eo") && !all.get("e") ? `HA/H\u2082, pKa(HA) = ${pKa}` : `E\xB0 = ${volt(E0)}, pKa(HA) = ${pKa}`;
          row.result = `E\xB0\u2032 = ${volt(Ep)}`;
          row.details.push(`E\xB0\u2032 = E\xB0 \u2212 ${nernst.toFixed(4)}\xB7pKa${kv.key === "acid" && !all.get("eo") && !all.get("e") ? " with E\xB0(H\u207A/H\u2082) = \u22120.028 V vs Fc\u207A/Fc in MeCN" : ""}`);
          const at = potential(all.get("at") ?? all.get("ecat") ?? all.get("eapp"));
          if (at !== void 0) row.details.push(`overpotential at ${volt(at)}: ${(Math.abs(Ep - at) * 1e3).toFixed(0)} mV`);
          row.details.push("homoconjugation of the acid shifts this (see the acid's K_homo)");
          break;
        }
        case "ph": {
          const all = namedCells(parts);
          const pH = num(first);
          if (pH === void 0) throw new Error("give a pH");
          const E0 = potential(all.get("eo") ?? all.get("e")) ?? 0;
          const ratio = num(all.get("ratio")) ?? 1;
          const E = E0 - nernst * ratio * pH;
          row.label = `pH ${pH}, E\xB0 = ${volt(E0)}, H\u207A/e\u207B = ${ratio}`;
          row.result = `E = ${volt(E)}`;
          row.details.push(`E = E\xB0 \u2212 ${nernst.toFixed(4)}\xB7(m/n)\xB7pH`);
          break;
        }
        default:
          throw new Error(`unknown line type "${kv.key}" (E, dG, K, pKa, hydricity, H2, hydrogenation, acid, pcet, pH)`);
      }
    } catch (e) {
      row.error = e.message;
    }
    res.rows.push(row);
  }
  if (res.rows.length === 0) res.messages.push("Add a line such as `E: -1.20 V | n 2` or `hydricity: pKa 23.3 | E -1.40 V`.");
  return res;
}
function fmtK(logK) {
  if (Math.abs(logK) < 3) return (10 ** logK).toPrecision(3);
  const exp = Math.floor(logK);
  const mant = 10 ** (logK - exp);
  return `${mant.toFixed(2)} \xD7 10^${exp}`;
}

// src/blocks/turnover.ts
function readCatalyst(value, messages) {
  const parts = cells(value);
  let mol, mass, mw, frac, of;
  for (const p of parts) {
    const q = parseQuantity(p.replace(/^of\s+/i, ""), ["amount", "mass", "molarMass", "equiv"]);
    if (q) {
      if (q.kind === "amount") {
        if (/^of\s/i.test(p) || frac !== void 0) of = q.value;
        else mol = q.value;
      } else if (q.kind === "mass") mass = q.value;
      else if (q.kind === "molarMass") mw = q.value;
      else frac = q.value;
      continue;
    }
    const f = tryParseFormula(p);
    if (f) mw = molarMass(f.counts);
  }
  if (frac !== void 0 && (of ?? mol) !== void 0) return frac * (of ?? mol);
  if (mol !== void 0) return mol;
  if (mass !== void 0 && mw !== void 0) return mass / mw;
  messages.push(`catalyst "${value}" should be an amount (2.0 \xB5mol), a mass and formula, or mol% | of 0.20 mmol`);
  return void 0;
}
function parseTurnover(source) {
  const res = { rows: [], messages: [] };
  for (const { n, text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["catalyst", "cat", "precatalyst"].includes(kv.key)) {
      res.catalystMol = readCatalyst(kv.value, res.messages);
      continue;
    }
    if (kv && ["time", "t", "duration"].includes(kv.key)) {
      const q = parseQuantity(kv.value, ["time"]);
      if (q) res.time = q.value;
      else res.messages.push(`time "${kv.value}" should be in s, min or h`);
      continue;
    }
    const parts = cells(text);
    const row = { line: n, name: parts[0] };
    for (const p of parts.slice(1)) {
      const q = parseQuantity(p, ["amount"]);
      if (q) row.mol = q.value;
    }
    if (row.mol === void 0) row.error = "add the amount formed, e.g. 150 \xB5mol";
    res.rows.push(row);
  }
  if (res.catalystMol === void 0 && !res.messages.length) res.messages.push("Add `catalyst: 2.0 \xB5mol`.");
  for (const r of res.rows) {
    if (r.mol === void 0 || !res.catalystMol) continue;
    r.ton = r.mol / res.catalystMol;
    if (res.time) r.tof = r.ton / (res.time / 3600);
  }
  return res;
}

// src/ui/render-calc.ts
function renderQnmr(source, el) {
  const root = blockRoot(el, "qnmr");
  const r = parseQnmr(source);
  const std = r.standard;
  if (std) {
    const facts = [`Standard: ${std.name}`];
    if (std.givenMol !== void 0) facts.push(formatAmount(std.givenMol));
    if (std.nH !== void 0 && std.integral !== void 0) facts.push(`${std.nH}H, integral ${std.integral}`);
    if (r.aliquotFactor !== 1) facts.push(`aliquot \xD7${sig(r.aliquotFactor)}`);
    if (r.scaleMol !== void 0) facts.push(`100% = ${formatAmount(r.scaleMol)}`);
    root.createDiv({ cls: "chem-nb-foot" }).createSpan({ text: facts.join(" \xB7 ") });
  }
  if (r.products.length) {
    simpleTable(
      root,
      [["Compound", false], ["nH", true], ["Integral", true], ["Amount", true], ["Mass", true], ["NMR yield", true]],
      r.products.map((p) => [
        (td) => {
          td.setText(p.name);
          for (const e of p.errors) td.createDiv({ cls: "chem-nb-row-error", text: e });
        },
        p.nH !== void 0 ? `${p.nH}H` : "",
        p.integral !== void 0 ? String(p.integral) : "",
        p.mol !== void 0 ? formatAmount(p.mol) : "",
        p.mass !== void 0 ? formatMass(p.mass) : "",
        (td) => {
          if (p.yieldPct !== void 0) td.createSpan({ cls: "chem-nb-strong", text: `${p.yieldPct.toFixed(0)}%` });
        }
      ])
    );
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "n = n(std) \xD7 (I/N) \xF7 (I_std/N_std). Use a relaxation delay of at least 5\xD7T\u2081 for quantitative integrals." });
  }
  errorBox(root, [...std?.errors ?? [], ...r.messages]);
}
function renderElectrons(source, el) {
  const root = blockRoot(el, "electrons");
  const r = countElectrons(source);
  if (r.ligands.length) {
    simpleTable(
      root,
      [["Ligand", false], ["Count", true], ["Type", false], ["Neutral e\u207B", true], ["Ionic e\u207B", true]],
      r.ligands.map((l) => [
        (td) => {
          td.setText(l.hapto ? `${l.hapto}-${l.name}` : l.name);
          if (l.note) td.createDiv({ cls: "chem-nb-sub", text: l.note });
          if (l.error) td.createDiv({ cls: "chem-nb-row-error", text: l.error });
        },
        String(l.count),
        l.cls ? classText(l.cls) : "?",
        l.neutral !== void 0 ? String(l.neutral) : "",
        l.ionic !== void 0 ? String(l.ionic) : ""
      ])
    );
  }
  if (r.electrons !== void 0) {
    const summary = countSummary(r);
    const head = root.createDiv({ cls: "chem-nb-si" });
    head.createSpan({ cls: "chem-nb-strong", text: summary });
    copyButton(head, "Copy", () => summary);
    const verdict = r.electrons === 18 ? "saturated (18-electron rule)" : r.electrons === 16 ? "16 e\u207B (common for square-planar d\u2078)" : r.electrons < 18 ? `${18 - r.electrons} e\u207B short of 18` : `${r.electrons - 18} e\u207B over 18`;
    kvGrid(root, [
      ["Metal", `${r.metal}, group ${r.group}: ${r.group} e\u207B (neutral atom)`],
      ["Ligands", `L ${r.L} \xB7 X ${r.X}${r.Z ? ` \xB7 Z ${r.Z}` : ""} \u2192 ${2 * r.L + r.X} e\u207B`],
      ["Charge", `${r.charge > 0 ? "+" : ""}${r.charge} (${r.charge > 0 ? "\u2212" : "+"}${Math.abs(r.charge)} e\u207B)`],
      ["Count", `${r.electrons} e\u207B, ${verdict}`],
      ["Oxidation state", `${r.oxidationState >= 0 ? "+" : ""}${r.oxidationState} (X + charge)`],
      ["d count", `d${r.dCount}`],
      ["MLX class", `${r.mlx}  \u2261  ${r.equivalent}`]
    ]);
  }
  errorBox(root, r.messages);
}
function renderThermo(source, el) {
  const root = blockRoot(el, "thermo");
  const r = parseThermo(source);
  if (r.rows.length) {
    simpleTable(
      root,
      [["Input", false], ["Result", false], ["", false]],
      r.rows.map((row) => [
        row.label,
        (td) => {
          if (row.error) td.createDiv({ cls: "chem-nb-row-error", text: row.error });
          else td.createSpan({ cls: "chem-nb-strong", text: row.result });
        },
        (td) => {
          td.addClass("chem-nb-notes");
          for (const d of row.details) td.createDiv({ text: d });
        }
      ])
    );
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `T = ${r.temperature.toFixed(2)} K. Hydricity constants for MeCN from Wiedner et al., Chem. Rev. 2016, 116, 8655; E\xB0(H\u207A/H\u2082) = \u22120.028 V vs Fc\u207A/Fc in MeCN.` });
  }
  errorBox(root, r.messages);
}
function renderPotential(source, el) {
  const root = blockRoot(el, "potential");
  const r = parsePotentials(source);
  for (const row of r.rows) {
    if (row.error) {
      errorBox(root, [`${row.input}: ${row.error}`]);
      continue;
    }
    root.createDiv({ cls: "chem-nb-formula-head", text: row.input });
    simpleTable(
      root,
      [["vs", false], ["E (V)", true], ["", false]],
      row.on.map((o) => [o.label, fmtNum(o.value, 3), (td) => {
        td.addClass("chem-nb-notes");
        td.setText(o.note ?? "");
      }]),
      "chem-nb-compact"
    );
  }
  if (r.rows.some((x) => !x.error)) {
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Aqueous references at 25 \xB0C: SCE +0.241, Ag/AgCl (sat. KCl) +0.197, Ag/AgCl (3 M KCl) +0.210, Hg/HgO (1 M KOH) +0.098 V vs SHE. ${r.fcNote}; conversions across solvents carry junction potentials, so report potentials against Fc\u207A/Fc measured in the same cell.` });
  }
  errorBox(root, r.messages);
}
function renderSolution(source, el) {
  const root = blockRoot(el, "solution");
  const rows = parseSolutions(source);
  if (rows.length === 0) {
    errorBox(root, ["Add a line such as `10 mL | 0.10 M | TBAPF6`, `1.0 M \u2192 10 mM | 10 mL` or `12.3 mg | 5 mL | C10H8N2`."]);
    return;
  }
  simpleTable(
    root,
    [["", false], ["Do this", false]],
    rows.map((r) => [
      (td) => {
        td.addClass("chem-nb-notes");
        td.setText(r.input);
      },
      (td) => {
        if (r.error) td.createDiv({ cls: "chem-nb-row-error", text: r.error });
        else {
          td.createDiv({ cls: "chem-nb-strong", text: r.answer ?? "" });
          if (r.working) td.createDiv({ cls: "chem-nb-sub", text: r.working });
        }
      }
    ])
  );
}
function renderTurnover(source, el) {
  const root = blockRoot(el, "turnover");
  const r = parseTurnover(source);
  const facts = [];
  if (r.catalystMol !== void 0) facts.push(`Catalyst ${formatAmount(r.catalystMol)}`);
  if (r.time !== void 0) facts.push(`time ${sig(r.time / 3600)} h`);
  if (facts.length) root.createDiv({ cls: "chem-nb-foot" }).createSpan({ text: facts.join(" \xB7 ") });
  if (r.rows.length) {
    simpleTable(
      root,
      [["Product", false], ["Amount", true], ["TON", true], ["TOF (h\u207B\xB9)", true]],
      r.rows.map((row) => [
        (td) => {
          td.setText(row.name);
          if (row.error) td.createDiv({ cls: "chem-nb-row-error", text: row.error });
        },
        row.mol !== void 0 ? formatAmount(row.mol) : "",
        (td) => {
          if (row.ton !== void 0) td.createSpan({ cls: "chem-nb-strong", text: sig(row.ton) });
        },
        row.tof !== void 0 ? sig(row.tof) : ""
      ])
    );
  }
  errorBox(root, r.messages);
}

// src/ui/render-hazards.ts
var import_obsidian8 = require("obsidian");
function pictogram(parent, code) {
  const b = parent.createSpan({ cls: "chem-nb-ghs", attr: { title: `${code}: ${PICTOGRAMS[code] ?? ""}` } });
  b.createSpan({ cls: "chem-nb-ghs-diamond" }).createSpan({ cls: "chem-nb-ghs-num", text: code.replace("GHS0", "") });
  b.createSpan({ cls: "chem-nb-ghs-name", text: PICTOGRAMS[code] ?? code });
  return b;
}
function noteHazards(app, link, sourcePath) {
  const file = app.metadataCache.getFirstLinkpathDest(link, sourcePath);
  if (!file) return [];
  const fm = app.metadataCache.getFileCache(file)?.frontmatter;
  if (!fm) return [];
  return [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)];
}
function renderHazards(app, source, el, sourcePath) {
  const root = blockRoot(el, "hazards");
  const parsed = parseHazardRows(source);
  for (const r of parsed.rows) if (r.link && r.codes.length === 0) r.codes = noteHazards(app, r.link, sourcePath);
  if (parsed.rows.length === 0) {
    const own = app.vault.getAbstractFileByPath(sourcePath);
    if (own instanceof import_obsidian8.TFile) {
      const fm = app.metadataCache.getFileCache(own)?.frontmatter;
      const codes = fm ? [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)] : [];
      if (codes.length) parsed.rows.push({ line: 0, name: String(fm?.name ?? own.basename), codes });
    }
  }
  const t = buildHazards(parsed.rows, parsed.ppe, parsed.messages);
  if (t.rows.length === 0) {
    hint(root, "Hazards: add one line per chemical, `THF | H225, H302, H319` or `[[Compound note]]`; in a compound note, fill its `hazards` property.");
    errorBox(root, t.messages);
    return;
  }
  const head = root.createDiv({ cls: "chem-nb-ghs-row" });
  for (const p of t.total.pictograms) pictogram(head, p);
  if (t.total.signal) head.createSpan({ cls: `chem-nb-signal chem-nb-signal-${t.total.signal.toLowerCase()}`, text: t.total.signal });
  simpleTable(
    root,
    [["Chemical", false], ["Pictograms", false], ["Statements", false]],
    t.rows.map((r) => [
      r.name,
      (td) => {
        td.setText(r.summary.pictograms.join(" "));
      },
      (td) => {
        td.addClass("chem-nb-notes");
        td.setText(r.summary.codes.join(", "));
      }
    ])
  );
  if (t.statements.length) {
    const list = root.createDiv({ cls: "chem-nb-statements" });
    for (const s of t.statements) {
      const d = list.createDiv();
      d.createSpan({ cls: "chem-nb-strong", text: `${s.code} ` });
      d.appendText(s.text);
    }
  }
  if (t.ppe) root.createDiv({ cls: "chem-nb-sub", text: `PPE / precautions: ${t.ppe}` });
  const text = [
    `Hazards (${t.total.signal ?? "no signal word"}): ${t.total.pictograms.map((p) => `${p} ${PICTOGRAMS[p]}`).join(", ")}`,
    ...t.statements.map((s) => `${s.code} ${H_STATEMENTS[s.code] ?? s.text}`)
  ].join("\n");
  const foot = root.createDiv({ cls: "chem-nb-foot" });
  foot.createSpan({ cls: "chem-nb-muted", text: "Derived from the H statements; the supplier's SDS is the authority." });
  copyButton(foot, "Copy", () => text);
  errorBox(root, t.messages);
}

// src/ui/render-chemref.ts
var TABLES = {
  elements: "periodic table (click an element)",
  element: "one element, e.g. `element: Ir`",
  "nmr-solvents": "residual solvent and water signals",
  impurities: "common impurities in CDCl3, CD3CN and C6D6",
  "nmr-references": "reference compounds for other nuclei",
  electrodes: "reference electrode potentials",
  liquids: "densities of common liquids",
  ligands: "ligand classes for electron counting",
  abbreviations: "formula abbreviations the blocks understand",
  ghs: "GHS pictograms and H statements",
  constants: "physical constants used in the calculations"
};
function filterRows(rows, query, text) {
  if (!query) return rows;
  const q = query.toLowerCase();
  return rows.filter((r) => text(r).toLowerCase().includes(q));
}
function elementCard(parent, sym, e) {
  parent.empty();
  const head = parent.createDiv({ cls: "chem-nb-formula-head" });
  head.createSpan({ cls: "chem-nb-strong", text: `${sym} \xB7 ${e.name}` });
  head.createSpan({ cls: "chem-nb-muted", text: `  Z = ${e.z}` });
  const rows = [
    ["Atomic weight", `${e.avg} g/mol`],
    ["Most abundant isotope", `${e.iso}${sym}, ${e.mono.toFixed(6)} u`],
    ["Group, period, block", `${e.group || "\u2014"}, ${e.period}, ${e.block}`],
    ["Electron configuration", e.config.replace(/(\d)([spdf])(\d+)/g, "$1$2$3")]
  ];
  if (e.en !== void 0) rows.push(["Electronegativity (Pauling)", String(e.en)]);
  if (e.ox) rows.push(["Oxidation states", e.ox.replace(/\*/g, "") + (e.ox.includes("*") ? `  (common: ${e.ox.split(",").filter((s) => s.includes("*")).map((s) => s.replace("*", "").trim()).join(", ")})` : "")]);
  const natural = e.isotopes.filter(([, a]) => a > 0);
  if (natural.length) rows.push(["Natural isotopes", natural.map(([m, a]) => `${Math.round(m)}${sym} ${(a * 100).toFixed(a < 1e-3 ? 4 : 2)}%`).join(", ")]);
  kvGrid(parent, rows);
}
function periodicTable(root, select) {
  const grid = root.createDiv({ cls: "chem-nb-ptable" });
  const card = root.createDiv({ cls: "chem-nb-pcard" });
  const place = (e) => {
    if (e.z === 71 || e.z === 103) return [e.period, 3];
    if (e.block === "f") return [e.period === 6 ? 9 : 10, e.z - (e.period === 6 ? 57 : 89) + 4];
    return [e.period, e.group];
  };
  for (const [sym, e] of Object.entries(ELEMENTS)) {
    if (sym === "D" || sym === "T" || e.z > 103) continue;
    const [row, col] = place(e);
    const cell = grid.createDiv({ cls: `chem-nb-pel chem-nb-pel-${e.block}`, attr: { title: `${e.name}, ${e.avg}` } });
    cell.style.gridRow = String(row);
    cell.style.gridColumn = String(col);
    cell.createDiv({ cls: "chem-nb-pel-z", text: String(e.z) });
    cell.createDiv({ cls: "chem-nb-pel-sym", text: sym });
    cell.addEventListener("click", () => {
      grid.querySelectorAll(".is-selected").forEach((n) => n.removeClass("is-selected"));
      cell.addClass("is-selected");
      elementCard(card, sym, e);
    });
    if (sym === select) {
      cell.addClass("is-selected");
      elementCard(card, sym, e);
    }
  }
  if (!select) card.createDiv({ cls: "chem-nb-muted", text: "Click an element for its masses, isotopes, configuration and oxidation states." });
}
function renderChemref(source, el) {
  const root = blockRoot(el, "chemref");
  let table = "";
  let query;
  let element;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv?.key === "filter" || kv?.key === "search") query = kv.value;
    else if (kv?.key === "element") {
      table = "element";
      element = kv.value.trim();
    } else if (kv?.key === "table" || kv?.key === "show") table = kv.value.trim().toLowerCase();
    else if (!kv && !table) table = text.trim().toLowerCase();
  }
  if (table === "periodic" || table === "periodic table") table = "elements";
  if (table === "solvents" || table === "nmr") table = "nmr-solvents";
  if (table === "references" || table === "electrode") table = "electrodes";
  if (table === "density" || table === "densities") table = "liquids";
  if (table === "hazards" || table === "h-statements") table = "ghs";
  switch (table) {
    case "elements":
      periodicTable(root, element);
      break;
    case "element": {
      const e = element ? ELEMENTS[element[0].toUpperCase() + element.slice(1).toLowerCase()] : void 0;
      if (!e) errorBox(root, [`no element "${element}"`]);
      else elementCard(root.createDiv(), element[0].toUpperCase() + element.slice(1).toLowerCase(), e);
      break;
    }
    case "nmr-solvents":
      simpleTable(
        root,
        [["Solvent", false], ["\xB9H (ppm)", true], ["\xB9\xB3C (ppm)", true], ["H\u2082O/HOD (ppm)", true]],
        filterRows(NMR_SOLVENTS, query, (s) => [s.name, ...s.aliases].join(" ")).map((s) => [s.name, s.h.join(", "), s.c.join(", "), s.water !== void 0 ? String(s.water) : ""])
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "Fulmer et al., Organometallics 2010, 29, 2176. Water shifts move with temperature and concentration." });
      break;
    case "impurities":
      simpleTable(
        root,
        [["Impurity", false], ["CDCl\u2083", true], ["CD\u2083CN", true], ["C\u2086D\u2086", true]],
        filterRows(NMR_IMPURITIES, query, (r) => r.name).map((r) => [r.name, r.shifts.CDCl3 ?? "", r.shifts.CD3CN ?? "", r.shifts.C6D6 ?? ""])
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "\xB9H shifts, ppm (Fulmer et al., Organometallics 2010, 29, 2176). The nmr block flags signals that fall within \xB10.02 ppm of these." });
      break;
    case "nmr-references":
      simpleTable(root, [["Nucleus", false], ["Reference", false]], Object.entries(NMR_REFERENCES).map(([k, v]) => [k, v]));
      break;
    case "electrodes":
      simpleTable(
        root,
        [["Electrode", false], ["E vs SHE (V)", true], ["E vs SCE (V)", true]],
        REFERENCES.map((r) => [r.label, r.vsShe.toFixed(3), (r.vsShe - 0.241).toFixed(3)])
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Aqueous, 25 \xB0C. In MeCN, Fc\u207A/Fc \u2248 +${FC_VS_SCE_MECN.toFixed(2)} V vs SCE (Pavlishchuk & Addison, Inorg. Chim. Acta 2000, 298, 97). RHE = SHE \u2212 0.0592\xB7pH.` });
      break;
    case "liquids":
      simpleTable(
        root,
        [["Liquid", false], ["Formula", false], ["\u03C1 (g/mL, ~20 \xB0C)", true]],
        filterRows(LIQUIDS, query, (l) => [...l.names, l.formula].join(" ")).map((l) => [l.names[0], l.formula, l.density.toFixed(3)])
      );
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "The reagents and solution blocks use these when a liquid has no density written." });
      break;
    case "ligands":
      simpleTable(
        root,
        [["Ligand", false], ["Class", false], ["Neutral e\u207B", true], ["Other modes", false]],
        filterRows(LIGANDS, query, (l) => l.names.join(" ")).map((l) => [
          l.names.slice(0, 3).join(", "),
          classText(l),
          String(2 * l.L + l.X),
          (td) => {
            td.addClass("chem-nb-notes");
            const by = l.by ? Object.entries(l.by).map(([h, c2]) => `\u03B7${h}: ${classText(c2)}`).join("; ") : "";
            td.setText([by, l.note].filter(Boolean).join(" \xB7 "));
          }
        ])
      );
      break;
    case "abbreviations":
      simpleTable(root, [["Abbreviation", false], ["Means", false]], filterRows(Object.entries(ABBREVIATIONS), query, ([k, v]) => `${k} ${v}`).map(([k, v]) => [k, v]));
      break;
    case "ghs": {
      const row = root.createDiv({ cls: "chem-nb-ghs-row" });
      for (const code of Object.keys(PICTOGRAMS)) pictogram(row, code);
      simpleTable(root, [["Code", false], ["Statement", false]], filterRows(Object.entries(H_STATEMENTS), query, ([k, v]) => `${k} ${v}`).map(([k, v]) => [k, v]));
      break;
    }
    case "constants":
      kvGrid(root, [
        ["Faraday constant F", `${FARADAY} C/mol (= 23.061 kcal mol\u207B\xB9 V\u207B\xB9)`],
        ["Gas constant R", `${GAS_CONSTANT} J mol\u207B\xB9 K\u207B\xB9`],
        ["Electron mass", `${ELECTRON_MASS} u`],
        ["RT ln10 / F (25 \xB0C)", "0.05916 V"],
        ["2.303 RT (25 \xB0C)", "1.364 kcal/mol (5.708 kJ/mol) per pK unit"],
        ["Avogadro constant", "6.02214076 \xD7 10\xB2\xB3 mol\u207B\xB9"],
        ["Molar volume of ideal gas", "24.465 L/mol at 25 \xB0C, 1 atm"],
        ["E\xB0(H\u207A/H\u2082) in MeCN", "\u22120.028 V vs Fc\u207A/Fc (Roberts & Bullock, Inorg. Chem. 2013, 52, 3823)"],
        ["Hydricity in MeCN", "\u0394G\xB0H\u207B = 1.364\xB7pKa + 46.1\xB7E\xB0 + 79.6 kcal/mol (E\xB0 vs Fc\u207A/Fc); \u0394G\xB0(H\u207A + H\u207B \u2192 H\u2082) = \u221276.0"]
      ]);
      break;
    default: {
      root.createDiv({ cls: "chem-nb-muted", text: "Write one of these on the first line:" });
      simpleTable(root, [["Table", false], ["Shows", false]], Object.entries(TABLES).map(([k, v]) => [k, v]));
    }
  }
}

// src/ui/render-cv.ts
var import_obsidian9 = require("obsidian");
function resolveFile(app, link, sourcePath) {
  const f = app.metadataCache.getFirstLinkpathDest(link, sourcePath) ?? app.vault.getAbstractFileByPath(link);
  return f instanceof import_obsidian9.TFile ? f : void 0;
}
async function loadTraces(app, opts, sourcePath, warnings) {
  const { offset } = referencing(opts);
  const raw = [];
  for (const spec of opts.traces) {
    const file = resolveFile(app, spec.file, sourcePath);
    if (!file) {
      warnings.push(`file not found: ${spec.file}`);
      continue;
    }
    const text = await app.vault.cachedRead(file);
    const data = parseCvData(text, spec);
    for (const w of data.warnings) warnings.push(`${file.name}: ${w}`);
    if (data.e.length < 2) continue;
    const scale = opts.area ? 1 / opts.area : 1;
    raw.push({
      label: spec.label ?? file.basename,
      file: file.path,
      peaks: spec.peaks ?? opts.peaks,
      e: Array.from(data.e, (v) => v + offset),
      i: Array.from(data.i, (v) => v * scale)
    });
  }
  let maxAbs = 0;
  for (const t of raw) for (const v of t.i) maxAbs = Math.max(maxAbs, Math.abs(v));
  const unit = currentUnit(maxAbs, opts.area !== void 0);
  const traces = raw.map((t) => {
    const peaks = t.peaks ? findPeaks(t.e, t.i, opts.convention) : void 0;
    return { label: t.label, file: t.file, e: t.e, i: t.i.map((v) => v * unit.factor), peaks: peaks && { ...peaks, ipa: peaks.ipa * unit.factor, ipc: peaks.ipc * unit.factor } };
  });
  return { traces, unit: unit.label };
}
async function renderCv(app, source, el, sourcePath, defaults = {}) {
  const root = blockRoot(el, "cv");
  const opts = parseCvOptions(source);
  if (defaults.convention && !/^\s*convention\s*:/im.test(source)) opts.convention = defaults.convention;
  const warnings = [...opts.errors];
  if (opts.traces.length === 0) {
    errorBox(root, warnings);
    return;
  }
  const { traces, unit } = await loadTraces(app, opts, sourcePath, warnings);
  if (traces.length === 0) {
    errorBox(root, warnings);
    return;
  }
  const ref = referencing(opts);
  const density = opts.area !== void 0;
  const yLabel = `${density ? "j" : "i"} (${unit})`;
  const xLabel = `E (V vs ${ref.label})`;
  const markers = [];
  traces.forEach((t, k) => {
    if (!t.peaks) return;
    markers.push({ x: t.peaks.epa, y: t.peaks.ipa, slot: k }, { x: t.peaks.epc, y: t.peaks.ipc, slot: k });
  });
  renderChart(
    root,
    traces.map((t, k) => ({ label: t.label, x: t.e, y: t.i, slot: k })),
    {
      title: opts.title,
      xLabel,
      yLabel,
      reverseX: opts.convention === "US",
      corner: opts.convention === "US" ? "US convention" : void 0,
      markers,
      tip: (x, y) => ({ value: `${fmtNum(y, 2)} ${unit}`, sub: `${fmtNum(x, 3)} V vs ${ref.label}` })
    }
  );
  if (traces.some((t) => t.peaks)) {
    const table = root.createEl("table", { cls: "chem-nb-table chem-nb-peaks" });
    const hr = table.createEl("thead").createEl("tr");
    for (const h of ["", "Epa (V)", "Epc (V)", "E\xBD (V)", "\u0394Ep (mV)", `ipa (${unit})`, `ipc (${unit})`, "|ipa/ipc|"]) hr.createEl("th", { text: h, cls: h ? "chem-nb-num" : "" });
    const tb = table.createEl("tbody");
    traces.forEach((t, k) => {
      if (!t.peaks) return;
      const tr = tb.createEl("tr");
      const name = tr.createEl("td");
      name.createSpan({ cls: `chem-nb-key chem-nb-s${k % 8 + 1}` });
      name.appendText(t.label);
      const p = t.peaks;
      const ratio = p.ipc !== 0 ? Math.abs(p.ipa / p.ipc) : NaN;
      for (const v of [fmtNum(p.epa, 3), fmtNum(p.epc, 3), fmtNum(p.eHalf, 3), (p.dEp * 1e3).toFixed(0), fmtNum(p.ipa, 2), fmtNum(p.ipc, 2), Number.isFinite(ratio) ? ratio.toFixed(2) : "\u2014"]) {
        tr.createEl("td", { cls: "chem-nb-num", text: v });
      }
    });
    root.createDiv({
      cls: "chem-nb-muted chem-nb-note",
      text: `Potentials vs ${ref.label}. Peaks are the largest anodic and cathodic currents of each file; E\xBD, \u0394Ep and the current ratio are meaningful for a single reversible wave (no baseline correction).`
    });
  }
  root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Data: ${traces.map((t) => t.file).join(", ")}` });
  errorBox(root, warnings);
}

// src/blocks/faradaic.ts
function readProductCells(p, cells2) {
  let volume;
  let molarity;
  for (const raw of cells2) {
    const cell = raw.trim();
    if (!cell) continue;
    const n = parseElectrons(cell);
    if (n !== void 0) {
      p.electrons = n;
      continue;
    }
    const q = parseQuantity(cell, ["amount", "molarity", "volume", "fraction"]);
    if (q) {
      if (q.kind === "amount") p.mol = q.value;
      else if (q.kind === "molarity") molarity = q.value;
      else if (q.kind === "fraction") p.gasFraction = q.value;
      else volume = q.value;
      if (q.rest) p.notes.push(q.rest);
      continue;
    }
    p.notes.push(cell);
  }
  if (p.mol === void 0 && molarity !== void 0) {
    if (volume !== void 0) p.mol = molarity * volume;
    else p.errors.push("a concentration needs a volume too (e.g. 3.1 mM | 5 mL)");
  }
}
function parseFaradaic(source, injected = {}) {
  const result = { products: [], messages: [], temperature: 298.15, pressure: 1 };
  let current;
  let time;
  source.split(/\r?\n/).forEach((rawLine, i) => {
    const line = rawLine.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) return;
    const opt = /^(headspace|temperature|temp|pressure|p|catalyst|cat|file)\s*[:=]\s*(.+)$/i.exec(line);
    if (opt) {
      const key = opt[1].toLowerCase();
      const value = opt[2].trim();
      if (key === "headspace") {
        const q = parseQuantity(value, ["volume"]);
        if (q) result.headspace = q.value;
        else result.messages.push(`headspace "${value}" should be a volume such as 12.0 mL`);
      } else if (key === "temperature" || key === "temp") {
        const m = /^(-?\d+\.?\d*)\s*(K|°C|C)?$/.exec(value);
        if (m) result.temperature = m[2] && m[2] !== "K" ? parseFloat(m[1]) + 273.15 : parseFloat(m[1]);
        else result.messages.push(`temperature "${value}" should be like 25 \xB0C or 298 K`);
      } else if (key === "pressure" || key === "p") {
        const m = /^(\d*\.?\d+)\s*(atm|bar|kPa|Pa|torr|mmHg|psi)?$/i.exec(value);
        const f = { atm: 1, bar: 1 / 1.01325, kpa: 1 / 101.325, pa: 1 / 101325, torr: 1 / 760, mmhg: 1 / 760, psi: 1 / 14.6959 };
        if (m) result.pressure = parseFloat(m[1]) * (m[2] ? f[m[2].toLowerCase()] : 1);
        else result.messages.push(`pressure "${value}" should be like 1 atm`);
      } else if (key === "file") {
        result.file = value.replace(/^\[\[(.*)\]\]$/, "$1");
      } else {
        result.catalystMol = readCatalyst(value, result.messages);
      }
      return;
    }
    const kv = /^(charge|q|current|i|time|t|substrate)\s*[:=]\s*(.+)$/i.exec(line);
    if (kv) {
      const key = kv[1].toLowerCase();
      const value = kv[2];
      if (key === "charge" || key === "q") {
        const q = parseQuantity(value, ["charge"]);
        if (q) {
          result.charge = q.value;
          result.chargeFrom = "charge";
        } else result.messages.push(`charge "${value}" should be in C or mC`);
      } else if (key === "current" || key === "i") {
        const q = parseQuantity(value, ["current"]);
        if (q) current = q.value;
        else result.messages.push(`current "${value}" should be in A, mA or \xB5A`);
      } else if (key === "time" || key === "t") {
        const q = parseQuantity(value, ["time"]);
        if (q) {
          time = q.value;
          result.time = q.value;
        } else result.messages.push(`time "${value}" should be in s, min or h`);
      } else {
        const cells3 = value.split("|");
        const q = parseQuantity(cells3[0], ["amount"]);
        if (q) result.substrateMol = q.value;
        else result.messages.push(`substrate "${cells3[0].trim()}" should be an amount such as 100 \xB5mol`);
        for (const c2 of cells3.slice(1)) {
          const n = parseElectrons(c2);
          if (n !== void 0) result.substrateElectrons = n;
        }
      }
      return;
    }
    const cells2 = line.split("|");
    const p = { line: i + 1, name: cells2[0].trim(), notes: [], errors: [] };
    readProductCells(p, cells2.slice(1));
    if (p.electrons === void 0) p.errors.push("add the electrons per molecule, e.g. 2 e");
    result.products.push(p);
  });
  for (const p of result.products) {
    if (p.mol === void 0 && p.gasFraction !== void 0) {
      if (result.headspace === void 0) p.errors.push("a gas % needs `headspace: 12.0 mL`");
      else {
        p.mol = p.gasFraction * result.pressure * 101325 * result.headspace * 1e-3 / (GAS_CONSTANT * result.temperature);
        p.notes.push(`${(p.gasFraction * 100).toPrecision(3)}% of ${(result.headspace * 1e3).toPrecision(3)} mL headspace`);
      }
    }
    if (p.mol === void 0 && p.errors.length === 0) p.errors.push("add the amount formed, e.g. 45 \xB5mol (or 2.5 % with headspace:)");
    if (p.mol !== void 0 && result.catalystMol) p.ton = p.mol / result.catalystMol;
  }
  if (result.charge === void 0 && injected.charge !== void 0) {
    result.charge = injected.charge;
    result.chargeFrom = injected.from ?? "data file";
  }
  if (result.charge === void 0 && current !== void 0 && time !== void 0) {
    result.charge = Math.abs(current) * time;
    result.chargeFrom = "current \xD7 time";
  }
  if (result.charge === void 0) {
    result.messages.push("Add `charge: 12.5 C` (or `current:` and `time:` for a constant-current run).");
    return result;
  }
  if (result.charge === 0) {
    result.messages.push("The charge must not be zero.");
    return result;
  }
  const Q = Math.abs(result.charge);
  result.electronsMol = Q / FARADAY;
  let total = 0;
  let any = false;
  for (const p of result.products) {
    if (p.electrons !== void 0 && p.mol !== void 0) {
      p.charge = p.electrons * FARADAY * p.mol;
      p.fe = 100 * p.charge / Q;
      total += p.fe;
      any = true;
    }
  }
  if (any) result.totalFe = total;
  if (result.substrateMol !== void 0 && result.substrateElectrons !== void 0) {
    result.chargeEquiv = Q / (result.substrateElectrons * FARADAY * result.substrateMol);
  }
  return result;
}

// src/chem/stats.ts
function linearFit(x, y, throughOrigin = false) {
  const n = Math.min(x.length, y.length);
  if (n < (throughOrigin ? 1 : 2)) return void 0;
  let sx = 0, sy = 0;
  for (let k = 0; k < n; k++) {
    sx += x[k];
    sy += y[k];
  }
  const mx = sx / n, my = sy / n;
  let slope, intercept;
  if (throughOrigin) {
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) {
      sxy += x[k] * y[k];
      sxx += x[k] * x[k];
    }
    if (sxx === 0) return void 0;
    slope = sxy / sxx;
    intercept = 0;
  } else {
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) {
      sxy += (x[k] - mx) * (y[k] - my);
      sxx += (x[k] - mx) ** 2;
    }
    if (sxx === 0) return void 0;
    slope = sxy / sxx;
    intercept = my - slope * mx;
  }
  let ssRes = 0, ssTot = 0;
  for (let k = 0; k < n; k++) {
    ssRes += (y[k] - (slope * x[k] + intercept)) ** 2;
    ssTot += throughOrigin ? y[k] ** 2 : (y[k] - my) ** 2;
  }
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  const dof = n - (throughOrigin ? 1 : 2);
  let seSlope = NaN, seIntercept = NaN;
  if (dof > 0) {
    const s2 = ssRes / dof;
    if (throughOrigin) {
      let sxx = 0;
      for (let k = 0; k < n; k++) sxx += x[k] * x[k];
      seSlope = Math.sqrt(s2 / sxx);
    } else {
      let sxx = 0, sxx0 = 0;
      for (let k = 0; k < n; k++) {
        sxx += (x[k] - mx) ** 2;
        sxx0 += x[k] ** 2;
      }
      seSlope = Math.sqrt(s2 / sxx);
      seIntercept = Math.sqrt(s2 * sxx0 / (n * sxx));
    }
  }
  return { slope, intercept, r2, seSlope, seIntercept, n, throughOrigin };
}
function trapezoid(x, y) {
  let s = 0;
  for (let k = 1; k < x.length; k++) s += (y[k] + y[k - 1]) / 2 * (x[k] - x[k - 1]);
  return s;
}
function cumulative(x, y) {
  const out = new Float64Array(x.length);
  for (let k = 1; k < x.length; k++) out[k] = out[k - 1] + (y[k] + y[k - 1]) / 2 * (x[k] - x[k - 1]);
  return out;
}
function localMaxima(x, y, count, minRel = 0.05, window2 = 0) {
  const n = y.length;
  if (n < 3) return [];
  let lo = Infinity, hi = -Infinity;
  for (let k = 0; k < n; k++) {
    if (y[k] < lo) lo = y[k];
    if (y[k] > hi) hi = y[k];
  }
  const w = window2 || Math.max(2, Math.floor(n / 100));
  const found = [];
  for (let k = 1; k < n - 1; k++) {
    if (y[k] - lo < (hi - lo) * minRel) continue;
    let isMax = true;
    for (let j = Math.max(0, k - w); j <= Math.min(n - 1, k + w); j++) {
      if (y[j] > y[k] || y[j] === y[k] && j < k) {
        isMax = false;
        break;
      }
    }
    if (isMax) found.push(k);
  }
  return found.sort((a, b) => y[b] - y[a]).slice(0, count);
}

// src/ui/render-faradaic.ts
async function chargeFromFile(app, source, sourcePath, warnings) {
  const m = /^\s*file\s*:\s*(.+)$/im.exec(source);
  if (!m || /^\s*(charge|q)\s*:/im.test(source)) return {};
  const link = m[1].trim().replace(/^\[\[(.*)\]\]$/, "$1");
  const file = resolveFile(app, link, sourcePath);
  if (!file) {
    warnings.push(`file not found: ${link}`);
    return {};
  }
  const cols = parseColumns(await app.vault.cachedRead(file), "time", "current");
  if (cols.x.length < 2) {
    warnings.push(`${file.name}: no time\u2013current data`);
    return {};
  }
  const tf = timeFactor(cols.xHeader) ?? 1;
  const cf = currentFactor(cols.yHeader) ?? 1;
  const q = trapezoid(cols.x.map((v) => v * tf), cols.y.map((v) => v * cf));
  return { charge: q, from: `integrated from ${file.name}` };
}
async function renderFaradaic(app, source, el, sourcePath) {
  const root = blockRoot(el, "faradaic");
  const fileWarnings = [];
  const injected = await chargeFromFile(app, source, sourcePath, fileWarnings);
  const r = parseFaradaic(source, injected);
  r.messages.unshift(...fileWarnings);
  const head = root.createDiv({ cls: "chem-nb-foot" });
  const facts = [];
  if (r.charge !== void 0) facts.push(`Charge passed ${formatCharge(Math.abs(r.charge))}${r.chargeFrom && r.chargeFrom !== "charge" ? ` (${r.chargeFrom})` : ""}`);
  if (r.catalystMol !== void 0) facts.push(`catalyst ${formatAmount(r.catalystMol)}`);
  if (r.electronsMol !== void 0) facts.push(`${formatAmount(r.electronsMol)} e\u207B`);
  if (r.chargeEquiv !== void 0) facts.push(`${sig(r.chargeEquiv)}\xD7 the charge for full conversion of the substrate`);
  head.createSpan({ text: facts.join(" \xB7 ") });
  if (r.products.length > 0) {
    const table = root.createDiv({ cls: "chem-nb-table-wrap" }).createEl("table", { cls: "chem-nb-table" });
    const hr = table.createEl("thead").createEl("tr");
    const ton = r.catalystMol !== void 0;
    for (const [h, num2] of [["Product", false], ["n e\u207B", true], ["Amount", true], ["Charge", true], ["FE (%)", true], ...ton ? [["TON", true]] : []]) {
      hr.createEl("th", { text: h, cls: num2 ? "chem-nb-num" : "" });
    }
    const tb = table.createEl("tbody");
    for (const p of r.products) {
      const tr = tb.createEl("tr");
      const name = tr.createEl("td", { text: p.name });
      for (const e of p.errors) name.createDiv({ cls: "chem-nb-row-error", text: e });
      if (p.notes.length) name.createDiv({ cls: "chem-nb-sub", text: p.notes.join("; ") });
      tr.createEl("td", { cls: "chem-nb-num", text: p.electrons !== void 0 ? String(p.electrons) : "" });
      tr.createEl("td", { cls: "chem-nb-num", text: p.mol !== void 0 ? formatAmount(p.mol) : "" });
      tr.createEl("td", { cls: "chem-nb-num", text: p.charge !== void 0 ? formatCharge(p.charge) : "" });
      tr.createEl("td", { cls: "chem-nb-num chem-nb-strong", text: p.fe !== void 0 ? p.fe.toFixed(1) : "" });
      if (ton) tr.createEl("td", { cls: "chem-nb-num", text: p.ton !== void 0 ? sig(p.ton) : "" });
    }
    if (r.totalFe !== void 0) {
      const tf = table.createEl("tfoot").createEl("tr");
      tf.createEl("td", { text: "Total" });
      tf.createEl("td");
      tf.createEl("td");
      tf.createEl("td");
      tf.createEl("td", { cls: "chem-nb-num chem-nb-strong", text: r.totalFe.toFixed(1) });
      if (ton) tf.createEl("td");
    }
    if (r.totalFe !== void 0 && r.totalFe > 105) {
      root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "\u26A0 Total above 100%: check the charge, the amounts and the electron counts." });
    }
    const md = () => [
      "| Product | n | Amount | Charge | FE (%) |",
      "|---|---:|---:|---:|---:|",
      ...r.products.map((p) => `| ${p.name} | ${p.electrons ?? ""} | ${p.mol !== void 0 ? formatAmount(p.mol) : ""} | ${p.charge !== void 0 ? formatCharge(p.charge) : ""} | ${p.fe !== void 0 ? p.fe.toFixed(1) : ""} |`),
      ...r.totalFe !== void 0 ? [`| Total | | | | ${r.totalFe.toFixed(1)} |`] : []
    ].join("\n");
    copyButton(head, "Copy table", md);
  }
  errorBox(root, r.messages);
}

// src/ui/render-nmr.ts
function renderNmr(source, el, defaults = {}) {
  const root = blockRoot(el, "nmr");
  const spec = parseNmr(source, defaults);
  if (spec.peaks.length === 0) {
    hint(root, `${nucleusLabel(spec.nucleus)} NMR: add one line per signal, \`7.26 | d | 8.4 | 2H | H3\` (shift | multiplicity | J | integral | assignment), or paste a sentence starting with \u03B4.`);
    errorBox(root, spec.messages);
    return;
  }
  const sentence = nmrSentence(spec);
  const si = root.createDiv({ cls: "chem-nb-si" });
  si.createSpan({ text: sentence });
  copyButton(si, "Copy", () => sentence);
  const isProton = /^1H/.test(spec.nucleus);
  const warnPeaks = [];
  const d = spec.decimals ?? (isProton ? 2 : 1);
  const wrap = root.createDiv({ cls: "chem-nb-table-wrap" });
  const table = wrap.createEl("table", { cls: "chem-nb-table" });
  const hr = table.createEl("thead").createEl("tr");
  const has = {
    mult: spec.peaks.some((p) => p.mult),
    j: spec.peaks.some((p) => p.j.length > 0),
    nH: spec.peaks.some((p) => p.nH !== void 0),
    assign: spec.peaks.some((p) => p.assign || p.errors.length)
  };
  hr.createEl("th", { text: "\u03B4 (ppm)", cls: "chem-nb-num" });
  if (has.mult) hr.createEl("th", { text: "Mult." });
  if (has.j) hr.createEl("th", { text: "J (Hz)", cls: "chem-nb-num" });
  if (has.nH) hr.createEl("th", { text: "Int.", cls: "chem-nb-num" });
  if (has.assign) hr.createEl("th", { text: "Assignment" });
  const body = table.createEl("tbody");
  for (const p of spec.peaks) {
    const tr = body.createEl("tr");
    tr.createEl("td", { cls: "chem-nb-num", text: p.shiftLow !== void 0 ? `${fmtNum(p.shift, d)}\u2013${fmtNum(p.shiftLow, d)}` : fmtNum(p.shift, d) });
    if (has.mult) tr.createEl("td", { text: p.mult ?? "" });
    if (has.j) tr.createEl("td", { cls: "chem-nb-num", text: p.j.map((j) => j.toFixed(1)).join(", ") });
    if (has.nH) tr.createEl("td", { cls: "chem-nb-num", text: p.nH !== void 0 ? `${p.nH}H` : "" });
    if (has.assign) {
      const a = tr.createEl("td", { cls: "chem-nb-notes", text: p.assign ?? "" });
      for (const e of p.errors) a.createDiv({ cls: "chem-nb-row-error", text: e });
    }
  }
  if (!has.assign) {
    for (const p of spec.peaks) if (p.errors.length) warnPeaks.push(...p.errors.map((e) => `${fmtNum(p.shift, d)}: ${e}`));
  }
  const checks = checkNmr(spec);
  const facts = [];
  if (checks.totalH !== void 0) {
    let t = `Integrals: ${Number.isInteger(checks.totalH) ? checks.totalH : checks.totalH.toFixed(1)}H`;
    if (spec.formulaH !== void 0) t += ` (formula: ${spec.formulaH}H${Math.abs(checks.totalH - spec.formulaH) > 0.01 ? " \u2014 check for exchangeable or missing protons" : " \u2713"})`;
    facts.push(t);
  }
  if (spec.solventData) {
    const ref = isProton ? spec.solventData.h : /^13C/.test(spec.nucleus) ? spec.solventData.c : [];
    if (ref.length) facts.push(`Reference: residual ${spec.solventData.name} at ${ref.join(", ")} ppm`);
    if (isProton && spec.solventData.water !== void 0) facts.push(`water in ${spec.solventData.name}: ${spec.solventData.water} ppm`);
  } else {
    const nuc = spec.nucleus.replace(/\{.*\}/, "");
    if (NMR_REFERENCES[nuc] && !isProton) facts.push(`Reference: ${NMR_REFERENCES[nuc]}`);
  }
  if (facts.length) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: facts.join(" \xB7 ") });
  const warn = [...spec.messages, ...warnPeaks, ...checks.multiplicityIssues];
  const seen = /* @__PURE__ */ new Set();
  for (const s of checks.suspects) {
    const key = `${s.shift}:${s.what}`;
    if (seen.has(key)) continue;
    seen.add(key);
    warn.push(`${fmtNum(s.shift, 2)} ppm is where ${s.what} appears`);
  }
  if (defaults.picture !== false && !/^\s*picture\s*:\s*(false|no|off)/im.test(source)) {
    const pic = schematicSpectrum(spec);
    if (pic.x.length) {
      const fig = root.createDiv({ cls: "chem-nb-nmr-pic" });
      renderChart(fig, [{ label: "schematic", x: pic.x, y: pic.y }], {
        xLabel: `\u03B4 (ppm), ${nucleusLabel(spec.nucleus)}`,
        yLabel: "",
        reverseX: true,
        hideYTicks: true,
        height: 230,
        legend: false,
        yDomain: [-0.03, 1.18],
        corner: "schematic, first order",
        tip: (x) => ({ value: `${fmtNum(x, d)} ppm`, sub: "nearest signal in the list" })
      });
    }
  }
  errorBox(root, warn);
}

// src/blocks/calibration.ts
function parseCalibration(source) {
  const cal = { xLabel: "x", yLabel: "y", x: [], y: [], unknowns: [], messages: [] };
  let origin = false;
  const unknowns = [];
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !/^\d/.test(text)) {
      if (kv.key === "x" || kv.key === "x_label") cal.xLabel = kv.value;
      else if (kv.key === "y" || kv.key === "y_label") cal.yLabel = kv.value;
      else if (kv.key === "origin" || kv.key === "through_origin" || kv.key === "zero") origin = truthy(kv.value);
      else if (kv.key === "unknown" || kv.key === "sample") {
        const parts2 = cells(kv.value);
        const yv = num(parts2[parts2.length - 1]);
        if (yv === void 0) cal.messages.push(`unknown "${kv.value}" needs a signal value at the end, e.g. sample A | 3010`);
        else unknowns.push({ label: parts2.length > 1 ? parts2.slice(0, -1).join(" ") : `y = ${parts2[0]}`, y: yv });
      } else cal.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text.includes("|") ? text : text.replace(/[,;\t]|\s+/g, "|"));
    const a = num(parts[0]);
    const b = num(parts[1]);
    if (a === void 0 || b === void 0) {
      if (cal.x.length === 0 && parts.length >= 2) {
        cal.xLabel = parts[0];
        cal.yLabel = parts[1];
      } else cal.messages.push(`could not read "${text}" as x | y`);
      continue;
    }
    cal.x.push(a);
    cal.y.push(b);
  }
  cal.fit = linearFit(cal.x, cal.y, origin);
  if (!cal.fit) {
    cal.messages.push(cal.x.length < 2 ? "Add at least two calibration points (x | y)." : "The x values are all the same.");
    return cal;
  }
  const xmin = Math.min(...cal.x);
  const xmax = Math.max(...cal.x);
  for (const u of unknowns) {
    const xv = cal.fit.slope === 0 ? void 0 : (u.y - cal.fit.intercept) / cal.fit.slope;
    cal.unknowns.push({ ...u, x: xv, outside: xv !== void 0 && (xv < xmin || xv > xmax) });
  }
  return cal;
}

// src/blocks/randles.ts
function unitFactor(header, kind) {
  const h = header.replace(/\s+/g, "");
  if (kind === "rate") {
    if (/mV\/?s|mVs-1|mV·s/.test(h)) return 1e-3;
    return 1;
  }
  if (/mA/.test(h)) return 1e-3;
  if (/(µ|μ|u)A/.test(h)) return 1e-6;
  if (/nA/.test(h)) return 1e-9;
  if (/\bA\b|\(A\)/.test(header)) return 1;
  return 1e-6;
}
function parseScanRates(source) {
  const res = { v: [], series: [], n: 1, temperature: 298.15, origin: true, messages: [] };
  let vFactor = 1e-3;
  let iFactors = [];
  let labels = [];
  const rows = [];
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (kv.key === "n") res.n = num(kv.value) ?? 1;
      else if (kv.key === "area") {
        const q = parseQuantity(kv.value, ["area"]);
        if (q) res.area = q.value;
        else res.messages.push(`area "${kv.value}" should be in cm2`);
      } else if (kv.key === "conc" || kv.key === "concentration" || kv.key === "c") {
        const q = parseQuantity(kv.value, ["molarity"]);
        if (q) res.conc = q.value / 1e3;
        else res.messages.push(`conc "${kv.value}" should be like 1.0 mM`);
      } else if (kv.key === "t" || kv.key === "temperature") {
        const t = num(kv.value.replace(/\s*K$/, ""));
        if (t) res.temperature = t;
      } else if (kv.key === "origin") res.origin = truthy(kv.value);
      else res.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    const values = parts.map((p) => num(p));
    if (values.some((v) => v === void 0)) {
      if (rows.length === 0) {
        vFactor = unitFactor(parts[0], "rate");
        labels = parts.slice(1);
        iFactors = labels.map((l) => unitFactor(l, "current"));
      } else res.messages.push(`could not read "${text}"`);
      continue;
    }
    rows.push(values);
  }
  if (rows.length < 2) {
    res.messages.push("Add a header `v (mV/s) | ipa (\xB5A)` and at least two rows.");
    return res;
  }
  const cols = Math.max(...rows.map((r) => r.length)) - 1;
  if (labels.length === 0) {
    labels = cols === 1 ? ["ip"] : Array.from({ length: cols }, (_, k) => k === 0 ? "ipa" : k === 1 ? "ipc" : `ip${k + 1}`);
    iFactors = labels.map(() => 1e-6);
    res.messages.push("No header row: reading mV/s and \xB5A.");
  }
  res.v = rows.map((r) => r[0] * vFactor);
  const sqrtV = res.v.map(Math.sqrt);
  for (let k = 0; k < cols; k++) {
    const ip = rows.map((r) => (r[k + 1] ?? NaN) * (iFactors[k] ?? 1e-6));
    const ok = ip.map((v, i) => [sqrtV[i], v, res.v[i]]).filter(([, v]) => Number.isFinite(v));
    const s = { label: labels[k] ?? `ip${k + 1}`, ip };
    s.fit = linearFit(ok.map((p) => p[0]), ok.map((p) => p[1]), res.origin);
    const pos = ok.filter(([, v, r]) => v !== 0 && r > 0);
    s.logFit = linearFit(pos.map((p) => Math.log10(p[2])), pos.map((p) => Math.log10(Math.abs(p[1]))));
    if (s.fit && res.area && res.conc) {
      const k0 = 0.4463 * res.n * FARADAY * res.area * res.conc;
      s.D = (s.fit.slope / k0) ** 2 * (GAS_CONSTANT * res.temperature / (res.n * FARADAY));
    }
    res.series.push(s);
  }
  if (!res.area || !res.conc) res.messages.push("Add `area:` and `conc:` for the diffusion coefficient.");
  return res;
}

// src/blocks/series.ts
function parseSeriesOptions(source, needFile = true) {
  const o = { traces: [], reverse: false, normalize: false, offset: 0, peaks: 0, kind: "line", logY: false, messages: [] };
  let current;
  let inData = false;
  const defaults = {};
  for (const { text } of blockLines(source)) {
    const items = text.includes("|") && /^\s*[A-Za-z_]+\s*:/.test(text) && cells(text).every((c2) => /^[A-Za-z_ ]+\s*:/.test(c2)) ? cells(text) : [text];
    for (const item of items) {
      const kv = keyValue(item);
      if (!kv) {
        if (inData && current) current.data.push(item);
        else o.messages.push(`could not read "${item}" (expected key: value)`);
        continue;
      }
      inData = false;
      const v = kv.value.replace(/^\[\[(.*)\]\]$/, "$1");
      const target = current ?? defaults;
      switch (kv.key) {
        case "file":
          current = { ...defaults, file: v, data: [] };
          o.traces.push(current);
          break;
        case "data":
          current = { ...defaults, data: v ? [v] : [] };
          o.traces.push(current);
          inData = true;
          break;
        case "label":
        case "name":
          if (current) current.label = v;
          else o.messages.push("label: goes after its file: line");
          break;
        case "x":
        case "y":
          target[kv.key] = v;
          break;
        case "x_unit":
          target.xUnit = v;
          break;
        case "y_unit":
          target.yUnit = v;
          break;
        case "scale":
        case "multiply": {
          const s = num(v);
          if (s === void 0) o.messages.push(`scale "${v}" should be a number`);
          else target.scale = s;
          break;
        }
        case "title":
          o.title = v;
          break;
        case "xlabel":
        case "x_label":
          o.xLabel = v;
          break;
        case "ylabel":
        case "y_label":
          o.yLabel = v;
          break;
        case "reverse":
        case "reverse_x":
          o.reverse = truthy(v);
          break;
        case "normalize":
        case "normalise":
          o.normalize = truthy(v);
          break;
        case "offset":
        case "stack":
          o.offset = num(v) ?? 0;
          break;
        case "xmin":
          o.xmin = num(v);
          break;
        case "xmax":
          o.xmax = num(v);
          break;
        case "peaks":
          o.peaks = truthy(v) ? 1 : Math.max(0, Math.min(20, Math.round(num(v) ?? 0)));
          break;
        case "kind":
        case "type":
          if (/scatter|points?/i.test(v)) o.kind = "scatter";
          else if (/stick|bar/i.test(v)) o.kind = "stick";
          else o.kind = "line";
          break;
        case "log":
        case "log_y":
          o.logY = truthy(v);
          break;
        case "conc":
        case "concentration": {
          const q = parseQuantity(v, ["molarity"]);
          if (q) o.conc = q.value;
          else o.messages.push(`conc "${v}" should be like 50 \xB5M`);
          break;
        }
        case "path":
        case "pathlength":
        case "path_length": {
          const m = /^(\d*\.?\d+)\s*(cm|mm)?$/.exec(v);
          if (m) o.path = parseFloat(m[1]) / (m[2] === "mm" ? 10 : 1);
          else o.messages.push(`path "${v}" should be like 1 cm`);
          break;
        }
        case "substrate": {
          const parts = cells(v);
          const q = parseQuantity(parts[0], ["amount"]);
          if (q) o.substrateMol = q.value;
          else o.messages.push(`substrate "${parts[0]}" should be an amount such as 0.10 mmol`);
          for (const p of parts.slice(1)) {
            const n = parseElectrons(p);
            if (n !== void 0) o.substrateElectrons = n;
          }
          break;
        }
        default:
          o.messages.push(`unknown option "${kv.key}"`);
      }
    }
  }
  if (needFile && o.traces.length === 0) o.messages.push("Add a data file: `file: Data/my-data.csv` (or `data:` and rows of numbers).");
  return o;
}

// src/ui/render-plots.ts
var sci = (v) => Math.abs(v) >= 1e4 || Math.abs(v) < 0.01 && v !== 0 ? v.toExponential(3) : sig(v, 4);
function renderCalibration(source, el) {
  const root = blockRoot(el, "calibration");
  const c2 = parseCalibration(source);
  if (c2.x.length === 0) {
    hint(root, `Calibration: add standards as \`x | y\` lines (${c2.xLabel} | ${c2.yLabel}), then \`unknown: name | y\`.`);
    return;
  }
  if (c2.fit) {
    const f = c2.fit;
    const xs = [Math.min(0, ...c2.x), Math.max(...c2.x, ...c2.unknowns.map((u) => u.x ?? -Infinity))];
    const eq = `y = ${sci(f.slope)}\xB7x${f.throughOrigin ? "" : ` ${f.intercept >= 0 ? "+" : "\u2212"} ${sci(Math.abs(f.intercept))}`}`;
    const head = root.createDiv({ cls: "chem-nb-si" });
    head.createSpan({ cls: "chem-nb-strong", text: `${eq}   R\xB2 = ${f.r2.toFixed(4)}` });
    copyButton(head, "Copy", () => `${eq}, R\xB2 = ${f.r2.toFixed(4)} (n = ${f.n})`);
    const markers = c2.unknowns.filter((u) => u.x !== void 0).map((u) => ({ x: u.x, y: u.y, slot: 1, ring: true, label: u.label }));
    renderChart(
      root,
      [
        { label: "standards", x: c2.x, y: c2.y, kind: "scatter", slot: 0 },
        { label: "fit", x: xs, y: xs.map((x) => f.slope * x + f.intercept), slot: 0, quiet: true, dashed: true }
      ],
      { xLabel: c2.xLabel, yLabel: c2.yLabel, markers, legend: false, height: 320 }
    );
    const stats = [
      ["Slope", `${sci(f.slope)}${Number.isFinite(f.seSlope) ? ` \xB1 ${sci(f.seSlope)}` : ""}`],
      ["Intercept", f.throughOrigin ? "0 (forced)" : `${sci(f.intercept)}${Number.isFinite(f.seIntercept) ? ` \xB1 ${sci(f.seIntercept)}` : ""}`],
      ["Points", String(f.n)]
    ];
    kvGrid(root, stats);
    if (c2.unknowns.length) {
      simpleTable(
        root,
        [["Sample", false], [c2.yLabel, true], [c2.xLabel, true]],
        c2.unknowns.map((u) => [u.label, String(u.y), (td) => {
          td.createSpan({ cls: "chem-nb-strong", text: u.x !== void 0 ? sig(u.x, 4) : "\u2014" });
          if (u.outside) td.createSpan({ cls: "chem-nb-flag", text: " outside the standards" });
        }])
      );
    }
  }
  errorBox(root, c2.messages);
}
function renderScanRate(source, el) {
  const root = blockRoot(el, "scanrate");
  const r = parseScanRates(source);
  if (r.series.length === 0 && r.v.length === 0) {
    hint(root, "Scan-rate study: add one row per scan rate under the header, e.g. `100 | 20.4 | -19.8` (mV/s | \xB5A | \xB5A).");
    return;
  }
  if (r.series.length) {
    const sqrtV = r.v.map(Math.sqrt);
    let maxAbs = 0;
    for (const s of r.series) for (const v of s.ip) if (Number.isFinite(v)) maxAbs = Math.max(maxAbs, Math.abs(v));
    const unit = currentUnit(maxAbs, false);
    const series = [];
    r.series.forEach((s, k) => {
      series.push({ label: s.label, x: sqrtV, y: s.ip.map((v) => v * unit.factor), kind: "scatter", slot: k });
      if (s.fit) {
        const xs = [0, Math.max(...sqrtV)];
        series.push({ label: `${s.label} fit`, x: xs, y: xs.map((x) => (s.fit.slope * x + s.fit.intercept) * unit.factor), slot: k, quiet: true, dashed: true });
      }
    });
    renderChart(root, series, { xLabel: "v^\xBD ((V/s)^\xBD)", yLabel: `ip (${unit.label})`, height: 320 });
    simpleTable(
      root,
      [["", false], ["Slope (A/(V/s)^\xBD)", true], ["R\xB2", true], ["log\u2013log slope", true], ["D (cm\xB2/s)", true]],
      r.series.map((s, k) => [
        (td) => {
          td.createSpan({ cls: `chem-nb-key chem-nb-s${k % 8 + 1}` });
          td.appendText(s.label);
        },
        s.fit ? s.fit.slope.toExponential(3) : "",
        s.fit ? s.fit.r2.toFixed(4) : "",
        s.logFit ? s.logFit.slope.toFixed(2) : "",
        (td) => {
          if (s.D !== void 0) td.createSpan({ cls: "chem-nb-strong", text: s.D.toExponential(2) });
        }
      ])
    );
    root.createDiv({
      cls: "chem-nb-muted chem-nb-note",
      text: `Randles\u2013\u0160ev\u010D\xEDk, ${r.temperature.toFixed(0)} K, n = ${r.n}${r.area ? `, A = ${r.area} cm\xB2` : ""}${r.conc ? `, C = ${sig(r.conc * 1e6)} mM` : ""}${r.origin ? ", fit through the origin" : ""}. A log\u2013log slope near 0.5 means a freely diffusing species; near 1, one adsorbed on the electrode.`
    });
  }
  errorBox(root, r.messages);
}
async function renderCa(app, source, el, sourcePath) {
  const root = blockRoot(el, "ca");
  const o = parseSeriesOptions(source);
  const warnings = [...o.messages];
  const spec = o.traces[0];
  if (!spec) {
    errorBox(root, warnings);
    return;
  }
  let x, y, xHeader, yHeader;
  if (spec.file) {
    const file = resolveFile(app, spec.file, sourcePath);
    if (!file) {
      errorBox(root, [...warnings, `file not found: ${spec.file}`]);
      return;
    }
    const cols = parseColumns(await app.vault.cachedRead(file), spec.x ?? "time", spec.y ?? "current");
    warnings.push(...cols.warnings.filter((w) => !/not found; using column/.test(w)).map((w) => `${file.name}: ${w}`));
    ({ x, y, xHeader, yHeader } = cols);
  } else ({ x, y } = inlineColumns(spec.data));
  if (x.length < 2) {
    errorBox(root, [...warnings, "need at least two time\u2013current points"]);
    return;
  }
  const tf = timeFactor(spec.xUnit) ?? timeFactor(xHeader) ?? 1;
  let cf = currentFactor(spec.yUnit) ?? currentFactor(yHeader);
  if (cf === void 0) {
    const qf = chargeFactor(yHeader);
    if (qf !== void 0) warnings.push("the y column looks like charge; pick the current column with y:");
    cf = 1;
    if (!spec.yUnit) warnings.push("current unit not in the header; assuming A (set y_unit: mA if needed)");
  }
  const t = x.map((v) => v * tf);
  const i = y.map((v) => v * cf * (spec.scale ?? 1));
  const q = cumulative(t, i);
  const Q = trapezoid(t, i);
  const duration = t[t.length - 1] - t[0];
  let maxAbs = 0;
  for (const v of i) maxAbs = Math.max(maxAbs, Math.abs(v));
  const unit = currentUnit(maxAbs, false);
  const useMin = duration > 600;
  const tPlot = t.map((v) => useMin ? (v - t[0]) / 60 : v - t[0]);
  renderChart(root, [{ label: spec.label ?? "current", x: tPlot, y: i.map((v) => v * unit.factor) }], {
    title: o.title,
    xLabel: `t (${useMin ? "min" : "s"})`,
    yLabel: `i (${unit.label})`,
    height: 300,
    legend: false
  });
  const qMax = Math.max(...q.map(Math.abs));
  const qUnit = qMax >= 1 ? { f: 1, l: "C" } : { f: 1e3, l: "mC" };
  renderChart(root, [{ label: "charge", x: tPlot, y: Array.from(q, (v) => Math.abs(v) * qUnit.f), slot: 1 }], {
    xLabel: `t (${useMin ? "min" : "s"})`,
    yLabel: `|Q| (${qUnit.l})`,
    height: 220,
    legend: false
  });
  const rows = [
    ["Charge passed", `${formatCharge(Math.abs(Q))}${Q < 0 ? " (reductive)" : ""}`],
    ["Electrons", formatAmount(Math.abs(Q) / FARADAY)],
    ["Duration", useMin ? `${sig(duration / 60)} min` : `${sig(duration)} s`],
    ["Mean current", `${fmtNum(Q / duration * unit.factor, 2)} ${unit.label}`]
  ];
  if (o.substrateMol !== void 0) {
    const perSub = Math.abs(Q) / FARADAY / o.substrateMol;
    rows.push(["Per substrate", `${sig(perSub)} F/mol${o.substrateElectrons ? ` (${sig(100 * perSub / o.substrateElectrons)}% of the ${o.substrateElectrons} e\u207B needed)` : ""}`]);
  }
  kvGrid(root, rows);
  if (spec.file) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Data: ${spec.file}. Charge by the trapezoid rule; put \`file: ${spec.file}\` in a faradaic block to use it there.` });
  errorBox(root, warnings);
}
async function renderPlot(app, source, el, sourcePath) {
  const root = blockRoot(el, "plot");
  const o = parseSeriesOptions(source);
  const warnings = [...o.messages];
  const series = [];
  const peakRows = [];
  const markers = [];
  let k = 0;
  let headerX, headerY;
  for (const spec of o.traces) {
    let x, y;
    let label = spec.label;
    if (spec.file) {
      const file = resolveFile(app, spec.file, sourcePath);
      if (!file) {
        warnings.push(`file not found: ${spec.file}`);
        continue;
      }
      const cols = parseColumns(await app.vault.cachedRead(file), spec.x, spec.y);
      warnings.push(...cols.warnings.map((w) => `${file.name}: ${w}`));
      ({ x, y } = cols);
      headerX ?? (headerX = cols.xHeader);
      headerY ?? (headerY = cols.yHeader);
      label ?? (label = file.basename);
    } else {
      ({ x, y } = inlineColumns(spec.data));
      label ?? (label = `series ${k + 1}`);
    }
    if (x.length === 0) continue;
    if (spec.scale !== void 0) y = y.map((v) => v * spec.scale);
    if (o.xmin !== void 0 || o.xmax !== void 0) {
      const keep = x.map((v) => (o.xmin === void 0 || v >= o.xmin) && (o.xmax === void 0 || v <= o.xmax));
      x = x.filter((_, j) => keep[j]);
      y = y.filter((_, j) => keep[j]);
    }
    if (o.normalize && y.length) {
      const max = Math.max(...y.map(Math.abs)) || 1;
      y = y.map((v) => v / max);
    }
    if (o.offset) y = y.map((v) => v + k * o.offset);
    series.push({ label, x, y, slot: k, kind: o.kind });
    if (o.peaks > 0) {
      for (const j of localMaxima(x, y, o.peaks)) {
        peakRows.push({ label, slot: k, x: x[j], y: y[j] });
        markers.push({ x: x[j], y: y[j], slot: k, label: sig(x[j], 4) });
      }
    }
    k++;
  }
  if (series.length === 0) {
    errorBox(root, warnings);
    return;
  }
  renderChart(root, series, {
    title: o.title,
    xLabel: o.xLabel ?? headerX ?? "x",
    yLabel: o.yLabel ?? (o.normalize ? "normalized" : headerY ?? "y"),
    reverseX: o.reverse,
    markers,
    zeroLine: false
  });
  if (peakRows.length) {
    const eps = o.conc && o.path && !o.normalize && !o.offset;
    simpleTable(
      root,
      [["", false], [o.xLabel ?? headerX ?? "x", true], [o.yLabel ?? headerY ?? "y", true], ...eps ? [["\u03B5 (M\u207B\xB9 cm\u207B\xB9)", true]] : []],
      peakRows.map((p) => [
        (td) => {
          td.createSpan({ cls: `chem-nb-key chem-nb-s${p.slot % 8 + 1}` });
          td.appendText(p.label);
        },
        sig(p.x, 4),
        sig(p.y, 3),
        ...eps ? [Number((p.y / (o.conc * o.path)).toPrecision(3)).toLocaleString("en-US")] : []
      ])
    );
    if (eps) root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `\u03B5 = A/(c\xB7l) with c = ${sig(o.conc * 1e6)} \xB5M, l = ${o.path} cm.` });
  }
  errorBox(root, warnings);
}

// src/blocks/reagents.ts
var ROLES = [
  "limiting",
  "substrate",
  "reagent",
  "catalyst",
  "precatalyst",
  "ligand",
  "additive",
  "base",
  "acid",
  "oxidant",
  "reductant",
  "electrolyte",
  "standard",
  "solvent",
  "product"
];
var ROLE_ALIASES = {
  lr: "limiting",
  sm: "substrate",
  "starting material": "substrate",
  cat: "catalyst",
  "cat.": "catalyst",
  "internal standard": "standard",
  std: "standard",
  "int. std.": "standard",
  solv: "solvent",
  "co-solvent": "solvent",
  cosolvent: "solvent",
  prod: "product"
};
var REAGENT_KINDS = [
  "mass",
  "volume",
  "amount",
  "equiv",
  "molarity",
  "density",
  "molarMass",
  "fraction"
];
function roleOf(cell) {
  const c2 = cell.trim().toLowerCase();
  if (ROLES.includes(c2)) return c2;
  return ROLE_ALIASES[c2];
}
function newRow(line, name) {
  return { line, name, role: "reagent", mwFromFormula: false, purity: 1, isSolution: false, filled: [], notes: [], errors: [] };
}
function applyQuantity(row, q, cell) {
  switch (q.kind) {
    case "mass":
      row.givenMass = q.value;
      break;
    case "volume":
      row.givenVolume = q.value;
      break;
    case "amount":
      row.givenMol = q.value;
      break;
    case "equiv":
      row.givenEquiv = q.value;
      break;
    case "molarity":
      row.molarity = q.value;
      break;
    case "density":
      row.density = q.value;
      break;
    case "molarMass":
      row.mw = q.value;
      row.mwFromFormula = false;
      break;
    case "fraction":
      if (q.value <= 0 || q.value > 1) row.errors.push(`purity "${cell}" must be between 0 and 100%`);
      else row.purity = q.value;
      break;
  }
  if (q.rest) row.notes.push(q.rest);
}
function applyFormula(row, text) {
  try {
    const parsed = parseFormula(text);
    row.formula = hillFormula(parsed.counts);
    if (row.mw === void 0 || row.mwFromFormula) {
      row.mw = molarMass(parsed.counts);
      row.mwFromFormula = true;
    }
    return true;
  } catch (e) {
    row.errors.push(`formula "${text}": ${e.message}`);
    return false;
  }
}
var KEYED = {
  formula: "formula",
  mw: ["molarMass"],
  "molar mass": ["molarMass"],
  equiv: ["equiv"],
  eq: ["equiv"],
  density: ["density"],
  d: ["density"],
  conc: ["molarity"],
  concentration: ["molarity"],
  purity: ["fraction"],
  mass: ["mass"],
  volume: ["volume"],
  amount: ["amount", "mass", "volume"],
  role: "role",
  note: "note",
  notes: "note",
  name: "name"
};
function applyCell(row, raw) {
  const cell = raw.trim();
  if (!cell) return;
  const kv = /^([A-Za-z][A-Za-z ]*?)\s*[:=]\s*(.*)$/.exec(cell);
  if (kv && KEYED[kv[1].toLowerCase()]) {
    const key = KEYED[kv[1].toLowerCase()];
    const value = kv[2].trim();
    if (key === "formula") applyFormula(row, value);
    else if (key === "role") {
      const r = roleOf(value);
      if (r) row.role = r;
      else row.errors.push(`unknown role "${value}"`);
    } else if (key === "note") row.notes.push(value);
    else if (key === "name") row.name = value;
    else {
      const q2 = parseQuantity(value, key) ?? (/^[\d.]+$/.test(value) ? { value: parseFloat(value), kind: key[0], rest: "" } : void 0);
      if (q2) applyQuantity(row, q2, cell);
      else row.errors.push(`could not read "${cell}"`);
    }
    return;
  }
  const q = parseQuantity(cell, REAGENT_KINDS);
  if (q) {
    applyQuantity(row, q, cell);
    return;
  }
  const role = roleOf(cell);
  if (role) {
    row.role = role;
    return;
  }
  if (/^[A-Z([{]/.test(cell) && !/\s/.test(cell) && tryParseFormula(cell)) {
    applyFormula(row, cell);
    return;
  }
  row.notes.push(cell);
}
function nameAsFormula(row) {
  if (row.formula || row.mw !== void 0) return;
  const name = row.name.trim();
  if (!name || /\s/.test(name) || /^[A-Z]\d*$/.test(name)) return;
  const parsed = tryParseFormula(name);
  if (parsed) {
    row.formula = hillFormula(parsed.counts);
    row.mw = molarMass(parsed.counts);
    row.mwFromFormula = true;
  }
}
function molFromGiven(row) {
  if (row.givenMol !== void 0) return row.givenMol;
  if (row.givenVolume !== void 0 && row.molarity !== void 0) return row.givenVolume * row.molarity;
  if (row.givenMass !== void 0) {
    if (row.mw === void 0) {
      row.errors.push("needs a formula or g/mol to turn the mass into mmol");
      return void 0;
    }
    return row.givenMass * row.purity / row.mw;
  }
  if (row.givenVolume !== void 0) {
    if (row.density === void 0) {
      if (row.role !== "solvent") row.errors.push("needs a density (g/mL) or concentration (M) to turn the volume into mmol");
      return void 0;
    }
    if (row.mw === void 0) {
      row.errors.push("needs a formula or g/mol to turn the volume into mmol");
      return void 0;
    }
    return row.givenVolume * 1e3 * row.density * row.purity / row.mw;
  }
  return void 0;
}
function fillFromMol(row, mol) {
  row.mol = mol;
  if (row.molarity !== void 0) {
    row.isSolution = true;
    row.volume = row.givenVolume ?? mol / row.molarity;
    if (row.mw !== void 0) row.mass = mol * row.mw;
    return;
  }
  if (row.mw !== void 0) {
    row.mass = row.givenMass ?? mol * row.mw / row.purity;
    if (row.density !== void 0) row.volume = row.givenVolume ?? row.mass / row.density / 1e3;
  } else if (row.givenVolume !== void 0) {
    row.volume = row.givenVolume;
  }
}
function fillFromSources(row, lookup) {
  const name = row.name.replace(/^\[\[|\]\]$/g, "").split("|").pop().trim();
  if (row.name.startsWith("[[")) row.name = name;
  const info = lookup?.(name);
  if (info) {
    row.note = info.source ?? name;
    if (!row.formula && row.mw === void 0 && info.formula) {
      const f = tryParseFormula(info.formula);
      if (f) {
        row.formula = hillFormula(f.counts);
        row.mw = info.mw ?? molarMass(f.counts);
        row.mwFromFormula = info.mw === void 0;
        row.filled.push("formula");
      }
    }
    if (row.mw === void 0 && info.mw !== void 0) {
      row.mw = info.mw;
      row.filled.push("MW");
    }
    if (row.density === void 0 && row.molarity === void 0 && info.density !== void 0) {
      row.density = info.density;
      row.filled.push("density");
    }
    if (row.molarity === void 0 && row.density === void 0 && info.molarity !== void 0) {
      row.molarity = info.molarity;
      row.filled.push("concentration");
    }
  }
  if (row.role === "solvent") return;
  const liquid = findLiquid(name);
  if (!liquid) return;
  if (!row.formula && row.mw === void 0) {
    const f = tryParseFormula(liquid.formula);
    if (f) {
      row.formula = hillFormula(f.counts);
      row.mw = molarMass(f.counts);
      row.mwFromFormula = true;
      row.filled.push("formula");
    }
  }
  if (row.density === void 0 && row.molarity === void 0 && row.givenMass === void 0 && row.givenMol === void 0) {
    row.density = liquid.density;
    row.filled.push("density");
  }
}
function parseReagents(source, lookup) {
  const table = { rows: [], messages: [] };
  let scaleText;
  let volumeText2;
  const lines2 = source.split(/\r?\n/);
  lines2.forEach((rawLine, i) => {
    const line = rawLine.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) return;
    const trimmed = line.replace(/^\|/, "").replace(/\|$/, "").trim();
    if (/^[-:| ]+$/.test(trimmed)) return;
    const top = /^(scale|volume|total volume)\s*[:=]\s*(.+)$/i.exec(trimmed);
    if (top && !trimmed.includes("|")) {
      if (top[1].toLowerCase() === "scale") scaleText = top[2];
      else volumeText2 = top[2];
      return;
    }
    const cells2 = trimmed.split("|");
    const row = newRow(i + 1, cells2[0].trim());
    for (const cell of cells2.slice(1)) applyCell(row, cell);
    nameAsFormula(row);
    fillFromSources(row, lookup);
    table.rows.push(row);
  });
  if (scaleText) {
    const q = parseQuantity(scaleText, ["amount"]);
    if (q) {
      table.scaleMol = q.value;
      table.scaleFrom = "scale line";
    } else table.messages.push(`scale "${scaleText}" should be an amount such as 0.50 mmol`);
  }
  const candidates = table.rows.filter((r) => r.role !== "solvent" && r.role !== "product");
  const givenMol = /* @__PURE__ */ new Map();
  for (const row of table.rows) givenMol.set(row, molFromGiven(row));
  let anchor;
  if (table.scaleMol === void 0) {
    const hasAmount = (r) => givenMol.get(r) !== void 0;
    const minor = ["catalyst", "precatalyst", "ligand", "additive", "standard", "electrolyte"];
    anchor = candidates.find((r) => r.role === "limiting" && hasAmount(r)) ?? candidates.find((r) => hasAmount(r) && !minor.includes(r.role) && (r.givenEquiv ?? 1) === 1) ?? candidates.find((r) => hasAmount(r) && r.givenEquiv !== void 0 && r.givenEquiv > 0);
    if (anchor) {
      table.scaleMol = givenMol.get(anchor) / (anchor.givenEquiv ?? 1);
      table.scaleFrom = anchor.name;
    }
  }
  for (const row of table.rows) {
    const mol = givenMol.get(row);
    if (row.role === "solvent") {
      if (row.givenVolume !== void 0) row.volume = row.givenVolume;
      if (row.givenMass !== void 0) row.mass = row.givenMass;
      if (mol !== void 0) row.mol = mol;
      continue;
    }
    if (row.role === "product") {
      const equiv = row.givenEquiv ?? 1;
      row.equiv = equiv;
      if (table.scaleMol !== void 0 && row.mw !== void 0) {
        const theoMol = table.scaleMol * equiv;
        row.theoreticalMass = theoMol * row.mw;
        if (mol !== void 0) {
          row.mol = mol;
          row.mass = row.givenMass;
          row.yieldPct = 100 * mol / theoMol;
        } else {
          row.mol = theoMol;
        }
      } else if (row.mw === void 0) {
        row.errors.push("needs a formula or g/mol for the theoretical yield");
      }
      continue;
    }
    if (mol !== void 0) {
      fillFromMol(row, mol);
      if (table.scaleMol !== void 0) row.equiv = mol / table.scaleMol;
      if (row.givenEquiv !== void 0 && row !== anchor && row.equiv !== void 0) {
        if (Math.abs(row.equiv - row.givenEquiv) / row.givenEquiv > 0.02) {
          row.notes.push(`amount is ${row.equiv.toFixed(2)} equiv, not ${row.givenEquiv}`);
        }
      }
    } else if (row.givenEquiv !== void 0) {
      row.equiv = row.givenEquiv;
      if (table.scaleMol !== void 0) fillFromMol(row, row.givenEquiv * table.scaleMol);
    } else if (row.mw !== void 0 || row.formula) {
    } else if (row.notes.length === 0 && row.errors.length === 0) {
      row.errors.push("give equiv, mol%, or an amount (mg, mL, mmol)");
    }
    if (row.mol !== void 0 && row.mw === void 0 && !row.isSolution && row.givenVolume === void 0) {
      row.errors.push("needs a formula or g/mol for the mass");
    }
  }
  if (table.scaleMol === void 0 && table.rows.some((r) => r.givenEquiv !== void 0)) {
    table.messages.push("Add a line `scale: 0.50 mmol`, or give the limiting reagent an amount (mg, mL or mmol).");
  }
  let solventVolume = 0;
  for (const r of table.rows) if (r.role === "solvent" && r.volume !== void 0) solventVolume += r.volume;
  if (volumeText2) {
    const q = parseQuantity(volumeText2, ["volume"]);
    if (q) solventVolume = q.value;
    else table.messages.push(`volume "${volumeText2}" should be a volume such as 5 mL`);
  }
  if (solventVolume > 0) {
    table.solventVolume = solventVolume;
    if (table.scaleMol !== void 0) table.concentration = table.scaleMol / solventVolume;
  }
  return table;
}

// src/ui/render-reagents.ts
var NO_EQUIV_ROLES = /* @__PURE__ */ new Set(["solvent", "product"]);
function mwText(r) {
  return r.mw === void 0 ? "" : formatMolarMass(r.mw);
}
function equivText(r) {
  return r.equiv === void 0 || NO_EQUIV_ROLES.has(r.role) ? "" : formatEquiv(r.equiv);
}
function mmolText(r) {
  return r.mol === void 0 || r.role === "solvent" ? "" : formatMmol(r.mol);
}
function massText(r) {
  if (r.role === "product") return r.mass !== void 0 ? formatMass(r.mass) : "";
  return r.mass === void 0 ? "" : formatMass(r.mass);
}
function volumeText(r) {
  return r.volume === void 0 ? "" : formatVolume(r.volume);
}
function noteText(r) {
  const notes = [...r.notes];
  if (r.purity < 1) notes.unshift(`${sig(r.purity * 100)} wt%`);
  if (r.molarity !== void 0) notes.unshift(`${sig(r.molarity)} M`);
  if (r.density !== void 0) notes.unshift(`${r.density} g/mL${r.filled.includes("density") ? "*" : ""}`);
  if (r.role === "product" && r.theoreticalMass !== void 0) {
    notes.unshift(`theor. ${formatMass(r.theoreticalMass)}`);
    if (r.yieldPct !== void 0) notes.unshift(`yield ${r.yieldPct.toFixed(0)}%`);
  }
  return notes.join("; ");
}
function reagentsMarkdown(t) {
  const head = "| Reagent | MW (g/mol) | equiv | mmol | Mass | Volume | Notes |\n|---|---:|---:|---:|---:|---:|---|";
  const rows = t.rows.map((r) => {
    const name = r.formula && r.formula !== r.name ? `${r.name} (${r.formula})` : r.name;
    return `| ${[name, mwText(r), equivText(r), mmolText(r), massText(r), volumeText(r), noteText(r)].map((c2) => c2.replace(/\|/g, "\\|")).join(" | ")} |`;
  });
  return [head, ...rows].join("\n");
}
function renderReagents(source, el, ctx = {}) {
  const root = blockRoot(el, "reagents");
  const t = parseReagents(source, ctx.lookup);
  if (t.rows.length === 0) {
    errorBox(root, ["Add one line per reagent, e.g. `bpy | 1.05 equiv`, and a line `scale: 0.50 mmol`."]);
    return;
  }
  const wrap = root.createDiv({ cls: "chem-nb-table-wrap" });
  const table = wrap.createEl("table", { cls: "chem-nb-table" });
  const headRow = table.createEl("thead").createEl("tr");
  const heads = [
    ["Reagent", false],
    ["MW", true],
    ["equiv", true],
    ["mmol", true],
    ["Mass", true],
    ["Volume", true],
    ["Notes", false]
  ];
  for (const [h, num2] of heads) headRow.createEl("th", { text: h, cls: num2 ? "chem-nb-num" : "" });
  const body = table.createEl("tbody");
  for (const r of t.rows) {
    const tr = body.createEl("tr", { cls: `chem-nb-role-${r.role}` });
    const nameCell = tr.createEl("td", { cls: "chem-nb-name" });
    if (r.note && ctx.link) ctx.link(nameCell, r.note, r.name);
    else nameCell.createSpan({ text: r.name });
    if (r.role !== "reagent") nameCell.createSpan({ cls: "chem-nb-chip", text: r.role });
    if (r.formula && r.formula !== r.name) {
      const f = nameCell.createDiv({ cls: "chem-nb-sub" });
      appendFormula(f, r.formula);
    }
    for (const e of r.errors) nameCell.createDiv({ cls: "chem-nb-row-error", text: e });
    tr.createEl("td", { cls: "chem-nb-num", text: mwText(r) });
    tr.createEl("td", { cls: "chem-nb-num", text: equivText(r) });
    tr.createEl("td", { cls: "chem-nb-num", text: mmolText(r) });
    const massCell = tr.createEl("td", { cls: "chem-nb-num", text: massText(r) });
    if (r.isSolution && r.mass !== void 0) {
      massCell.addClass("chem-nb-muted");
      massCell.setAttr("title", "Mass of the dissolved compound in that volume of solution");
    }
    tr.createEl("td", { cls: "chem-nb-num", text: volumeText(r) });
    tr.createEl("td", { cls: "chem-nb-notes", text: noteText(r) });
  }
  const foot = root.createDiv({ cls: "chem-nb-foot" });
  const facts = [];
  if (t.scaleMol !== void 0) facts.push(`Scale ${formatAmount(t.scaleMol)} (1.00 equiv${t.scaleFrom && t.scaleFrom !== "scale line" ? ` = ${t.scaleFrom}` : ""})`);
  if (t.concentration !== void 0) facts.push(`${sig(t.concentration)} M in ${formatVolume(t.solventVolume)}`);
  foot.createSpan({ text: facts.join(" \xB7 ") });
  copyButton(foot, "Copy table", () => reagentsMarkdown(t));
  if (t.rows.some((r) => r.filled.length > 0)) {
    const filled = t.rows.filter((r) => r.filled.length > 0).map((r) => `${r.name}: ${r.filled.join(", ")} from ${r.note ? `the note ${r.note}` : "the built-in liquids list"}`);
    root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: `Filled in (* in the notes): ${filled.join("; ")}. Write a value in the row to override it.` });
  }
  if (ctx.hazards) {
    const codes = t.rows.flatMap((r) => r.note ? ctx.hazards(r.note) : []);
    if (codes.length) {
      const s = summarizeHazards(codes);
      const box = root.createDiv({ cls: "chem-nb-ghs-row chem-nb-ghs-small" });
      for (const p of s.pictograms) ctx.pictogram?.(box, p);
      if (s.signal) box.createSpan({ cls: `chem-nb-signal chem-nb-signal-${s.signal.toLowerCase()}`, text: s.signal });
      box.createSpan({ cls: "chem-nb-muted", text: ` ${s.codes.join(", ")} (from the compound notes)` });
    }
  }
  errorBox(root, t.messages);
}

// src/blocks/screen.ts
function parseScreen(source) {
  const t = { headers: [], rows: [], outcomeCol: -1, values: [], higherIsBetter: true, referenceRow: 0, changed: [], messages: [] };
  let outcome;
  let reference;
  for (const { text } of blockLines(source)) {
    if (isSeparatorRow(text)) continue;
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (kv.key === "outcome" || kv.key === "result" || kv.key === "metric") outcome = kv.value;
      else if (kv.key === "best") t.higherIsBetter = !/^(low|min|lowest|smaller)/i.test(kv.value);
      else if (kv.key === "reference" || kv.key === "ref" || kv.key === "standard") reference = kv.value;
      else t.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    if (t.headers.length === 0) t.headers = parts;
    else t.rows.push(parts);
  }
  if (t.rows.length === 0) {
    t.messages.push("Add a header row (entry | condition | \u2026 | yield (%)) and one row per entry.");
    return t;
  }
  const width = Math.max(t.headers.length, ...t.rows.map((r) => r.length));
  while (t.headers.length < width) t.headers.push("");
  for (const r of t.rows) while (r.length < width) r.push("");
  const numeric = (c2) => t.rows.filter((r) => num(r[c2].replace(/%$/, "")) !== void 0).length >= Math.max(1, t.rows.length / 2);
  if (outcome) {
    const idx = /^\d+$/.test(outcome) ? parseInt(outcome, 10) - 1 : t.headers.findIndex((h) => h.toLowerCase().includes(outcome.toLowerCase()));
    if (idx >= 0 && idx < width) t.outcomeCol = idx;
    else t.messages.push(`outcome column "${outcome}" not found`);
  }
  if (t.outcomeCol < 0) {
    for (let c2 = width - 1; c2 > 0; c2--) if (numeric(c2)) {
      t.outcomeCol = c2;
      break;
    }
  }
  t.values = t.rows.map((r) => t.outcomeCol >= 0 ? num(r[t.outcomeCol].replace(/%$/, "").replace(/^[<>~≈]/, "")) : void 0);
  let best;
  t.values.forEach((v, i) => {
    if (v === void 0) return;
    if (best === void 0 || (t.higherIsBetter ? v > t.values[best] : v < t.values[best])) best = i;
  });
  t.best = best;
  if (reference) {
    const idx = t.rows.findIndex((r) => r[0] === reference);
    if (idx >= 0) t.referenceRow = idx;
    else t.messages.push(`reference entry "${reference}" not found`);
  }
  const ref = t.rows[t.referenceRow];
  t.changed = t.rows.map((r, i) => r.map((cell, c2) => i !== t.referenceRow && c2 !== 0 && c2 !== t.outcomeCol && cell !== ref[c2]));
  return t;
}
function screenMarkdown(t) {
  const esc = (s) => s.replace(/\|/g, "\\|");
  const head = `| ${t.headers.map(esc).join(" | ")} |`;
  const sep = `|${t.headers.map((_, c2) => c2 === t.outcomeCol ? "---:" : "---").join("|")}|`;
  const body = t.rows.map((r, i) => `| ${r.map((c2, k) => i === t.best && k === t.outcomeCol ? `**${esc(c2)}**` : esc(c2)).join(" | ")} |`);
  return [head, sep, ...body].join("\n");
}

// src/ui/render-screen.ts
function renderScreen(source, el) {
  const root = blockRoot(el, "screen");
  const t = parseScreen(source);
  if (t.rows.length === 0) {
    errorBox(root, t.messages);
    return;
  }
  const max = Math.max(0, ...t.values.filter((v) => v !== void 0));
  const wrap = root.createDiv({ cls: "chem-nb-table-wrap" });
  const table = wrap.createEl("table", { cls: "chem-nb-table chem-nb-screen" });
  const hr = table.createEl("thead").createEl("tr");
  t.headers.forEach((h, c2) => hr.createEl("th", { text: h, cls: c2 === t.outcomeCol ? "chem-nb-num" : "" }));
  if (t.outcomeCol >= 0) hr.createEl("th", { text: "" });
  const tb = table.createEl("tbody");
  t.rows.forEach((r, i) => {
    const tr = tb.createEl("tr", { cls: i === t.best ? "chem-nb-best" : i === t.referenceRow ? "chem-nb-ref" : "" });
    r.forEach((cell, c2) => {
      const td = tr.createEl("td", { text: cell, cls: c2 === t.outcomeCol ? "chem-nb-num chem-nb-strong" : "" });
      if (t.changed[i]?.[c2]) td.addClass("chem-nb-changed");
      if (c2 === 0 && i === t.best) td.createSpan({ cls: "chem-nb-chip", text: "best" });
      if (c2 === 0 && i === t.referenceRow && t.rows.length > 1) td.createSpan({ cls: "chem-nb-chip chem-nb-chip-muted", text: "ref." });
    });
    if (t.outcomeCol >= 0) {
      const td = tr.createEl("td", { cls: "chem-nb-bar-cell" });
      const v = t.values[i];
      if (v !== void 0 && max > 0) {
        const bar = td.createDiv({ cls: `chem-nb-bar${i === t.best ? " chem-nb-bar-best" : ""}` });
        bar.style.width = `${Math.max(0, 100 * v / max)}%`;
      }
    }
  });
  const foot = root.createDiv({ cls: "chem-nb-foot" });
  const best = t.best !== void 0 ? t.rows[t.best] : void 0;
  foot.createSpan({
    text: best ? `Best: entry ${best[0]} (${t.headers[t.outcomeCol] || "outcome"} ${best[t.outcomeCol]}). Highlighted cells differ from entry ${t.rows[t.referenceRow][0]}.` : "No numeric outcome column found."
  });
  copyButton(foot, "Copy table", () => screenMarkdown(t));
  errorBox(root, t.messages);
  void num;
}

// src/ui/render-structure.ts
var import_obsidian10 = require("obsidian");
function loadingNote(root) {
  return root.createDiv({ cls: "chem-nb-muted chem-nb-note", text: "Drawing with RDKit\u2026" });
}
async function renderSmiles(source, el, ctx) {
  const root = blockRoot(el, "smiles");
  const wait = loadingNote(root);
  let rd;
  try {
    rd = await getRdkit(ctx.app, ctx.pluginDir);
  } catch (e) {
    wait.remove();
    errorBox(root, [`Could not load RDKit from the plugin folder: ${e.message}`]);
    return;
  }
  wait.remove();
  const items = [];
  const messages = [];
  let width = 320, height = 220, highlight, details = true;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["width", "height", "highlight", "file", "details", "name", "label", "smiles"].includes(kv.key)) {
      if (kv.key === "width") width = num(kv.value) ?? width;
      else if (kv.key === "height") height = num(kv.value) ?? height;
      else if (kv.key === "highlight") highlight = kv.value;
      else if (kv.key === "details") details = !/^(false|no|off)$/i.test(kv.value);
      else if (kv.key === "name" || kv.key === "label") {
        if (items.length) items[items.length - 1].label = kv.value;
      } else if (kv.key === "smiles") items.push({ input: kv.value });
      else {
        const link = kv.value.replace(/^\[\[(.*)\]\]$/, "$1");
        const file = resolveFile(ctx.app, link, ctx.sourcePath);
        if (!file) messages.push(`file not found: ${link}`);
        else {
          const text2 = await ctx.app.vault.cachedRead(file);
          const records = text2.split(/^\$\$\$\$\s*$/m).filter((r) => r.trim());
          for (const r of /\.smi$/i.test(file.name) ? text2.split(/\r?\n/).filter(Boolean) : records) items.push({ input: r, label: file.basename });
        }
      }
      continue;
    }
    const parts = cells(text);
    items.push({ input: parts[0], label: parts[1] });
  }
  if (items.length === 0) {
    const file = ctx.app.vault.getAbstractFileByPath(ctx.sourcePath);
    const fm = file instanceof import_obsidian10.TFile ? ctx.app.metadataCache.getFileCache(file)?.frontmatter : void 0;
    if (typeof fm?.smiles === "string" && fm.smiles.trim()) items.push({ input: fm.smiles.trim() });
  }
  if (items.length === 0) {
    hint(root, "Structure: write a SMILES string, e.g. `CC(=O)c1ccccc1`, or `file: Data/structure.mol`, or fill the note's `smiles` property.");
    errorBox(root, messages);
    return;
  }
  const q = highlight ? rd.get_qmol(highlight) : null;
  if (highlight && !q) messages.push(`highlight: "${highlight}" is not valid SMARTS`);
  const grid = root.createDiv({ cls: items.length > 1 ? "chem-nb-mol-grid" : "" });
  for (const item of items) {
    const card = grid.createDiv({ cls: "chem-nb-mol-card" });
    let mol;
    try {
      mol = readMol(rd, item.input);
    } catch (e) {
      errorBox(card, [e.message]);
      continue;
    }
    try {
      let hl;
      if (q) {
        const m = JSON.parse(mol.get_substruct_match(q));
        if (m.atoms?.length) hl = { atoms: m.atoms, bonds: m.bonds ?? [] };
      }
      drawMol(card, mol, { width, height, highlight: hl });
      if (item.label) card.createDiv({ cls: "chem-nb-mol-label", text: item.label });
      if (details) {
        const info = molInfo(rd, mol);
        kvGrid(card, [
          ["Formula", (c2) => appendFormula(c2, info.formula)],
          ["MW", `${formatMolarMass(info.mw)} g/mol`],
          ["Exact mass", info.exact.toFixed(4)],
          ...info.inchikey ? [["InChIKey", info.inchikey]] : []
        ]);
        const foot = card.createDiv({ cls: "chem-nb-foot" });
        foot.createSpan({ cls: "chem-nb-muted chem-nb-smiles-text", text: info.smiles });
        copyButton(foot, "SMILES", () => info.smiles);
        if (info.inchi) copyButton(foot, "InChI", () => info.inchi);
        copyButton(foot, "Molfile", () => mol.get_molblock());
      }
    } finally {
      mol.delete();
    }
  }
  q?.delete();
  errorBox(root, messages);
}
async function renderScheme(source, el, ctx) {
  const root = blockRoot(el, "scheme");
  const wait = loadingNote(root);
  let rd;
  try {
    rd = await getRdkit(ctx.app, ctx.pluginDir);
  } catch (e) {
    wait.remove();
    errorBox(root, [`Could not load RDKit from the plugin folder: ${e.message}`]);
    return;
  }
  wait.remove();
  const messages = [];
  const steps = [];
  let labels = [];
  let title;
  let size = 150;
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && ["above", "below", "conditions", "labels", "title", "size", "yield"].includes(kv.key)) {
      const last = steps[steps.length - 1];
      if (kv.key === "labels") labels = cells(kv.value);
      else if (kv.key === "title") title = kv.value;
      else if (kv.key === "size") size = num(kv.value) ?? size;
      else if (!last) messages.push(`${kv.key}: goes after the reaction line`);
      else if (kv.key === "above" || kv.key === "conditions") last.above = kv.value;
      else if (kv.key === "yield") last.below = [last.below, kv.value].filter(Boolean).join(", ");
      else last.below = kv.value;
      continue;
    }
    const arrow2 = /^(?:->|→|>>)\s*(.+)$/.exec(text);
    if (arrow2) {
      const parts2 = cells(arrow2[1]);
      const prev = steps[steps.length - 1];
      if (!prev) {
        messages.push("a step line (-> ...) needs a starting material line before it");
        continue;
      }
      steps.push({ reactants: [], products: parts2[0].split(/\s+\+\s+/).filter(Boolean), above: parts2[1], below: parts2[2] });
      continue;
    }
    const parts = cells(text);
    const rxn = parts[0];
    if (rxn.includes(">>") || /^[^>]+>[^>]*>[^>]+$/.test(rxn)) {
      const [lhs, mid, rhs] = rxn.includes(">>") ? [rxn.split(">>")[0], "", rxn.split(">>")[1]] : rxn.split(">");
      steps.push({ reactants: lhs.split(/\s+\+\s+/).filter(Boolean), products: rhs.split(/\s+\+\s+/).filter(Boolean), above: parts[1] ?? (mid || void 0), below: parts[2] });
    } else {
      steps.push({ reactants: [rxn], products: [], above: parts[1], below: parts[2] });
    }
  }
  if (steps.length === 0) {
    errorBox(root, ["Write a reaction as `reactant SMILES >> product SMILES`, then `above:` and `below:` for the conditions.", ...messages]);
    return;
  }
  if (title) root.createDiv({ cls: "chem-nb-cv-title", text: title });
  const row = root.createDiv({ cls: "chem-nb-scheme" });
  let n = 0;
  const molecule = (smi) => {
    const cell = row.createDiv({ cls: "chem-nb-scheme-mol" });
    try {
      const mol = readMol(rd, smi);
      drawMol(cell, mol, { width: size * 1.4, height: size });
      mol.delete();
    } catch (e) {
      cell.createDiv({ cls: "chem-nb-row-error", text: e.message });
    }
    const label = labels[n++];
    if (label) cell.createDiv({ cls: "chem-nb-mol-label chem-nb-strong", text: label });
  };
  const arrow = (above, below) => {
    const a = row.createDiv({ cls: "chem-nb-scheme-arrow" });
    a.createDiv({ cls: "chem-nb-scheme-cond", text: above ?? "" });
    a.createDiv({ cls: "chem-nb-scheme-line" });
    a.createDiv({ cls: "chem-nb-scheme-cond", text: below ?? "" });
  };
  steps.forEach((s, k) => {
    if (k === 0) s.reactants.forEach((r, i) => {
      if (i) row.createDiv({ cls: "chem-nb-scheme-plus", text: "+" });
      molecule(r);
    });
    if (s.products.length || k > 0) {
      arrow(s.above, s.below);
      s.products.forEach((p, i) => {
        if (i) row.createDiv({ cls: "chem-nb-scheme-plus", text: "+" });
        molecule(p);
      });
    }
  });
  errorBox(root, messages);
}

// src/blocks/tlc.ts
function parseTlc(source) {
  const plate = { lanes: [], messages: [] };
  const lanes = [];
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (["eluent", "solvent", "mobile_phase", "system"].includes(kv.key)) plate.eluent = kv.value;
      else if (["stain", "visualization", "visualisation", "detection"].includes(kv.key)) plate.stain = kv.value;
      else if (["front", "solvent_front", "height"].includes(kv.key)) {
        const v = num(kv.value.replace(/\s*(cm|mm)$/i, ""));
        if (v === void 0 || v <= 0) plate.messages.push(`front: "${kv.value}" should be a distance such as 5.0 cm`);
        else plate.front = /mm$/i.test(kv.value) ? v / 10 : v;
      } else if (kv.key === "lane") {
        const parts2 = cells(kv.value);
        lanes.push({ label: parts2[0], spots: parts2.slice(1) });
      } else plate.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    lanes.push({ label: parts[0], spots: parts.slice(1) });
  }
  for (const l of lanes) {
    const lane = { label: l.label, spots: [] };
    for (const raw of l.spots.join(",").split(",")) {
      const t = raw.trim();
      if (!t) continue;
      const m = /^(\d*\.?\d+)\s*(cm|mm)?\s*(.*)$/i.exec(t);
      if (!m) {
        plate.messages.push(`lane ${l.label}: "${t}" is not a distance`);
        continue;
      }
      let d = parseFloat(m[1]);
      if (m[2]?.toLowerCase() === "mm") d /= 10;
      const words = m[3].toLowerCase();
      const rf = plate.front ? d / plate.front : d;
      if (!plate.front && d > 1) {
        plate.messages.push(`lane ${l.label}: ${t} is more than 1; add \`front: 5.0 cm\` to give distances`);
        continue;
      }
      if (rf > 1.0001) plate.messages.push(`lane ${l.label}: a spot at ${t} is above the solvent front`);
      lane.spots.push({
        distance: d,
        rf: Math.min(rf, 1),
        intensity: /faint|weak|trace/.test(words) ? "faint" : /strong|major|intense|dark/.test(words) ? "strong" : "normal",
        streak: /streak|tail/.test(words),
        note: m[3].trim() || void 0
      });
    }
    plate.lanes.push(lane);
  }
  if (plate.lanes.length === 0) plate.messages.push("Add a lane per line: `SM | 2.1` (cm from the baseline) and `front: 5.0 cm`.");
  return plate;
}

// src/ui/render-tlc.ts
function renderTlc(source, el) {
  const root = blockRoot(el, "tlc");
  const plate = parseTlc(source);
  if (plate.lanes.length === 0) {
    errorBox(root, plate.messages);
    return;
  }
  const row = root.createDiv({ cls: "chem-nb-tlc-row" });
  const laneW = 46;
  const W = Math.max(140, plate.lanes.length * laneW + 30);
  const H = 300;
  const top = 26, base = H - 48;
  const svg = svgEl(row.createDiv({ cls: "chem-nb-tlc-plate" }), "svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img" });
  svgEl(svg, "title", {}).textContent = `TLC plate${plate.eluent ? ` in ${plate.eluent}` : ""}`;
  svgEl(svg, "rect", { x: 4, y: 6, width: W - 8, height: H - 12, rx: 4, class: "chem-nb-tlc-bg" });
  svgEl(svg, "line", { x1: 10, x2: W - 10, y1: top, y2: top, class: "chem-nb-tlc-front" });
  svgEl(svg, "line", { x1: 10, x2: W - 10, y1: base, y2: base, class: "chem-nb-tlc-base" });
  svgEl(svg, "text", { x: W - 10, y: top - 6, class: "chem-nb-tick", "text-anchor": "end" }).textContent = "front";
  const x0 = (W - plate.lanes.length * laneW) / 2 + laneW / 2;
  plate.lanes.forEach((lane, k) => {
    const cx = x0 + k * laneW;
    svgEl(svg, "circle", { cx, cy: base, r: 1.6, class: "chem-nb-tlc-origin" });
    for (const s of lane.spots) {
      const cy = base - s.rf * (base - top);
      if (s.streak) {
        svgEl(svg, "rect", { x: cx - 7, y: cy, width: 14, height: Math.max(6, base - cy - 4), rx: 7, class: `chem-nb-tlc-spot chem-nb-tlc-${s.intensity} chem-nb-tlc-streak` });
      }
      svgEl(svg, "ellipse", { cx, cy, rx: 10, ry: 6, class: `chem-nb-tlc-spot chem-nb-tlc-${s.intensity}` });
    }
    const lab = svgEl(svg, "text", { x: cx, y: base + 22, class: "chem-nb-tick", "text-anchor": "middle" });
    lab.textContent = lane.label.length > 7 ? lane.label.slice(0, 6) + "\u2026" : lane.label;
  });
  const side = row.createDiv({ cls: "chem-nb-tlc-side" });
  const facts = [];
  if (plate.eluent) facts.push(`Eluent: ${plate.eluent}`);
  if (plate.stain) facts.push(`Stain: ${plate.stain}`);
  if (plate.front) facts.push(`Front: ${plate.front} cm`);
  for (const f of facts) side.createDiv({ cls: "chem-nb-sub", text: f });
  const rows = plate.lanes.flatMap((l) => l.spots.map((s) => [l.label, s.rf.toFixed(2), s.note ?? ""]));
  simpleTable(side, [["Lane", false], ["Rf", true], ["", false]], rows, "chem-nb-compact");
  const text = `TLC${plate.eluent ? ` (${plate.eluent})` : ""}: ${plate.lanes.map((l) => `${l.label} Rf ${l.spots.map((s) => s.rf.toFixed(2)).join(", ") || "\u2014"}`).join("; ")}${plate.stain ? `; ${plate.stain}` : ""}.`;
  const si = side.createDiv({ cls: "chem-nb-si" });
  si.createSpan({ text });
  copyButton(si, "Copy", () => text);
  errorBox(root, plate.messages);
}

// src/ui/search.ts
var import_obsidian11 = require("obsidian");

// src/chem/massmatch.ts
var DEFAULT_IONS = ["[M]+", "[M+H]+", "[M+Na]+", "[M+K]+", "[M+NH4]+", "[M-Cl]+", "[M-H]-", "[M+Cl]-", "[2M+H]+", "[M+2H]2+", "[M-2Cl]2+", "[M-H2O+H]+"];
function matchMass(target, candidates, ions = DEFAULT_IONS, tolPpm = 10, tolMilli = 2) {
  const out = [];
  for (const c2 of candidates) {
    const charged = /[+-]\s*$/.test(c2.formula.trim());
    for (const ion of charged ? [""] : ions) {
      let r;
      try {
        r = charged ? computeHrms(c2.formula) : computeHrms(c2.formula, ion);
      } catch {
        continue;
      }
      const ppm = (target - r.mz) / r.mz * 1e6;
      if (Math.abs(ppm) <= tolPpm || Math.abs(target - r.mz) * 1e3 <= tolMilli) {
        out.push({ name: c2.name, formula: c2.formula, ion: r.ion.label, ionFormula: r.ionFormula, mz: r.mz, ppm });
      }
    }
  }
  const seen = /* @__PURE__ */ new Set();
  return out.sort((a, b) => Math.abs(a.ppm) - Math.abs(b.ppm)).filter((m) => {
    const k = `${m.name}|${m.ionFormula}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// src/ui/search.ts
var StructureSearchModal = class extends import_obsidian11.Modal {
  constructor(app, pluginDir, notes) {
    super(app);
    this.query = "";
    this.mode = "substructure";
    this.pluginDir = pluginDir;
    this.notes = notes;
  }
  onOpen() {
    this.setTitle("Structure search");
    this.modalEl.addClass("chem-nb-search-modal");
    const { contentEl } = this;
    contentEl.createDiv({ cls: "chem-nb-muted", text: "Searches every note with a smiles property (compound notes, products). Runs locally with the bundled RDKit." });
    new import_obsidian11.Setting(contentEl).setName("SMILES or SMARTS").addText((t) => {
      t.setPlaceholder("e.g. c1ccncc1-c1ccccn1 or [Ir]").onChange((v) => this.query = v.trim());
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          void this.run();
        }
      });
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    new import_obsidian11.Setting(contentEl).setName("Match").addDropdown(
      (d) => d.addOptions({ substructure: "contains this substructure", similarity: "similar (Morgan fingerprint, Tanimoto)", exact: "same molecule" }).setValue(this.mode).onChange((v) => this.mode = v)
    );
    new import_obsidian11.Setting(contentEl).addButton((b) => b.setButtonText("Search").setCta().onClick(() => this.run()));
    this.results = contentEl.createDiv({ cls: "chem-nb-search-results" });
  }
  async run() {
    this.results.empty();
    if (!this.query) return;
    let rd;
    try {
      rd = await getRdkit(this.app, this.pluginDir);
    } catch (e) {
      this.results.createDiv({ cls: "chem-nb-row-error", text: `RDKit did not load: ${e.message}` });
      return;
    }
    const q = this.mode === "substructure" ? rd.get_qmol(this.query) : rd.get_mol(this.query);
    if (!q) {
      this.results.createDiv({ cls: "chem-nb-row-error", text: `RDKit could not read "${this.query}"` });
      return;
    }
    const fpDetails = JSON.stringify({ radius: 2, nBits: 2048 });
    const qfp = this.mode === "similarity" ? q.get_morgan_fp(fpDetails) : "";
    const qsmi = this.mode === "exact" ? q.get_smiles() : "";
    const hits = [];
    const notes = this.notes();
    for (const note of notes) {
      const mol = rd.get_mol(note.value);
      if (!mol) continue;
      try {
        if (this.mode === "substructure") {
          const m = JSON.parse(mol.get_substruct_match(q));
          if (m.atoms?.length) hits.push({ note, score: 1, match: { atoms: m.atoms, bonds: m.bonds ?? [] } });
        } else if (this.mode === "similarity") {
          const s = tanimoto(qfp, mol.get_morgan_fp(fpDetails));
          if (s >= 0.2) hits.push({ note, score: s });
        } else if (mol.get_smiles() === qsmi) hits.push({ note, score: 1 });
      } finally {
        mol.delete();
      }
    }
    q.delete();
    hits.sort((a, b) => b.score - a.score);
    this.results.createDiv({ cls: "chem-nb-muted", text: `${hits.length} of ${notes.length} structures` });
    const grid = this.results.createDiv({ cls: "chem-nb-mol-grid" });
    for (const h of hits.slice(0, 60)) {
      const card = grid.createDiv({ cls: "chem-nb-mol-card chem-nb-clickable" });
      const mol = rd.get_mol(h.note.value);
      if (mol) {
        drawMol(card, mol, { width: 220, height: 150, highlight: h.match });
        mol.delete();
      }
      card.createDiv({ cls: "chem-nb-mol-label", text: h.note.name });
      if (this.mode === "similarity") card.createDiv({ cls: "chem-nb-sub", text: `Tanimoto ${h.score.toFixed(2)}` });
      card.addEventListener("click", () => {
        this.close();
        void this.app.workspace.getLeaf(false).openFile(h.note.file);
      });
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};
var MassFinderModal = class extends import_obsidian11.Modal {
  constructor(app, candidates) {
    super(app);
    this.target = "";
    this.tol = "10";
    this.candidates = candidates;
  }
  onOpen() {
    this.setTitle("What is this peak?");
    const { contentEl } = this;
    contentEl.createDiv({ cls: "chem-nb-muted", text: "Compares an observed m/z with common ions ([M]\u207A, [M+H]\u207A, [M+Na]\u207A, [M\u2212Cl]\u207A, [M+2H]\xB2\u207A \u2026) of every note that has a formula property." });
    new import_obsidian11.Setting(contentEl).setName("Observed m/z").addText((t) => {
      t.setPlaceholder("e.g. 519.1166").onChange((v) => this.target = v);
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          this.run();
        }
      });
      window.setTimeout(() => t.inputEl.focus(), 0);
    });
    new import_obsidian11.Setting(contentEl).setName("Tolerance (ppm)").addText((t) => t.setValue(this.tol).onChange((v) => this.tol = v));
    new import_obsidian11.Setting(contentEl).addButton((b) => b.setButtonText("Find").setCta().onClick(() => this.run()));
    this.out = contentEl.createDiv();
  }
  run() {
    this.out.empty();
    const target = parseFloat(this.target);
    if (!Number.isFinite(target)) return;
    const cands = this.candidates();
    const matches = matchMass(target, cands, void 0, parseFloat(this.tol) || 10);
    if (!matches.length) {
      this.out.createDiv({ cls: "chem-nb-muted", text: `No match among ${cands.length} formulas.` });
      return;
    }
    simpleTable(
      this.out,
      [["Note", false], ["Ion", false], ["Formula", false], ["Calcd", true], ["\u0394 (ppm)", true]],
      matches.slice(0, 30).map((m) => [
        (td) => {
          const a = td.createEl("a", { text: m.name, href: "#" });
          a.addEventListener("click", (e) => {
            e.preventDefault();
            const f = cands.find((c2) => c2.name === m.name)?.file;
            if (f) {
              this.close();
              void this.app.workspace.getLeaf(false).openFile(f);
            }
          });
        },
        m.ion,
        (td) => appendFormula(td, m.ionFormula),
        m.mz.toFixed(4),
        `${m.ppm >= 0 ? "+" : "\u2212"}${Math.abs(m.ppm).toFixed(1)}`
      ])
    );
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/main.ts
var FALLBACK_TEMPLATES = {
  experiment: "---\ntype: experiment\nid: {{id}}\ntitle: {{title}}\ndate: {{date}}\nauthor: {{author}}\nproject: {{project}}\nstatus: planned\ntags:\n  - experiment\naliases:\n  - {{id}}\n---\n# {{id}} \xB7 {{title}}\n\n## Procedure\n\n## Results\n",
  project: "---\ntype: project\ncode: {{code}}\nstarted: {{date}}\nstatus: active\ntags:\n  - project\n---\n# {{title}}\n\n## Aim\n{{goal}}\n",
  compound: "---\ntype: compound\nname: {{title}}\nformula: {{formula}}\nmw: {{mw}}\nsmiles: {{smiles}}\ninchikey: {{inchikey}}\ncas: {{cas}}\ntags:\n  - compound\n---\n# {{title}}\n",
  paper: "---\ntype: paper\ndoi: {{doi}}\ntitle: {{title}}\nauthors: {{authors}}\njournal: {{journal}}\nyear: {{year}}\ntags:\n  - paper\n---\n# {{title}}\n\n{{citation}}\n",
  note: "---\ntype: {{kind}}\ndate: {{date}}\nauthor: {{author}}\ntags:\n  - {{kind}}\n---\n# {{title}}\n",
  notebook: '---\ntype: notebook\nnotebook: {{notebook}}\nstarted: {{date}}\nauthor: {{author}}\ndescription: {{description}}\ntags:\n  - notebook\n---\n# {{title}}\n\n```dataview\nTABLE WITHOUT ID page AS "Page", link(file.path, id) AS "ID", title AS "Title", date AS "Date", status AS "Status"\nFROM "{{experiments_folder}}"\nWHERE type = "experiment" AND notebook = this.notebook\nSORT page ASC\n```\n'
};
var SNIPPETS = {
  reagents: {
    name: "Insert reagent table",
    text: "```reagents\nscale: 0.50 mmol\nSubstrate | C10H8N2 | 1.0 equiv | limiting\nReagent | 1.2 equiv | 1.6 M\nSolvent | THF | 5 mL | solvent\nProduct | C10H8N2 | product\n```\n"
  },
  hrms: { name: "Insert HRMS calculation", text: "```hrms\nformula: C10H8N2\nion: [M+H]+\nfound: \n```\n" },
  formula: { name: "Insert formula / elemental analysis", text: "```formula\nC10H8N2\nfound: C 76.80, H 5.20, N 17.90\n```\n" },
  nmr: {
    name: "Insert NMR data",
    text: "```nmr\nnucleus: 1H\nfreq: 400\nsolvent: CDCl3\n8.68 | d | 4.8 | 2H | H6\n7.82 | td | 7.7, 1.8 | 2H | H4\n7.31 | ddd | 7.5, 4.8, 1.2 | 2H | H5\n```\n"
  },
  qnmr: {
    name: "Insert NMR yield (internal standard)",
    text: "```qnmr\nstandard: 1,3,5-trimethoxybenzene | 0.100 mmol | 3H | 1.00\nscale: 0.50 mmol\nproduct | 1H | 2.45\n```\n"
  },
  cv: { name: "Insert voltammogram", text: "```cv\nfile: Data/my-cv.csv\nlabel: 1 mM analyte\nfc: 0.000\npeaks: true\n```\n" },
  scanrate: {
    name: "Insert scan-rate study (Randles\u2013\u0160ev\u010D\xEDk)",
    text: "```scanrate\nn: 1\narea: 0.071 cm2\nconc: 1.0 mM\nv (mV/s) | ipa (\xB5A) | ipc (\xB5A)\n25 | 4.1 | -3.9\n50 | 5.8 | -5.6\n100 | 8.2 | -7.9\n200 | 11.6 | -11.2\n```\n"
  },
  ca: { name: "Insert electrolysis trace (current vs time)", text: "```ca\nfile: Data/my-cpe.csv\nsubstrate: 0.10 mmol | 2 e\n```\n" },
  faradaic: { name: "Insert Faradaic efficiency", text: "```faradaic\ncharge: 10.0 C\ncatalyst: 1.0 \xB5mol\nH2 | 2 e | 10 \xB5mol\nproduct | 2 e | 40 \xB5mol\n```\n" },
  turnover: { name: "Insert TON / TOF", text: "```turnover\ncatalyst: 1.0 mol% | of 0.50 mmol\ntime: 3 h\nproduct | 0.45 mmol\n```\n" },
  potential: { name: "Insert potential conversion", text: "```potential\nfc: 0.45 V vs Ag/AgCl\n-1.20 V vs Ag/AgCl\n```\n" },
  thermo: {
    name: "Insert thermochemistry (hydricity, pKa, E\xB0)",
    text: "```thermo\nhydricity: pKa 23.3 | E -1.22 V   # M\u2013H pKa and E\xB0(M+/M\u2212) vs Fc\nH2: hydricity 62 | pKa 12.65      # \u0394G for H2 release with TFA\nacid: E 0.10 | pKa 12.65          # pKa-shifted E\xB0\u2032\n```\n"
  },
  electrons: { name: "Insert electron count", text: "```electrons\nmetal: Ir\ncharge: +1\nCp* | bpy | Cl\n```\n" },
  solution: { name: "Insert solution calculator", text: "```solution\n10 mL | 0.10 M | TBAPF6\n1.0 M \u2192 10 mM | 10 mL\n```\n" },
  calibration: {
    name: "Insert calibration curve",
    text: "```calibration\nx: concentration (mM)\ny: peak area\n0.5 | 1210\n1.0 | 2390\n2.0 | 4805\n4.0 | 9550\nunknown: sample A | 3600\n```\n"
  },
  plot: { name: "Insert spectrum / data plot", text: "```plot\nfile: Data/my-spectrum.csv\nxlabel: \u03BB (nm)\nylabel: A\npeaks: 3\n```\n" },
  tlc: { name: "Insert TLC plate", text: "```tlc\neluent: 20% EtOAc in hexanes\nstain: KMnO4\nfront: 5.0 cm\nSM | 3.1\nco | 3.1, 1.6\nRxn | 1.6 faint, 1.0\n```\n" },
  screen: {
    name: "Insert optimization table",
    text: "```screen\noutcome: yield\nentry | catalyst | solvent | T (\xB0C) | yield (%)\n1 | 5 mol% | MeCN | 25 | 45\n2 | 5 mol% | DMF | 25 | 62\n3 | 10 mol% | DMF | 25 | 71\n```\n"
  },
  hazards: { name: "Insert hazard summary", text: "```hazards\nTHF | H225, H302, H319, H335, H351\nn-BuLi | H225, H250, H261, H304, H314, H336, H361f, H373, H411\nppe: flame-resistant coat, nitrile gloves, work in the hood\n```\n" },
  smiles: { name: "Insert structure (SMILES)", text: "```smiles\nCC(=O)c1ccccc1 | acetophenone\n```\n" },
  scheme: { name: "Insert reaction scheme", text: "```scheme\nCC(=O)c1ccccc1 >> CC(O)c1ccccc1\nabove: [Cp*Ir(bpy)Cl]Cl (5 mol%)\nbelow: TFA, MeCN, \u22121.6 V vs Fc\u207A/Fc\nlabels: 1 | 2\n```\n" },
  chemref: { name: "Insert reference table", text: "```chemref\nnmr-solvents\n```\n" }
};
var DATA_EXT = /\.(csv|txt|dat|tsv|asc|mpt)$/i;
var ChemNotebookPlugin = class extends import_obsidian12.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
  }
  get pluginDir() {
    return this.manifest.dir ?? `${this.app.vault.configDir}/plugins/${this.manifest.id}`;
  }
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new ChemNotebookSettingTab(this.app, this));
    this.registerBlocks();
    this.registerView(BOARD_VIEW, (leaf) => new BoardView(leaf, { statuses: () => this.statuses(), experiments: () => this.experimentFiles() }));
    this.registerView(WEEK_VIEW, (leaf) => new WeekView(leaf, this.weekHost()));
    this.activity = new ActivityLog(this.app, () => this.settings.activityLog, (path) => this.isLogExcluded(path));
    this.app.workspace.onLayoutReady(() => {
      this.activity.start((unsub) => this.register(unsub));
      this.remindCheckin();
    });
    this.addRibbonIcon("flask-conical", "New experiment", () => this.newExperiment());
    this.addRibbonIcon("kanban-square", "Experiment board", () => this.openBoard());
    this.addRibbonIcon("calendar-check", "Daily check-in and weekly update", () => this.openWeek());
    this.addCommand({ id: "new-experiment", name: "New experiment", callback: () => this.newExperiment() });
    this.addCommand({ id: "new-project", name: "New project", callback: () => this.newProject() });
    this.addCommand({ id: "new-compound", name: "New compound", callback: () => this.newCompound() });
    this.addCommand({ id: "new-paper", name: "New literature note from DOI", callback: () => this.newPaper() });
    this.addCommand({ id: "new-from-template", name: "New note from template (meeting, protocol, instrument\u2026)", callback: () => this.newFromTemplate() });
    this.addCommand({ id: "open-board", name: "Open experiment board", callback: () => this.openBoard() });
    this.addCommand({ id: "daily-checkin", name: "Daily check-in (questions for the weekly update)", callback: () => this.openWeek() });
    this.addCommand({ id: "weekly-update", name: "Write the weekly update email", callback: () => this.openWeek() });
    this.addCommand({ id: "new-notebook", name: "Start a new notebook (pages start again at 1)", callback: () => this.startNotebook() });
    this.addCommand({ id: "goto-page", name: "Go to notebook page\u2026", callback: () => this.gotoPage() });
    this.addCommand({ id: "open-notebook", name: "Open the contents of the current notebook", callback: () => void this.openNotebookContents(this.settings.notebook) });
    this.addCommand({
      id: "molar-mass",
      name: "Molar mass calculator",
      callback: () => new MolarMassModal(this.app, this.app.workspace.getActiveViewOfType(import_obsidian12.MarkdownView)?.editor).open()
    });
    this.addCommand({
      id: "structure-search",
      name: "Structure search (substructure / similarity)",
      callback: () => new StructureSearchModal(this.app, this.pluginDir, () => this.notesWith("smiles")).open()
    });
    this.addCommand({
      id: "mass-finder",
      name: "What is this peak? (match an m/z to your compounds)",
      callback: () => new MassFinderModal(this.app, () => this.notesWith("formula").map((n) => ({ name: n.name, formula: n.value, file: n.file }))).open()
    });
    this.addCommand({
      id: "set-status",
      name: "Set experiment status",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md") return false;
        if (!checking) {
          new ChoiceModal(this.app, this.statuses(), "Status", async (status) => {
            await this.app.fileManager.processFrontMatter(file, (fm) => {
              fm.status = status;
              if (status === "done" && !fm.completed) fm.completed = isoDate(/* @__PURE__ */ new Date());
            });
            new import_obsidian12.Notice(`Status: ${status}`);
          }).open();
        }
        return true;
      }
    });
    this.addCommand({
      id: "repeat-experiment",
      name: "Repeat this experiment (copy with a new ID)",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        const fm = file ? this.app.metadataCache.getFileCache(file)?.frontmatter : void 0;
        if (!file || fm?.type !== "experiment") return false;
        if (!checking) this.repeatExperiment(file);
        return true;
      }
    });
    this.addCommand({ id: "insert-time", name: "Insert time stamp (or a new observation row)", editorCallback: (editor) => this.insertTime(editor) });
    this.addCommand({ id: "insert-data-block", name: "Insert a block for a data file\u2026", editorCallback: (editor) => this.insertDataBlock(editor) });
    this.addCommand({
      id: "copy-si",
      name: "Copy characterization text of this note (SI style)",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || file.extension !== "md") return false;
        if (!checking) void this.copySi(file);
        return true;
      }
    });
    this.addCommand({ id: "compile-si", name: "Compile supporting information for a project", callback: () => this.compileSi() });
    this.addCommand({ id: "export-csv", name: "Export experiments as CSV", callback: () => this.exportCsv() });
    this.addCommand({ id: "export-bibtex", name: "Export literature notes as BibTeX", callback: () => this.exportBibtex() });
    for (const [id, s] of Object.entries(SNIPPETS)) {
      this.addCommand({ id: `insert-${id}`, name: s.name, editorCallback: (editor) => editor.replaceSelection(s.text) });
    }
  }
  registerBlocks() {
    const block = (name, fn) => this.registerMarkdownCodeBlockProcessor(name, async (source, el, ctx) => {
      try {
        await fn(source, el, ctx);
      } catch (e) {
        el.createDiv({ cls: "chem-nb-block chem-nb-errors", text: `${name} block: ${e.message}` });
        console.error(e);
      }
    });
    const s = this.settings;
    block(
      "reagents",
      (src, el, ctx) => renderReagents(src, el, {
        lookup: (name) => this.reagentInfo(name, ctx.sourcePath),
        hazards: (note) => this.noteHazardCodes(note, ctx.sourcePath),
        pictogram,
        link: (parent, note, text) => {
          const a = parent.createEl("a", { cls: "internal-link", text, href: note, attr: { "data-href": note } });
          a.addEventListener("click", (e) => {
            e.preventDefault();
            void this.app.workspace.openLinkText(note, ctx.sourcePath, e.ctrlKey || e.metaKey);
          });
        }
      })
    );
    block("hrms", (src, el) => renderHrms(src, el, s.isotopePattern));
    block("formula", (src, el) => renderFormula(src, el));
    block("faradaic", (src, el, ctx) => renderFaradaic(this.app, src, el, ctx.sourcePath));
    block("cv", (src, el, ctx) => renderCv(this.app, src, el, ctx.sourcePath, { convention: s.cvConvention }));
    block("nmr", (src, el) => renderNmr(src, el, { freq: s.nmrFrequency, solvent: s.nmrSolvent, picture: s.nmrPicture }));
    block("qnmr", (src, el) => renderQnmr(src, el));
    block("electrons", (src, el) => renderElectrons(src, el));
    block("thermo", (src, el) => renderThermo(src, el));
    block("potential", (src, el) => renderPotential(src, el));
    block("solution", (src, el) => renderSolution(src, el));
    block("turnover", (src, el) => renderTurnover(src, el));
    block("calibration", (src, el) => renderCalibration(src, el));
    block("scanrate", (src, el) => renderScanRate(src, el));
    block("ca", (src, el, ctx) => renderCa(this.app, src, el, ctx.sourcePath));
    block("plot", (src, el, ctx) => renderPlot(this.app, src, el, ctx.sourcePath));
    block("spectrum", (src, el, ctx) => renderPlot(this.app, src, el, ctx.sourcePath));
    block("tlc", (src, el) => renderTlc(src, el));
    block("screen", (src, el) => renderScreen(src, el));
    block("hazards", (src, el, ctx) => renderHazards(this.app, src, el, ctx.sourcePath));
    block("chemref", (src, el) => renderChemref(src, el));
    const structure = (fn) => (src, el, ctx) => {
      if (!s.rdkit) {
        el.createDiv({ cls: "chem-nb-block chem-nb-muted", text: "Structure drawing is off (Settings \u2192 Chem Notebook \u2192 Structures with RDKit)." });
        return;
      }
      return fn(src, el, { app: this.app, pluginDir: this.pluginDir, sourcePath: ctx.sourcePath });
    };
    block("smiles", structure(renderSmiles));
    block("structure", structure(renderSmiles));
    block("scheme", structure(renderScheme));
  }
  async loadSettings() {
    this.settings = { ...DEFAULT_SETTINGS, ...await this.loadData() ?? {} };
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  // ---- helpers -----------------------------------------------------------
  statuses() {
    const list = this.settings.statuses.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    return list.length ? list : DEFAULT_SETTINGS.statuses.split(", ");
  }
  experimentFiles() {
    return this.app.vault.getMarkdownFiles().filter((f) => {
      if (f.path.startsWith((0, import_obsidian12.normalizePath)(this.settings.templatesFolder) + "/")) return false;
      return this.app.metadataCache.getFileCache(f)?.frontmatter?.type === "experiment";
    });
  }
  /** Notes (outside Templates) with a non-empty string property `key`. */
  notesWith(key) {
    const out = [];
    const templates = (0, import_obsidian12.normalizePath)(this.settings.templatesFolder) + "/";
    for (const file of this.app.vault.getMarkdownFiles()) {
      if (file.path.startsWith(templates)) continue;
      const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
      const v = fm?.[key];
      if (typeof v === "string" && v.trim() && !v.includes("{{")) out.push({ file, name: String(fm?.name ?? fm?.title ?? file.basename), value: v.trim() });
    }
    return out;
  }
  /** Formula, molar mass, density and concentration of a reagent from its compound note. */
  reagentInfo(name, sourcePath) {
    let file = this.app.metadataCache.getFirstLinkpathDest(name, sourcePath);
    if (!file) {
      const lower = name.toLowerCase();
      file = this.markdownIn(this.settings.compoundsFolder).find((f) => {
        const fm2 = this.app.metadataCache.getFileCache(f)?.frontmatter;
        if (!fm2) return false;
        const names = [fm2.name, ...Array.isArray(fm2.aliases) ? fm2.aliases : [fm2.aliases]].filter((x) => typeof x === "string").map((x) => x.toLowerCase());
        return names.includes(lower);
      }) ?? null;
    }
    if (!file) return void 0;
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
    if (!fm || fm.type && fm.type !== "compound") return void 0;
    const n = (v) => typeof v === "number" ? v : typeof v === "string" ? parseFloat(v) : NaN;
    const info = { source: file.basename };
    if (typeof fm.formula === "string" && fm.formula.trim()) info.formula = fm.formula.trim();
    if (Number.isFinite(n(fm.mw))) info.mw = n(fm.mw);
    if (Number.isFinite(n(fm.density))) info.density = n(fm.density);
    const conc = fm.molarity ?? fm.concentration;
    if (Number.isFinite(n(conc))) info.molarity = n(conc);
    return info;
  }
  noteHazardCodes(note, sourcePath) {
    const file = this.app.metadataCache.getFirstLinkpathDest(note, sourcePath);
    const fm = file ? this.app.metadataCache.getFileCache(file)?.frontmatter : void 0;
    return fm ? [...codesFromProperty(fm.hazards), ...codesFromProperty(fm.ghs)] : [];
  }
  markdownIn(folder) {
    const prefix = (0, import_obsidian12.normalizePath)(folder) + "/";
    return this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix));
  }
  nextExperimentId() {
    return this.allocate().id;
  }
  /** Notebook pages in use (from the experiments' notebook/page properties or IDs). */
  usedPages() {
    const out = [];
    for (const f of this.experimentFiles()) {
      const p = pageOf(this.app.metadataCache.getFileCache(f)?.frontmatter, f.basename);
      if (p) out.push(p);
    }
    return out;
  }
  /** Notebook numbers that have a contents note. */
  notebookNotes() {
    const out = /* @__PURE__ */ new Map();
    for (const f of this.app.vault.getMarkdownFiles()) {
      const fm = this.app.metadataCache.getFileCache(f)?.frontmatter;
      const n = typeof fm?.notebook === "number" ? fm.notebook : parseInt(String(fm?.notebook ?? ""), 10);
      if (fm?.type === "notebook" && n > 0 && !f.path.startsWith((0, import_obsidian12.normalizePath)(this.settings.templatesFolder) + "/")) out.set(n, f);
    }
    return out;
  }
  /** The ID, folder and (with notebook numbering) notebook and page of the next experiment. */
  allocate(project = "") {
    const s = this.settings;
    if (s.numbering === "notebook") {
      const next = nextPage(this.usedPages(), s.notebook, s.pagesPerNotebook);
      return { id: pageId(s.idPrefix, next.notebook, next.page, s.idDigits), folder: `${s.experimentsFolder}/${notebookName(next.notebook)}`, notebook: next.notebook, page: next.page, newNotebook: next.newNotebook };
    }
    const ids = [];
    for (const f of this.app.vault.getMarkdownFiles()) {
      ids.push(f.basename);
      const id = this.app.metadataCache.getFileCache(f)?.frontmatter?.id;
      if (typeof id === "string") ids.push(id);
    }
    const folder = s.folderPerProject && project ? `${s.experimentsFolder}/${safeFileName(project)}` : s.experimentsFolder;
    return { id: nextId(ids, s.idPrefix, s.idDigits), folder };
  }
  /** Writes notebook and page into a new experiment and makes sure its notebook has a contents note. */
  async placeOnPage(file, slot) {
    await this.app.fileManager.processFrontMatter(file, (m) => {
      if (slot.notebook && slot.page) {
        m.notebook = slot.notebook;
        m.page = slot.page;
      } else {
        if (m.notebook === "" || m.notebook === null) delete m.notebook;
        if (m.page === "" || m.page === null) delete m.page;
      }
    });
    if (!slot.notebook) return;
    if (slot.notebook !== this.settings.notebook) {
      this.settings.notebook = slot.notebook;
      await this.saveSettings();
    }
    if (!this.notebookNotes().has(slot.notebook)) await this.createNotebookContents(slot.notebook, "", false);
    if (slot.newNotebook) new import_obsidian12.Notice(`Notebook ${slot.notebook - 1} is full (${this.settings.pagesPerNotebook} pages); started ${notebookName(slot.notebook)}`);
  }
  async createNotebookContents(n, description, open) {
    const template = await this.readTemplate("Notebook", "notebook");
    const vars = { ...this.baseVars(), notebook: String(n), title: notebookName(n), description, experiments_folder: this.settings.experimentsFolder };
    const folder = `${this.settings.experimentsFolder}/${notebookName(n)}`;
    const file = await this.app.vault.create(await this.uniquePath(folder, notebookName(n)), renderTemplate(template, vars));
    await this.app.fileManager.processFrontMatter(file, (m) => {
      m.notebook = n;
    });
    if (open) await this.app.workspace.getLeaf(false).openFile(file);
    return file;
  }
  async openNotebookContents(n) {
    const f = this.notebookNotes().get(n) ?? await this.createNotebookContents(n, "", false);
    await this.app.workspace.getLeaf(false).openFile(f);
  }
  startNotebook() {
    const n = nextNotebook(this.usedPages(), this.settings.notebook, [...this.notebookNotes().keys()]);
    new FieldsModal(
      this.app,
      `Start ${notebookName(n)}`,
      [{ key: "description", name: "What it is for (optional)", placeholder: "e.g. Ir hydrides, year 2", desc: `New experiments then become pages ${this.settings.idPrefix}-${n}-${"1".padStart(this.settings.idDigits, "0")}, ${this.settings.idPrefix}-${n}-${"2".padStart(this.settings.idDigits, "0")}, \u2026 in ${this.settings.experimentsFolder}/${notebookName(n)}/.` }],
      "Start notebook",
      async (v) => {
        try {
          this.settings.numbering = "notebook";
          this.settings.notebook = n;
          await this.saveSettings();
          await this.createNotebookContents(n, v.description?.trim() ?? "", true);
          new import_obsidian12.Notice(`${notebookName(n)} started`);
        } catch (e) {
          new import_obsidian12.Notice(`Could not start the notebook: ${e.message}`);
        }
      }
    ).open();
  }
  gotoPage() {
    new FieldsModal(
      this.app,
      "Go to notebook page",
      [{ key: "q", name: "Notebook and page", placeholder: `e.g. ${this.settings.notebook}-12`, desc: "Notebook, then page: 3-47, 3.47 or an ID like SS-3-047. A notebook number alone opens its contents." }],
      "Open",
      async (v) => {
        const q = v.q?.trim() ?? "";
        if (/^\d+$/.test(q)) return this.openNotebookContents(parseInt(q, 10));
        const want = parsePageQuery(q);
        const hit = want && this.experimentFiles().find((f) => {
          const p = pageOf(this.app.metadataCache.getFileCache(f)?.frontmatter, f.basename);
          return p?.notebook === want.notebook && p.page === want.page;
        });
        if (hit) await this.app.workspace.getLeaf(false).openFile(hit);
        else new import_obsidian12.Notice(want ? `No page ${want.page} in notebook ${want.notebook} yet` : "Type the notebook and page, e.g. 3-47");
      }
    ).open();
  }
  async ensureFolder(path) {
    const p = (0, import_obsidian12.normalizePath)(path);
    if (!p || p === "/") return;
    const existing = this.app.vault.getAbstractFileByPath(p);
    if (existing instanceof import_obsidian12.TFolder) return;
    if (existing) throw new Error(`${p} is a file, not a folder`);
    await this.app.vault.createFolder(p);
  }
  async readTemplate(name, fallback) {
    const file = this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(`${this.settings.templatesFolder}/${name}.md`));
    if (file instanceof import_obsidian12.TFile) return this.app.vault.read(file);
    new import_obsidian12.Notice(`Template "${name}" not found in ${this.settings.templatesFolder}; using a minimal one`);
    return FALLBACK_TEMPLATES[fallback];
  }
  timeText(d = /* @__PURE__ */ new Date()) {
    if (this.settings.timeFormat === "12h") return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    return clockTime(d);
  }
  baseVars() {
    const now2 = /* @__PURE__ */ new Date();
    return { date: isoDate(now2), time: this.timeText(now2), author: this.settings.author };
  }
  async uniquePath(folder, fileName, ext = "md") {
    await this.ensureFolder(folder);
    let path = (0, import_obsidian12.normalizePath)(`${folder}/${fileName}.${ext}`);
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = (0, import_obsidian12.normalizePath)(`${folder}/${fileName} ${n}.${ext}`);
    return path;
  }
  /** Creates a note from a template and opens it. */
  async createNote(folder, fileName, template, vars) {
    const file = await this.app.vault.create(await this.uniquePath(folder, fileName), renderTemplate(template, vars));
    await this.app.workspace.getLeaf(false).openFile(file);
    return file;
  }
  projectNames() {
    return this.markdownIn(this.settings.projectsFolder).map((f) => f.basename).sort((a, b) => a.localeCompare(b));
  }
  experimentTemplates() {
    const names = this.markdownIn(this.settings.templatesFolder).map((f) => f.basename).filter((n) => /^experiment/i.test(n)).sort((a, b) => a.localeCompare(b));
    return names.length ? names : ["Experiment"];
  }
  // ---- check-ins and weekly update ---------------------------------------
  onunload() {
    void this.activity?.flush();
  }
  isLogExcluded(path) {
    const under = (folder) => path.startsWith((0, import_obsidian12.normalizePath)(folder) + "/");
    return under(this.settings.templatesFolder) || under(this.settings.checkinsFolder) || under(this.settings.reportsFolder) || under(this.settings.exportsFolder);
  }
  async openWeek() {
    const existing = this.app.workspace.getLeavesOfType(WEEK_VIEW)[0];
    const leaf = existing ?? this.app.workspace.getLeaf("tab");
    if (!existing) await leaf.setViewState({ type: WEEK_VIEW, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  checkinPath(day) {
    return (0, import_obsidian12.normalizePath)(`${this.settings.checkinsFolder}/${day}.md`);
  }
  /** True when today's check-in is not answered yet. */
  needsCheckin() {
    return !this.app.vault.getAbstractFileByPath(this.checkinPath(isoDay(/* @__PURE__ */ new Date())));
  }
  /** In Obsidian: a notice once a day. The website shows its own banner. */
  remindCheckin() {
    if (!this.settings.checkinReminder || this.app.isWebApp || !this.needsCheckin()) return;
    const key = `chem-notebook-reminded-${this.app.vault.getName()}`;
    const today = isoDay(/* @__PURE__ */ new Date());
    if (window.localStorage.getItem(key) === today) return;
    window.localStorage.setItem(key, today);
    const n = new import_obsidian12.Notice("Daily check-in: 5 quick questions for your weekly update. Click to answer.", 15e3);
    n.noticeEl.addEventListener("click", () => void this.openWeek());
  }
  noteInfos() {
    const out = [];
    for (const f of this.app.vault.getFiles()) {
      if (this.isLogExcluded(f.path)) continue;
      const fm = f.extension === "md" ? this.app.metadataCache.getFileCache(f)?.frontmatter : void 0;
      if (Array.isArray(fm?.tags) && fm.tags.includes("example")) continue;
      const str = (v) => v === void 0 || v === null ? void 0 : String(v);
      const page = pageOf(fm, f.basename);
      out.push({
        path: f.path,
        type: str(fm?.type),
        id: str(fm?.id),
        title: str(fm?.title) ?? (f.extension === "md" ? f.basename : f.name),
        notebook: page?.notebook,
        page: page?.page,
        status: str(fm?.status),
        project: str(fm?.project),
        date: str(fm?.date),
        completed: str(fm?.completed),
        yield: fm?.yield,
        mtime: f.stat.mtime
      });
    }
    return out;
  }
  async weekReport(w) {
    const events = await this.activity.read(w.from, w.to);
    const data = (0, import_obsidian12.normalizePath)(this.settings.dataFolder) + "/";
    return buildWeek(events, this.noteInfos(), w.from, w.to, (p) => p.startsWith(data) || !/\.(md|base)$/.test(p));
  }
  async readCheckinFile(day) {
    const f = this.app.vault.getAbstractFileByPath(this.checkinPath(day));
    return f instanceof import_obsidian12.TFile ? parseCheckin(await this.app.vault.read(f), day) : null;
  }
  weekHost() {
    const s = this.settings;
    return {
      endDay: () => s.weekEndDay,
      endHour: () => s.weekEndHour,
      supervisorEmail: () => s.supervisorEmail,
      checkinFile: (day) => {
        const f = this.app.vault.getAbstractFileByPath(this.checkinPath(day));
        return f instanceof import_obsidian12.TFile ? f : null;
      },
      readCheckin: (day) => this.readCheckinFile(day),
      lastCheckinBefore: async (day) => {
        const prefix = (0, import_obsidian12.normalizePath)(s.checkinsFolder) + "/";
        const days = this.app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix) && /^\d{4}-\d{2}-\d{2}$/.test(f.basename) && f.basename < day).map((f) => f.basename).sort();
        return days.length ? this.readCheckinFile(days[days.length - 1]) : null;
      },
      saveCheckin: async (c2) => {
        const text = checkinNote(c2, weekOfDay(c2.date, s.weekEndDay, s.weekEndHour));
        const path = this.checkinPath(c2.date);
        const f = this.app.vault.getAbstractFileByPath(path);
        if (f instanceof import_obsidian12.TFile) {
          await this.app.vault.modify(f, text);
          return f;
        }
        await this.ensureFolder(s.checkinsFolder);
        return this.app.vault.create(path, text);
      },
      todayLines: async () => {
        const from = /* @__PURE__ */ new Date();
        from.setHours(0, 0, 0, 0);
        const to = new Date(from);
        to.setDate(to.getDate() + 1);
        return dayLines(await this.weekReport({ from, to }));
      },
      writeWeekly: (w) => this.writeWeekly(w),
      saveWeeklyText: async (file, text) => {
        const old = await this.app.vault.read(file);
        const fm = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(old)?.[0] ?? "";
        await this.app.vault.modify(file, fm + text);
      },
      openFile: (file) => this.app.workspace.getLeaf(false).openFile(file)
    };
  }
  /** Writes the weekly update for a week into Reports/ and returns the email text. */
  async writeWeekly(w) {
    const s = this.settings;
    const checkins = [];
    const prefix = (0, import_obsidian12.normalizePath)(s.checkinsFolder) + "/";
    for (const f of this.app.vault.getMarkdownFiles()) {
      if (!f.path.startsWith(prefix) || !/^\d{4}-\d{2}-\d{2}$/.test(f.basename)) continue;
      const wk = weekOfDay(f.basename, s.weekEndDay, s.weekEndHour);
      if (wk.to.getTime() === w.to.getTime()) checkins.push(parseCheckin(await this.app.vault.read(f), f.basename));
    }
    const report = await this.weekReport(w);
    const name = s.signature || s.author;
    const vars = weeklyVars(checkins, report, { supervisor: s.supervisorName, name }, w);
    const tf = this.app.vault.getAbstractFileByPath((0, import_obsidian12.normalizePath)(`${s.templatesFolder}/Weekly update.md`));
    const template = tf instanceof import_obsidian12.TFile ? await this.app.vault.read(tf) : DEFAULT_WEEKLY_EMAIL;
    const text = fillWeekly(template, vars);
    const subject = emailSubject(w, name);
    const end = isoDay(w.to);
    const fm = `---
type: report
kind: weekly-update
week_ending: ${end}
checkins: ${checkins.length}
tags:
  - report
---
`;
    const path = (0, import_obsidian12.normalizePath)(`${s.reportsFolder}/Weekly update ${end}.md`);
    let file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof import_obsidian12.TFile) await this.app.vault.modify(file, fm + text);
    else {
      await this.ensureFolder(s.reportsFolder);
      file = await this.app.vault.create(path, fm + text);
    }
    return { file, text, subject };
  }
  // ---- commands ----------------------------------------------------------
  async openBoard() {
    const existing = this.app.workspace.getLeavesOfType(BOARD_VIEW)[0];
    const leaf = existing ?? this.app.workspace.getLeaf("tab");
    if (!existing) await leaf.setViewState({ type: BOARD_VIEW, active: true });
    this.app.workspace.revealLeaf(leaf);
  }
  newExperiment() {
    const active = this.app.workspace.getActiveFile();
    let project = "";
    if (active) {
      const fm = this.app.metadataCache.getFileCache(active)?.frontmatter;
      if (fm?.type === "project") project = active.basename;
      else if (typeof fm?.project === "string") project = fm.project.replace(/^\[\[|\]\]$/g, "").split("|")[0];
    }
    const templates = this.experimentTemplates();
    const projects = this.projectNames();
    if (!projects.includes(project)) project = "";
    new NewExperimentModal(
      this.app,
      projects,
      templates,
      () => this.nextExperimentId(),
      async (input) => {
        try {
          const slot = this.allocate(input.project);
          const id = slot.id;
          const template = await this.readTemplate(input.template, "experiment");
          const vars = {
            ...this.baseVars(),
            id,
            title: input.title,
            project: input.project ? `[[${input.project}]]` : "",
            project_name: input.project,
            notebook: slot.notebook ? String(slot.notebook) : "",
            page: slot.page ? String(slot.page) : ""
          };
          const file = await this.createNote(slot.folder, safeFileName(`${id} ${input.title}`), template, vars);
          await this.placeOnPage(file, slot);
        } catch (e) {
          new import_obsidian12.Notice(`Could not create the experiment: ${e.message}`);
        }
      },
      { project, template: templates.find((t) => /synthesis/i.test(t)) ?? templates[0] }
    ).open();
  }
  repeatExperiment(file) {
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
    const oldId = String(fm.id ?? "");
    const oldTitle = String(fm.title ?? file.basename);
    new FieldsModal(
      this.app,
      `Repeat ${oldId || file.basename}`,
      [{ key: "title", name: "Title", placeholder: oldTitle, desc: "The copy gets the next ID, today's date and status planned; it links back to this experiment." }],
      "Create copy",
      async (v) => {
        try {
          const project = String(fm.project ?? "").replace(/^\[\[|\]\]$/g, "").split("|")[0];
          const slot = this.allocate(project);
          const id = slot.id;
          const title = v.title?.trim() || `${oldTitle} (repeat)`;
          const text = await this.app.vault.read(file);
          const fmBlock = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text)?.[0] ?? "";
          const body = retitleHeading(stripFrontmatter(text), oldId, id, title);
          const folder = slot.notebook ? slot.folder : file.parent?.path ?? this.settings.experimentsFolder;
          const copy = await this.app.vault.create(await this.uniquePath(folder, safeFileName(`${id} ${title}`)), fmBlock + body);
          await this.app.fileManager.processFrontMatter(copy, (m) => {
            m.id = id;
            m.title = title;
            m.date = isoDate(/* @__PURE__ */ new Date());
            m.status = this.statuses()[0] ?? "planned";
            m.repeat_of = `[[${file.basename}]]`;
            m.aliases = [id];
            delete m.completed;
            delete m.yield;
          });
          await this.placeOnPage(copy, slot);
          await this.app.workspace.getLeaf(false).openFile(copy);
        } catch (e) {
          new import_obsidian12.Notice(`Could not copy the experiment: ${e.message}`);
        }
      }
    ).open();
  }
  insertTime(editor) {
    const t = this.timeText();
    const line = editor.getLine(editor.getCursor().line);
    if (/^\s*\|/.test(line)) {
      const n = editor.getCursor().line;
      const cols = Math.max(2, line.split("|").length - 2);
      const row = `| ${t} |${" |".repeat(cols - 1)}`;
      editor.replaceRange(`
${row}`, { line: n, ch: line.length });
      editor.setCursor({ line: n + 1, ch: row.indexOf("|", 2) + 2 });
    } else editor.replaceSelection(t);
  }
  insertDataBlock(editor) {
    const files = this.app.vault.getFiles().filter((f) => DATA_EXT.test(f.name) || /\.(mol|sdf|smi)$/i.test(f.name));
    if (!files.length) {
      new import_obsidian12.Notice(`No data files found (put .csv/.txt instrument exports in ${this.settings.dataFolder}/)`);
      return;
    }
    const byPath = new Map(files.map((f) => [f.path, f]));
    new ChoiceModal(this.app, [...byPath.keys()].sort(), "Data file", (path) => {
      const f = byPath.get(path);
      if (/\.(mol|sdf|smi)$/i.test(f.name)) {
        editor.replaceSelection("```smiles\nfile: " + f.path + "\n```\n");
        return;
      }
      const kinds = {
        "cyclic voltammogram (cv)": "```cv\nfile: {f}\nlabel: {b}\npeaks: true\n```\n",
        "electrolysis: current vs time (ca)": "```ca\nfile: {f}\n```\n",
        "spectrum or any x\u2013y data (plot)": "```plot\nfile: {f}\nlabel: {b}\npeaks: 3\n```\n",
        "charge for Faradaic efficiency (faradaic)": "```faradaic\nfile: {f}\nproduct | 2 e | 10 \xB5mol\n```\n"
      };
      new ChoiceModal(this.app, Object.keys(kinds), "Block", (k) => editor.replaceSelection(kinds[k].replace("{f}", f.path).replace("{b}", f.basename))).open();
    }).open();
  }
  async copySi(file) {
    const text = siText(await this.app.vault.read(file), { freq: this.settings.nmrFrequency, solvent: this.settings.nmrSolvent });
    if (!text.trim()) {
      new import_obsidian12.Notice("No Characterization section with data found in this note");
      return;
    }
    await navigator.clipboard.writeText(text);
    new import_obsidian12.Notice("Characterization text copied");
  }
  compileSi() {
    const all = "All experiments with status done";
    new ChoiceModal(this.app, [all, ...this.projectNames()], "Project", async (choice) => {
      const exps = this.experimentFiles().map((f) => ({ f, fm: this.app.metadataCache.getFileCache(f)?.frontmatter ?? {} })).filter(({ fm }) => choice === all ? String(fm.status).toLowerCase() === "done" : String(fm.project ?? "").replace(/^\[\[|\]\]$/g, "").split("|")[0] === choice).sort((a, b) => String(a.fm.id ?? a.f.basename).localeCompare(String(b.fm.id ?? b.f.basename), void 0, { numeric: true }));
      const parts = [];
      let n = 0;
      for (const { f, fm } of exps) {
        const text = siText(await this.app.vault.read(f), { freq: this.settings.nmrFrequency, solvent: this.settings.nmrSolvent });
        if (!text.trim()) continue;
        n++;
        const product = fm.product ? ` \u2014 ${String(fm.product).replace(/^\[\[|\]\]$/g, "").split("|").pop()}` : "";
        parts.push(`### ${fm.title ?? f.basename}${product}
*From [[${f.basename}|${fm.id ?? f.basename}]].*

${text}
`);
      }
      if (!n) {
        new import_obsidian12.Notice("None of these experiments has a Characterization section with data yet");
        return;
      }
      const date = isoDate(/* @__PURE__ */ new Date());
      const title = choice === all ? "Supporting information" : `Supporting information \u2014 ${choice}`;
      const body = `---
type: si
date: ${date}
source: ${JSON.stringify(choice)}
---
# ${title}

Compiled ${date} from ${n} experiment${n === 1 ? "" : "s"}. Edit freely; run the command again for a fresh copy. Export with \u201CExport to PDF\u201D.

## General methods

(Instruments, solvents and reference standards.)

## Experimental procedures and characterization data

${parts.join("\n")}`;
      const file = await this.app.vault.create(await this.uniquePath(this.settings.exportsFolder, safeFileName(`${title} ${date}`)), body);
      await this.app.workspace.getLeaf(false).openFile(file);
    }).open();
  }
  async exportCsv() {
    const cols = ["id", "title", "date", "status", "completed", "project", "kind", "author", "product", "yield", "scale_mmol", "file"];
    const rows = this.experimentFiles().map((f) => ({ ...this.app.metadataCache.getFileCache(f)?.frontmatter ?? {}, file: f.path })).sort((a, b) => String(a.id ?? "").localeCompare(String(b.id ?? ""), void 0, { numeric: true }));
    const path = await this.uniquePath(this.settings.exportsFolder, `experiments ${isoDate(/* @__PURE__ */ new Date())}`, "csv");
    await this.app.vault.create(path, toCsv(rows, cols));
    new import_obsidian12.Notice(`Saved ${rows.length} experiments to ${path}`);
  }
  async exportBibtex() {
    const papers = this.app.vault.getMarkdownFiles().map((f) => this.app.metadataCache.getFileCache(f)?.frontmatter).filter((fm) => fm?.type === "paper" && typeof fm.title === "string" && !String(fm.title).includes("{{"));
    if (!papers.length) {
      new import_obsidian12.Notice("No literature notes (type: paper) found");
      return;
    }
    const path = (0, import_obsidian12.normalizePath)(`${this.settings.exportsFolder}/library.bib`);
    await this.ensureFolder(this.settings.exportsFolder);
    const text = papers.map(bibtex).join("\n");
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian12.TFile) await this.app.vault.modify(existing, text);
    else await this.app.vault.create(path, text);
    new import_obsidian12.Notice(`Saved ${papers.length} references to ${path}`);
  }
  newProject() {
    new FieldsModal(
      this.app,
      "New project",
      [
        { key: "title", name: "Name", placeholder: "e.g. Electrocatalytic ketone hydrogenation", required: true },
        { key: "code", name: "Short code", placeholder: "e.g. ECH", desc: "Optional; handy in tables." },
        { key: "goal", name: "Aim", placeholder: "One sentence" }
      ],
      "Create",
      async (v) => {
        try {
          const template = await this.readTemplate("Project", "project");
          await this.createNote(this.settings.projectsFolder, safeFileName(v.title), template, { ...this.baseVars(), ...v });
        } catch (e) {
          new import_obsidian12.Notice(`Could not create the project: ${e.message}`);
        }
      }
    ).open();
  }
  newCompound() {
    new FieldsModal(
      this.app,
      "New compound",
      [
        { key: "title", name: "Name", placeholder: "e.g. [Cp*Ir(bpy)Cl]Cl", required: true },
        { key: "smiles", name: "SMILES", placeholder: "optional; fills formula, MW and InChIKey", desc: "Drawn with the bundled RDKit." },
        { key: "formula", name: "Formula", placeholder: "e.g. C20H23Cl2IrN2 or [Cp*Ir(bpy)Cl]Cl", onInput: formulaPreview },
        { key: "cas", name: "CAS number", placeholder: "optional" }
      ],
      "Create",
      async (v) => {
        try {
          const vars = { ...this.baseVars(), title: v.title, cas: v.cas, smiles: v.smiles ?? "", inchikey: "" };
          if (v.smiles?.trim() && this.settings.rdkit) {
            try {
              const rd = await getRdkit(this.app, this.pluginDir);
              const mol = readMol(rd, v.smiles);
              const info = molInfo(rd, mol);
              mol.delete();
              vars.smiles = info.smiles;
              vars.inchikey = info.inchikey ?? "";
              if (!v.formula?.trim()) v.formula = info.formula;
            } catch (e) {
              new import_obsidian12.Notice(`SMILES not used: ${e.message}`);
            }
          }
          const parsed = tryParseFormula(v.formula || v.title);
          vars.formula = parsed ? hillFormula(parsed.counts) : v.formula;
          vars.formula_input = v.formula || (parsed ? v.title : "");
          vars.mw = parsed ? formatMolarMass(molarMass(parsed.counts)) : "";
          const template = await this.readTemplate("Compound", "compound");
          await this.createNote(this.settings.compoundsFolder, safeFileName(v.title), template, vars);
        } catch (e) {
          new import_obsidian12.Notice(`Could not create the compound: ${e.message}`);
        }
      }
    ).open();
  }
  newFromTemplate() {
    const skip = /^(experiment|compound|paper|project|daily)/i;
    const names = this.markdownIn(this.settings.templatesFolder).map((f) => f.basename).filter((n) => !skip.test(n)).sort();
    if (!names.length) {
      new import_obsidian12.Notice(`No other templates in ${this.settings.templatesFolder}/`);
      return;
    }
    new ChoiceModal(this.app, names, "Template", (name) => {
      new FieldsModal(this.app, name, [{ key: "title", name: "Title", placeholder: `${name} ${isoDate(/* @__PURE__ */ new Date())}`, required: false }], "Create", async (v) => {
        const title = v.title?.trim() || `${name} ${isoDate(/* @__PURE__ */ new Date())}`;
        const template = await this.readTemplate(name, "note");
        const file = this.markdownIn(this.settings.templatesFolder).find((f) => f.basename === name);
        const folderProp = file ? this.app.metadataCache.getFileCache(file)?.frontmatter?.folder : void 0;
        const folder = typeof folderProp === "string" && folderProp.trim() ? folderProp.trim() : name.replace(/\s.*$/, "") + "s";
        await this.createNote(folder, safeFileName(title), template.replace(/^(---[\s\S]*?)^folder:.*\r?\n/m, "$1"), { ...this.baseVars(), title, kind: name.toLowerCase() });
      }).open();
    }).open();
  }
  newPaper() {
    new FieldsModal(
      this.app,
      "Literature note from DOI",
      [{ key: "doi", name: "DOI or link", placeholder: "10.1021/jacs.... or https://doi.org/...", required: true, desc: this.settings.allowCrossref ? "Details are looked up at Crossref (the notebook's only online feature; it can be turned off in settings)." : "Offline mode: you fill in the details yourself." }],
      this.settings.allowCrossref ? "Look up" : "Create",
      async (v) => {
        const doi = cleanDoi(v.doi);
        if (!doi) {
          new import_obsidian12.Notice("That doesn't look like a DOI (10.xxxx/...)");
          return;
        }
        const existing = this.markdownIn(this.settings.literatureFolder).find(
          (f) => String(this.app.metadataCache.getFileCache(f)?.frontmatter?.doi ?? "").toLowerCase() === doi.toLowerCase()
        );
        if (existing) {
          new import_obsidian12.Notice("You already have a note for this paper");
          await this.app.workspace.getLeaf(false).openFile(existing);
          return;
        }
        let vars = { doi, title: "", authors: "", journal: "", year: "", volume: "", issue: "", pages: "", abstract: "", citation: `https://doi.org/${doi}` };
        if (this.settings.allowCrossref) {
          try {
            const res = await (0, import_obsidian12.requestUrl)({ url: `https://api.crossref.org/works/${encodeURIComponent(doi)}`, throw: false });
            if (res.status === 200) vars = crossrefVars(res.json.message);
            else new import_obsidian12.Notice(res.status === 404 ? `Crossref has no record of ${doi}; fill the note in by hand` : `Crossref answered ${res.status}; fill the note in by hand`);
          } catch (e) {
            new import_obsidian12.Notice(`Could not reach Crossref (${e.message}); fill the note in by hand`);
          }
        }
        const template = await this.readTemplate("Paper", "paper");
        const name = vars.title ? paperFileName(vars) : safeFileName(doi.replace(/\//g, " "));
        const file = await this.createNote(this.settings.literatureFolder, name, template, { ...this.baseVars(), ...vars });
        if (!vars.title) await this.app.vault.process(file, (s) => s.replace(/^# *$/m, `# ${doi}`));
      }
    ).open();
  }
};
