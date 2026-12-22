/**
 * Common solvents and liquid reagents: formula and density (g/mL near 25 °C), so a
 * reagent table can turn a volume into mmol without you typing the density.
 * Values are those printed on common supplier labels; your bottle's label wins.
 */

export interface Liquid {
  names: string[];
  formula: string;
  density: number;
}

export const LIQUIDS: Liquid[] = [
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
  { names: ["N,N-diisopropylethylamine", "DIPEA", "iPr2NEt", "Hünig's base"], formula: "C8H19N", density: 0.742 },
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
  { names: ["boron trifluoride etherate", "BF3·OEt2", "BF3.OEt2"], formula: "C4H10BF3O", density: 1.15 },
];

const INDEX = new Map<string, Liquid>();
for (const l of LIQUIDS) for (const n of l.names) INDEX.set(n.toLowerCase(), l);

/** Finds a liquid by any of its names (case-insensitive). */
export function findLiquid(name: string): Liquid | undefined {
  return INDEX.get(name.trim().toLowerCase());
}
