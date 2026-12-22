/** Line reading shared by the code blocks. Pure logic. */

export interface Line {
  /** 1-based line number in the block. */
  n: number;
  text: string;
}

/** Non-empty lines with `# comments` removed. */
export function blockLines(source: string): Line[] {
  const out: Line[] = [];
  source.split(/\r?\n/).forEach((raw, i) => {
    const text = raw.replace(/(^|\s)#.*$/, "").trim();
    if (text) out.push({ n: i + 1, text });
  });
  return out;
}

/** "key: value" (key of letters, digits, spaces, °, _ and -) or undefined. */
export function keyValue(text: string): { key: string; value: string } | undefined {
  const m = /^([A-Za-zΔδ°_][\w Δδ°'-]*?)\s*:\s*(.*)$/u.exec(text);
  if (!m || m[1].includes("|")) return undefined;
  return { key: m[1].trim().toLowerCase().replace(/[\s-]+/g, "_"), value: m[2].trim() };
}

/** Splits on "|" and trims, dropping outer pipes of Markdown-table rows. */
export function cells(text: string): string[] {
  return text.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

/** A Markdown table separator row such as |---|:--:|. */
export function isSeparatorRow(text: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test(text);
}

/** Plain number with optional Unicode minus, or undefined. */
export function num(text: string | undefined): number | undefined {
  if (text === undefined) return undefined;
  const t = text.trim().replace(/[\u2212\u2013]/g, "-").replace(/^\+/, "");
  if (!/^-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return undefined;
  return parseFloat(t);
}

export function truthy(text: string | undefined): boolean {
  return /^(true|yes|on|1|y)$/i.test((text ?? "").trim());
}

/** Formats a number with a Unicode minus sign. */
export function signed(v: number, decimals: number, plus = false): string {
  const s = v.toFixed(decimals);
  if (s.startsWith("-")) return /^-0(\.0+)?$/.test(s) ? s.slice(1) : "−" + s.slice(1);
  return plus && v > 0 ? "+" + s : s;
}
