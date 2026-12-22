/**
 * The ```potential``` block: one potential on every common reference scale.
 *
 *   pH: 7                         (for RHE)
 *   fc: 0.40 V vs SCE             (where Fc+/Fc sits in your solvent; default +0.38 V vs SCE, MeCN)
 *   ref: Ag wire | fc 0.352 V     (a pseudo-reference calibrated against ferrocene)
 *   -1.20 V vs SCE
 *   0.25 V vs Ag/AgCl (3 M KCl)
 *
 * Aqueous values vs SHE at 25 °C; the Fc+/Fc line crosses a liquid junction and is
 * only as good as the conversion you give it. Pure logic.
 */
import { parseQuantity } from "../chem/units.ts";
import { blockLines, cells, keyValue, num } from "./common.ts";

export interface Reference {
  id: string;
  label: string;
  /** Potential of this reference vs SHE, V. */
  vsShe: number;
  note?: string;
  aliases: string[];
}

/** Aqueous reference electrodes at 25 °C, V vs SHE. */
export const REFERENCES: Reference[] = [
  { id: "she", label: "SHE", vsShe: 0, aliases: ["she", "nhe"] },
  { id: "sce", label: "SCE", vsShe: 0.241, aliases: ["sce", "saturatedcalomel", "hg/hg2cl2", "hghg2cl2"] },
  { id: "agclsat", label: "Ag/AgCl (sat. KCl)", vsShe: 0.197, aliases: ["ag/agcl", "agagcl", "ag/agcl(sat.kcl)", "ag/agclsatkcl", "ag/agcl(satkcl)", "ag/agcl(saturatedkcl)", "ag/agclsat"] },
  { id: "agcl3", label: "Ag/AgCl (3 M KCl)", vsShe: 0.21, aliases: ["ag/agcl(3mkcl)", "ag/agcl3mkcl", "ag/agcl(3m)", "ag/agcl3m"] },
  { id: "agcl35", label: "Ag/AgCl (3.5 M KCl)", vsShe: 0.205, aliases: ["ag/agcl(3.5mkcl)", "ag/agcl3.5mkcl", "ag/agcl(3.5m)"] },
  { id: "agcl1", label: "Ag/AgCl (1 M KCl)", vsShe: 0.235, aliases: ["ag/agcl(1mkcl)", "ag/agcl1mkcl", "ag/agcl(1m)"] },
  { id: "hgo", label: "Hg/HgO (1 M KOH)", vsShe: 0.098, aliases: ["hg/hgo", "hghgo", "hg/hgo(1mkoh)", "mmo"] },
  { id: "mse", label: "Hg/Hg₂SO₄ (sat. K₂SO₄)", vsShe: 0.64, aliases: ["mse", "hg/hg2so4", "hghg2so4", "mercurysulfate"] },
];

/** Fc+/Fc in MeCN vs SCE (V. V. Pavlishchuk, A. W. Addison, Inorg. Chim. Acta 2000, 298, 97). */
export const FC_VS_SCE_MECN = 0.38;

export function normRef(text: string): string {
  return text.toLowerCase().replace(/[\s.,·]/g, "").replace(/saturated/g, "sat").replace(/₂/g, "2").replace(/⁺/g, "+");
}

export interface PotentialRow {
  line: number;
  input: string;
  value?: number;
  from?: string;
  /** Same potential on each scale. */
  on: { label: string; value: number; note?: string }[];
  error?: string;
}

export interface PotentialResult {
  pH?: number;
  fcVsShe: number;
  fcNote: string;
  custom: Reference[];
  rows: PotentialRow[];
  messages: string[];
}

function readPotential(text: string): number | undefined {
  const q = parseQuantity(text, ["potential"]);
  if (q && !q.rest) return q.value;
  return num(text);
}

