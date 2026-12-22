/**
 * NMR reference data: residual solvent signals and common impurities.
 * Source: G. R. Fulmer et al., Organometallics 2010, 29, 2176–2179 (which extends
 * H. E. Gottlieb, V. Kotlyar, A. Nudelman, J. Org. Chem. 1997, 62, 7512–7515).
 * Shifts in ppm at about 298 K; check the paper before relying on a value in print.
 */

export interface NmrSolvent {
  /** Name as usually written. */
  name: string;
  aliases: string[];
  /** Residual ¹H signal(s) used for referencing, ppm. */
  h: number[];
  /** ¹³C signal(s), ppm. */
  c: number[];
  /** Water (H2O/HOD) in this solvent, ppm. */
  water?: number;
}

export const NMR_SOLVENTS: NmrSolvent[] = [
  { name: "CDCl3", aliases: ["chloroform-d", "cdcl3", "chloroform"], h: [7.26], c: [77.16], water: 1.56 },
  { name: "CD2Cl2", aliases: ["dichloromethane-d2", "cd2cl2", "dcm-d2"], h: [5.32], c: [53.84], water: 1.52 },
  { name: "C6D6", aliases: ["benzene-d6", "c6d6"], h: [7.16], c: [128.06], water: 0.4 },
  { name: "CD3CN", aliases: ["acetonitrile-d3", "cd3cn", "mecn-d3"], h: [1.94], c: [1.32, 118.26], water: 2.13 },
  { name: "(CD3)2SO", aliases: ["dmso-d6", "dmso", "(cd3)2so"], h: [2.5], c: [39.52], water: 3.33 },
  { name: "(CD3)2CO", aliases: ["acetone-d6", "acetone", "(cd3)2co"], h: [2.05], c: [29.84, 206.26], water: 2.84 },
  { name: "CD3OD", aliases: ["methanol-d4", "cd3od", "meod"], h: [3.31], c: [49.0], water: 4.87 },
  { name: "D2O", aliases: ["d2o", "deuterium oxide"], h: [4.79], c: [] },
  { name: "THF-d8", aliases: ["thf-d8", "tetrahydrofuran-d8"], h: [3.58, 1.72], c: [67.21, 25.31], water: 2.46 },
  { name: "toluene-d8", aliases: ["toluene-d8", "c7d8", "tol-d8"], h: [2.08, 6.97, 7.01, 7.09], c: [20.43, 125.13, 127.96, 128.87, 137.48], water: 0.43 },
  { name: "pyridine-d5", aliases: ["pyridine-d5", "py-d5", "c5d5n"], h: [8.74, 7.58, 7.22], c: [150.35, 135.91, 123.87], water: 4.96 },
];

export function findSolvent(text: string | undefined): NmrSolvent | undefined {
  if (!text) return undefined;
  const t = text.trim().toLowerCase().replace(/\s+/g, "");
  return NMR_SOLVENTS.find((s) => s.name.toLowerCase() === t || s.aliases.includes(t));
}

/** ¹H shifts of common impurities, ppm (multiplicity in brackets where it helps tell them apart). */
export const NMR_IMPURITIES: { name: string; shifts: Record<string, string> }[] = [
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
  { name: "toluene", shifts: { CDCl3: "7.25–7.17, 2.36", CD3CN: "2.33", C6D6: "7.13–7.02, 2.11" } },
  { name: "triethylamine", shifts: { CDCl3: "2.53 (q), 1.03 (t)", CD3CN: "2.45 (q), 0.96 (t)", C6D6: "2.40 (q), 0.96 (t)" } },
  { name: "water", shifts: { CDCl3: "1.56", CD3CN: "2.13", C6D6: "0.40" } },
  { name: "grease (hydrocarbon)", shifts: { CDCl3: "1.26, 0.86", C6D6: "1.36, 0.92" } },
  { name: "silicone grease", shifts: { CDCl3: "0.07", C6D6: "0.29" } },
];

/** Usual reference compounds for other nuclei. */
export const NMR_REFERENCES: Record<string, string> = {
  "1H": "residual solvent signal (or SiMe4 at 0 ppm)",
  "2H": "residual solvent signal",
  "13C": "solvent signal (or SiMe4 at 0 ppm)",
  "11B": "BF3·OEt2 (external, 0 ppm)",
  "15N": "MeNO2 or liquid NH3 (state which)",
  "19F": "CFCl3 (0 ppm) or C6F6 (−164.9 ppm)",
  "29Si": "SiMe4 (0 ppm)",
  "31P": "85% H3PO4 (external, 0 ppm)",
  "77Se": "Me2Se (0 ppm)",
  "119Sn": "SnMe4 (0 ppm)",
  "195Pt": "Na2PtCl6 in D2O (0 ppm)",
};
