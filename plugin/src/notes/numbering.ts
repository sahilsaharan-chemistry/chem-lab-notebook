/**
 * Notebook and page numbering, like a paper lab notebook: experiments are pages of numbered notebooks.
 * Page 47 of notebook 3 gets the ID PREFIX-3-047 and lives in Experiments/Notebook 03/. Pure logic.
 */

export interface PageRef {
  notebook: number;
  page: number;
}

/** "SS-3-047". */
export function pageId(prefix: string, notebook: number, page: number, digits: number): string {
  return `${prefix}-${notebook}-${String(page).padStart(digits, "0")}`;
}

/** "Notebook 03": two digits so the folders sort in order. */
export function notebookName(notebook: number): string {
  return `Notebook ${String(notebook).padStart(2, "0")}`;
}

/** Reads notebook and page from an ID such as "SS-3-047" (any prefix of letters, digits and dots). */
export function parsePageId(id: string): PageRef | undefined {
  const m = /^[A-Za-z0-9.]+-(\d{1,4})-(\d{1,5})(?:\b|$)/.exec(id.trim());
  if (!m) return undefined;
  const notebook = parseInt(m[1], 10);
  const page = parseInt(m[2], 10);
  return notebook > 0 && page > 0 ? { notebook, page } : undefined;
}

/** Notebook and page of an experiment: from its notebook and page properties, else from its ID. */
export function pageOf(fm: Record<string, unknown> | undefined, basename = ""): PageRef | undefined {
  const int = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && /^\s*\d+\s*$/.test(v) ? parseInt(v, 10) : NaN);
  const nb = int(fm?.notebook);
  const pg = int(fm?.page);
  if (nb > 0 && pg > 0) return { notebook: nb, page: pg };
  return parsePageId(typeof fm?.id === "string" ? fm.id : "") ?? parsePageId(basename);
}

/**
 * Where the next page goes. Stays in `current` unless `pagesPerNotebook` is set and that notebook is full,
 * in which case it moves on to the next notebook (`newNotebook` true).
 */
export function nextPage(used: PageRef[], current: number, pagesPerNotebook = 0): PageRef & { newNotebook: boolean } {
  const nb = Math.max(1, Math.floor(current) || 1);
  const last = used.filter((p) => p.notebook === nb).reduce((m, p) => Math.max(m, p.page), 0);
  if (pagesPerNotebook > 0 && last >= pagesPerNotebook) {
    const next = Math.max(nb, ...used.map((p) => p.notebook)) + 1;
    return { notebook: next, page: 1, newNotebook: true };
  }
  return { notebook: nb, page: last + 1, newNotebook: false };
}

/** The number a new notebook should get: one past the highest in use or set. */
export function nextNotebook(used: PageRef[], current: number, notebooksWithContents: number[] = []): number {
  return Math.max(current || 0, ...used.map((p) => p.notebook), ...notebooksWithContents) + 1;
}

/** "3-47", "3.47", "3/47", "nb 3 p 47", "SS-3-047" → {3, 47}. */
export function parsePageQuery(q: string): PageRef | undefined {
  const s = q.trim();
  const id = parsePageId(s);
  if (id) return id;
  const m = /^(?:nb|notebook)?\s*(\d+)\s*(?:[-./,: ]|\s*p(?:age)?\.?)\s*(\d+)$/i.exec(s);
  return m ? { notebook: parseInt(m[1], 10), page: parseInt(m[2], 10) } : undefined;
}