export function parsePotentials(source: string): PotentialResult {
  const res: PotentialResult = {
    fcVsShe: FC_VS_SCE_MECN + 0.241,
    fcNote: "Fc⁺/Fc taken as +0.38 V vs SCE (MeCN)",
    custom: [],
    rows: [],
    messages: [],
  };
  const lines = blockLines(source);
  const pending: { n: number; text: string }[] = [];
  const customFc: { name: string; fc: number }[] = [];
  const findRef = (name: string): Reference | undefined => {
    const k = normRef(name);
    return [...REFERENCES, ...res.custom].find((r) => r.aliases.includes(k) || normRef(r.label) === k);
  };
  // options first, so their order in the block does not matter
  for (const { n, text } of lines) {
    const kv = keyValue(text);
    if (kv && kv.key === "ph") {
      const v = num(kv.value);
      if (v === undefined) res.messages.push(`pH "${kv.value}" should be a number`);
      else res.pH = v;
    } else if (kv && (kv.key === "fc" || kv.key === "ferrocene")) {
      const m = /^(.+?)\s+vs\.?\s+(.+)$/i.exec(kv.value);
      const v = m ? readPotential(m[1]) : undefined;
      const ref = m ? findRef(m[2]) : undefined;
      if (v === undefined || !m) res.messages.push(`fc: "${kv.value}" should read like 0.40 V vs SCE`);
      else if (!ref) {
        // a non-aqueous or pseudo-reference (Ag/AgNO3, Ag wire …): define it through ferrocene
        customFc.push({ name: m[2].trim(), fc: v });
      } else {
        res.fcVsShe = v + ref.vsShe;
        res.fcNote = `Fc⁺/Fc taken as ${v >= 0 ? "+" : ""}${v} V vs ${ref.label}`;
      }
    } else if (kv && (kv.key === "ref" || kv.key === "reference")) {
      const parts = cells(kv.value);
      const fcCell = parts.slice(1).find((p) => /^fc\b/i.test(p));
      const v = fcCell ? readPotential(fcCell.replace(/^fc\s*[:=]?\s*/i, "")) : undefined;
      if (!parts[0] || v === undefined) res.messages.push(`ref: "${kv.value}" should read like Ag wire | fc 0.352 V (where Fc+/Fc appears vs this reference)`);
      else customFc.push({ name: parts[0], fc: v });
    } else pending.push({ n, text });
  }
  for (const c of customFc) {
    res.custom.push({ id: `custom-${normRef(c.name)}`, label: c.name, vsShe: res.fcVsShe - c.fc, aliases: [normRef(c.name)], note: `calibrated: Fc⁺/Fc at ${c.fc} V` });
  }

  const scales = (): { label: string; vsShe: number; note?: string }[] => {
    const list: { label: string; vsShe: number; note?: string }[] = [
      { label: "Fc⁺/Fc", vsShe: res.fcVsShe, note: res.fcNote },
      ...REFERENCES.filter((r) => r.id !== "agcl35" && r.id !== "agcl1").map((r) => ({ label: r.label, vsShe: r.vsShe })),
    ];
    if (res.pH !== undefined) list.push({ label: `RHE (pH ${res.pH})`, vsShe: -0.05916 * res.pH });
    for (const c of res.custom) list.push({ label: c.label, vsShe: c.vsShe, note: c.note });
    return list;
  };

  for (const { n, text } of pending) {
    const row: PotentialRow = { line: n, input: text, on: [] };
    const m = /^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i.exec(text);
    if (!m) {
      row.error = `write "value V vs reference", e.g. -1.20 V vs SCE`;
      res.rows.push(row);
      continue;
    }
    const v = readPotential(m[1]);
    const refText = m[2].trim();
    let vsShe: number | undefined;
    if (/^(fc|fc\+?\/fc|fc\+\/0|fc\/fc\+|ferrocene|ferrocenium\/ferrocene)$/i.test(normRef(refText))) vsShe = res.fcVsShe;
    else if (/^rhe$/i.test(normRef(refText))) {
      if (res.pH === undefined) row.error = "add `pH:` to convert from RHE";
      else vsShe = -0.05916 * res.pH;
    } else vsShe = findRef(refText)?.vsShe;
    if (v === undefined) row.error = `"${m[1]}" is not a potential`;
    else if (vsShe === undefined && !row.error) row.error = `unknown reference "${refText}" (SCE, SHE, Ag/AgCl, Ag/AgCl (3 M KCl), Hg/HgO, MSE, RHE, Fc, or one defined with ref:)`;
    if (!row.error && v !== undefined && vsShe !== undefined) {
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
