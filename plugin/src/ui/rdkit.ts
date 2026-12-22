/**
 * Loads the RDKit MinimalLib (WebAssembly) bundled in the plugin folder, without
 * any network access, and draws molecules with it.
 */
import { normalizePath, type App } from "obsidian";
import { hillFormula, molarMass, monoisotopicMass, chargeLabel, type Counts } from "../chem/formula.ts";
import { countsFromRdkitJson } from "../chem/molecule.ts";

/** The part of the RDKit JS API the plugin uses. */
export interface RDMol {
  is_valid(): boolean;
  get_smiles(): string;
  get_inchi(): string;
  get_json(): string;
  get_molblock(): string;
  get_svg_with_highlights(details: string): string;
  get_substruct_match(q: RDMol): string;
  get_morgan_fp(details?: string): string;
  get_descriptors(): string;
  delete(): void;
}
export interface RDReaction {
  get_svg_with_highlights(details: string): string;
  delete(): void;
}
export interface RDKit {
  version(): string;
  get_mol(input: string, details?: string): RDMol | null;
  get_qmol(input: string): RDMol | null;
  get_rxn(input: string, details?: string): RDReaction | null;
  get_inchikey_for_inchi(inchi: string): string;
}

let loading: Promise<RDKit> | undefined;

/** RDKit, loaded once from <plugin dir>/rdkit/. */
export function getRdkit(app: App, pluginDir: string): Promise<RDKit> {
  if (!loading) {
    loading = (async () => {
      const dir = normalizePath(`${pluginDir}/rdkit`);
      const js = await app.vault.adapter.read(`${dir}/RDKit_minimal.js`);
      const wasm = await app.vault.adapter.readBinary(`${dir}/RDKit_minimal.wasm`);
      const module = { exports: {} as unknown };
      // The Emscripten loader defines initRDKitModule; evaluate it in a function scope.
      const factory = new Function("module", "exports", `${js}\n;return typeof initRDKitModule !== "undefined" ? initRDKitModule : module.exports;`);
      const init = factory(module, module.exports) as (opts: { locateFile: (path: string) => string }) => Promise<RDKit>;
      // The loader fetches the .wasm by URL; hand it the bytes already read from the vault.
      const url = URL.createObjectURL(new Blob([wasm], { type: "application/wasm" }));
      try {
        return await init({ locateFile: () => url });
      } finally {
        URL.revokeObjectURL(url);
      }
    })();
    loading.catch(() => (loading = undefined));
  }
  return loading;
}

export interface MolInfo {
  smiles: string;
  formula: string;
  charge: number;
  counts: Counts;
  mw: number;
  exact: number;
  inchi?: string;
  inchikey?: string;
}

export function molInfo(rd: RDKit, mol: RDMol): MolInfo {
  const { counts, charge } = countsFromRdkitJson(mol.get_json());
  let inchi: string | undefined, inchikey: string | undefined;
  try {
    inchi = mol.get_inchi() || undefined;
    if (inchi) inchikey = rd.get_inchikey_for_inchi(inchi) || undefined;
  } catch {
    // InChI is not defined for every structure (e.g. some organometallics)
  }
  return {
    smiles: mol.get_smiles(),
    formula: hillFormula(counts) + chargeLabel(charge),
    charge,
    counts,
    mw: molarMass(counts),
    exact: monoisotopicMass(counts),
    inchi,
    inchikey,
  };
}

/** Appends an RDKit SVG string as a DOM node (parsed, not innerHTML). */
export function appendSvg(parent: HTMLElement, svgText: string): SVGSVGElement | undefined {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const node = doc.documentElement;
  if (!node || node.nodeName !== "svg") return undefined;
  const svg = document.importNode(node, true) as unknown as SVGSVGElement;
  svg.removeAttribute("width");
  svg.removeAttribute("height");
  parent.appendChild(svg);
  return svg;
}

export interface DrawOptions {
  width?: number;
  height?: number;
  highlight?: { atoms: number[]; bonds: number[] };
}

export function drawMol(parent: HTMLElement, mol: RDMol, o: DrawOptions = {}): void {
  const details: Record<string, unknown> = {
    width: o.width ?? 320,
    height: o.height ?? 220,
    backgroundColour: [1, 1, 1, 0],
    bondLineWidth: 1.6,
    fixedBondLength: 28,
    padding: 0.08,
    ...(o.highlight ?? {}),
  };
  const box = parent.createDiv({ cls: "chem-nb-mol" });
  appendSvg(box, mol.get_svg_with_highlights(JSON.stringify(details)));
}

/** Reads SMILES or a molfile into an RDKit molecule, or throws with a readable message. */
export function readMol(rd: RDKit, input: string): RDMol {
  const mol = rd.get_mol(input.trim(), JSON.stringify({ removeHs: false }));
  if (!mol || !mol.is_valid()) {
    mol?.delete();
    throw new Error(`RDKit could not read "${input.length > 60 ? input.slice(0, 57) + "…" : input}"`);
  }
  return mol;
}
