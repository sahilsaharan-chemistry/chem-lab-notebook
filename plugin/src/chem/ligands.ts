/**
 * Ligand classes for electron counting in the covalent bond classification
 * (M. L. H. Green, J. Organomet. Chem. 1995, 500, 127): L donates 2 electrons,
 * X donates 1 (neutral counting), Z accepts 2 and donates none.
 */

export interface LigandClass {
  L: number;
  X: number;
  Z: number;
}

export interface LigandDef extends LigandClass {
  names: string[];
  /** Other classes by hapticity (η) or denticity (κ). */
  by?: Record<number, LigandClass>;
  note?: string;
}

const c = (L: number, X: number, Z = 0): LigandClass => ({ L, X, Z });

export const LIGANDS: LigandDef[] = [
  // L (2 e)
  { names: ["CO", "carbonyl"], ...c(1, 0) },
  { names: ["CNR", "CNMe", "CNtBu", "CNXyl", "CNAr", "isocyanide"], ...c(1, 0) },
  { names: ["PR3", "PPh3", "PMe3", "PEt3", "PCy3", "PtBu3", "PMe2Ph", "PMePh2", "P(OMe)3", "P(OPh)3", "P(OEt)3", "AsPh3", "phosphine", "phosphite"], ...c(1, 0) },
  { names: ["NH3", "NMe3", "NEt3", "amine", "DMAP", "quinuclidine"], ...c(1, 0) },
  { names: ["py", "pyridine", "pyr", "lutidine", "picoline"], ...c(1, 0) },
  { names: ["MeCN", "NCMe", "CH3CN", "acetonitrile", "PhCN", "NCPh", "nitrile"], ...c(1, 0) },
  { names: ["THF", "Et2O", "OEt2", "DME (κ1)", "H2O", "OH2", "aqua", "MeOH", "acetone", "DMF", "OPPh3", "ether"], ...c(1, 0) },
  { names: ["DMSO", "SMe2", "Me2S", "tht", "thioether"], ...c(1, 0) },
  { names: ["N2", "dinitrogen"], ...c(1, 0) },
  { names: ["H2", "dihydrogen"], ...c(1, 0), note: "η²-H₂ (σ complex)" },
  { names: ["C2H4", "ethylene", "alkene", "olefin", "alkyne", "C2H2"], ...c(1, 0), note: "η²" },
  { names: ["NHC", "IMes", "IPr", "SIMes", "SIPr", "ICy", "IMe", "IAd", "ItBu", "CAAC", "carbene (Fischer)"], ...c(1, 0) },
  // L2 (4 e)
  { names: ["bpy", "bipy", "2,2'-bipyridine", "dmbpy", "dtbbpy", "dtbpy", "4,4'-dtbbpy", "phen", "1,10-phenanthroline", "bpz", "diimine"], ...c(2, 0) },
  { names: ["tmeda", "en", "ethylenediamine", "dme", "diamine"], ...c(2, 0) },
  { names: ["dppe", "dppp", "dppb", "dppf", "dppm", "dmpe", "dcpe", "dcpp", "xantphos", "binap", "BINAP", "DPEphos", "diphosphine"], ...c(2, 0) },
  { names: ["cod", "COD", "1,5-cyclooctadiene", "nbd", "norbornadiene", "diene", "butadiene"], ...c(2, 0), note: "η⁴ diene" },
  // L3 (6 e)
  { names: ["tpy", "terpy", "terpyridine", "tacn", "Me3tacn", "tmtacn", "triphos", "tpm", "Tpm"], ...c(3, 0) },
  {
    names: ["arene", "C6H6", "benzene", "C6Me6", "hexamethylbenzene", "p-cymene", "cymene", "mesitylene", "toluene"],
    ...c(3, 0),
    by: { 2: c(1, 0), 4: c(2, 0), 6: c(3, 0) },
    note: "η⁶ unless written otherwise",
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
  { names: ["COMe", "C(O)Me", "COR", "C(O)R", "acyl", "CO2Me", "CHO", "formyl"], ...c(0, 1), note: "η¹-acyl" },
  { names: ["OCHO", "formate", "HCO2", "HCOO", "O2CH"], ...c(0, 1), by: { 1: c(0, 1), 2: c(1, 1) }, note: "κ¹ unless written κ²" },
  { names: ["OAc", "acetate", "O2CMe", "OPiv", "pivalate", "OBz", "benzoate", "carboxylate", "O2CR", "TFA", "OCOCF3"], ...c(0, 1), by: { 1: c(0, 1), 2: c(1, 1) }, note: "κ¹ unless written κ²" },
  { names: ["M-M", "M–M", "metal-metal bond"], ...c(0, 1), note: "each metal–metal bond adds one electron" },
  // LX (3 e)
  { names: ["allyl", "C3H5", "methallyl", "crotyl"], ...c(1, 1), by: { 1: c(0, 1), 3: c(1, 1) }, note: "η³ unless written η¹" },
  { names: ["acac", "hfac", "tfac", "dpm", "tmhd", "acetylacetonate", "diketonate"], ...c(1, 1) },
  { names: ["ppy", "2-phenylpyridyl", "bzq", "benzo[h]quinolinyl", "piq", "dfppy", "F2ppy", "cyclometalated"], ...c(1, 1) },
  { names: ["pic", "picolinate", "quinolinolate", "8-quinolinolate", "oxinate", "amidinate", "guanidinate"], ...c(1, 1) },
  { names: ["NO", "nitrosyl", "NO (linear)"], ...c(1, 1), note: "linear NO counted as 3 e (bent NO is X)" },
  { names: ["μ-Cl", "mu-Cl", "μ-Br", "mu-Br", "μ-I", "μ-OR", "μ-OMe", "bridging halide"], ...c(1, 1), note: "bridging: 1 e to one metal and 2 e to the other" },
  { names: ["Bp", "H2B(pz)2", "dihydrobis(pyrazolyl)borate"], ...c(1, 1) },
  // L2X (5 e)
  {
    names: ["Cp", "C5H5", "cyclopentadienyl", "Cp*", "C5Me5", "Cp'", "C5H4Me", "MeCp", "CpMe", "Ind", "indenyl", "Flu", "fluorenyl", "Cpttt", "Cp^tt"],
    ...c(2, 1),
    by: { 1: c(0, 1), 3: c(1, 1), 5: c(2, 1) },
    note: "η⁵ unless written otherwise",
  },
  { names: ["Tp", "Tp*", "TpMe2", "HB(pz)3", "tris(pyrazolyl)borate", "Tm", "tris(mercaptoimidazolyl)borate"], ...c(2, 1), note: "κ³" },
  { names: ["PCP", "POCOP", "NCN", "PNP", "PNP-amido", "pincer (anionic)", "CNC (anionic)", "PCP pincer"], ...c(2, 1), note: "anionic pincer, κ³" },
  { names: ["pentadienyl"], ...c(2, 1), by: { 1: c(0, 1), 3: c(1, 1), 5: c(2, 1) } },
  // L3 neutral pincers are under tpy; L2X2 (6 e)
  { names: ["porphyrin", "por", "TPP", "OEP", "TMP", "phthalocyanine", "Pc", "salen", "salophen", "salan", "corrin"], ...c(2, 2), note: "dianionic macrocycle" },
  // X2
  { names: ["O", "oxo", "=O"], ...c(0, 2), note: "terminal oxo" },
  { names: ["S", "sulfido", "=S", "Se", "selenido"], ...c(0, 2) },
  { names: ["NR", "NAr", "NtBu", "NPh", "NMes", "imido", "=NR"], ...c(0, 2), note: "bent imido; linear imido is LX₂ (4 e)" },
  { names: ["CR2", "=CR2", "CHPh", "=CHPh", "CHtBu", "alkylidene", "carbene (Schrock)"], ...c(0, 2) },
  { names: ["O2", "peroxo", "η2-O2"], ...c(0, 2), note: "η²-peroxo" },
  { names: ["cat", "catecholate", "pinacolate", "ox", "oxalate", "C2O4", "CO3", "carbonate", "SO4", "sulfate"], ...c(0, 2), note: "κ² dianion" },
  // X3
  { names: ["N", "nitrido", "≡N"], ...c(0, 3) },
  { names: ["CR", "≡CR", "CtBu", "≡CtBu", "alkylidyne", "carbyne"], ...c(0, 3) },
  // LX2
  { names: ["NAr (linear)", "linear imido"], ...c(1, 2) },
  // Z (0 e)
  { names: ["BR3", "BPh3", "B(C6F5)3", "BCF", "BF3", "AlMe3", "AlCl3", "AlR3", "GaCl3", "borane"], ...c(0, 0, 1), note: "Lewis acid acceptor" },
];

const INDEX = new Map<string, LigandDef>();
for (const l of LIGANDS) for (const n of l.names) if (!INDEX.has(n)) INDEX.set(n, l);
const LOWER = new Map<string, LigandDef>();
for (const l of LIGANDS) for (const n of l.names) if (!LOWER.has(n.toLowerCase())) LOWER.set(n.toLowerCase(), l);

/** Finds a ligand by name: exact (case-sensitive) first, so "Cp" and "CP", "NO" and "No" stay apart. */
export function findLigand(name: string): LigandDef | undefined {
  return INDEX.get(name) ?? LOWER.get(name.toLowerCase());
}

/** d-block group number (3–12) of a transition metal by atomic number, or undefined. */
export function transitionGroup(z: number): number | undefined {
  if (z >= 21 && z <= 30) return z - 18;
  if (z >= 39 && z <= 48) return z - 36;
  if (z === 57 || z === 89) return 3;
  if (z >= 72 && z <= 80) return z - 68;
  return undefined;
}
