/**
 * GHS hazard statements and pictograms (UN Globally Harmonized System, Rev. 9 wording).
 * The pictogram and signal word a statement implies depend on the hazard category,
 * so the ones derived here are a guide: the supplier's safety data sheet decides.
 */

export const H_STATEMENTS: Record<string, string> = {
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
  EUH071: "Corrosive to the respiratory tract",
};

export const PICTOGRAMS: Record<string, string> = {
  GHS01: "Explosive",
  GHS02: "Flammable",
  GHS03: "Oxidizer",
  GHS04: "Gas under pressure",
  GHS05: "Corrosive",
  GHS06: "Acutely toxic",
  GHS07: "Harmful / irritant",
  GHS08: "Health hazard",
  GHS09: "Environmental hazard",
};

const PICTOGRAM_OF: [RegExp, string[]][] = [
  [/^H20[0-5]$|^H240$/, ["GHS01"]],
  [/^H241$/, ["GHS01", "GHS02"]],
  [/^H22[0-8]$|^H23[01]$|^H242$|^H25[0-2]$|^H26[01]$/, ["GHS02"]],
  [/^H27[0-2]$/, ["GHS03"]],
  [/^H28[01]$/, ["GHS04"]],
  [/^H290$|^H314$|^H318$|^EUH071$/, ["GHS05"]],
  [/^H30[01]$|^H31[01]$|^H33[01]$/, ["GHS06"]],
  [/^H302$|^H312$|^H332$|^H315$|^H317$|^H319$|^H335$|^H336$|^H420$/, ["GHS07"]],
  [/^H304$|^H334$|^H34[01]$|^H35[01]$|^H36[01]$|^H37[0-3]$/, ["GHS08"]],
  [/^H400$|^H41[01]$/, ["GHS09"]],
];

/** Statements whose category always carries "Danger". */
const DANGER = /^H(20[0-3]|220|222|224|225|230|231|240|241|250|260|270|271|300|301|304|310|311|314|318|330|331|334|340|350|360|370|372)$/;

/** Normalizes "h225", "H 225", "EUH 019" to "H225"/"EUH019"; undefined if not a statement code. */
export function normalizeCode(code: string): string | undefined {
  const m = /^(EUH|H|P)\s*-?\s*(\d{3})([a-zA-Z]{0,2})$/i.exec(code.trim());
  if (!m) return undefined;
  return `${m[1].toUpperCase()}${m[2]}${m[3]}`;
}

export interface HazardSummary {
  codes: string[];
  pictograms: string[];
  signal?: "Danger" | "Warning";
  unknown: string[];
}

/** Pictograms and signal word implied by a set of H statements (and any pictograms named directly). */
export function summarizeHazards(codes: string[], extraPictograms: string[] = []): HazardSummary {
  const set = new Set<string>();
  const unknown: string[] = [];
  const pics = new Set<string>();
  for (const raw of codes) {
    const c = normalizeCode(raw);
    if (!c) {
      const p = /^GHS0?([1-9])$/i.exec(raw.trim());
      if (p) pics.add(`GHS0${p[1]}`);
      else if (raw.trim()) unknown.push(raw.trim());
      continue;
    }
    if (c.startsWith("P")) continue;
    set.add(c);
  }
  for (const p of extraPictograms) {
    const m = /^GHS0?([1-9])$/i.exec(p.trim());
    if (m) pics.add(`GHS0${m[1]}`);
  }
  let signal: HazardSummary["signal"];
  for (const c of set) {
    for (const [re, ps] of PICTOGRAM_OF) if (re.test(c)) ps.forEach((p) => pics.add(p));
    if (DANGER.test(c)) signal = "Danger";
    else if (!signal && /^H/.test(c)) signal = "Warning";
  }
  // the exclamation mark is not used together with the skull and crossbones
  if (pics.has("GHS06")) pics.delete("GHS07");
  const codesSorted = [...set].sort((a, b) => a.replace(/^EU/, "Z").localeCompare(b.replace(/^EU/, "Z")));
  return { codes: codesSorted, pictograms: [...pics].sort(), signal, unknown };
}
