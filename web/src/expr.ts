/**
 * Expressions for Dataview queries and Bases filters: a tokenizer, a parser and an evaluator
 * covering the commonly used part of both languages.
 */

// ---------------------------------------------------------------- values

export class Link {
  path: string; // resolved file path, or the raw link text when unresolved
  display?: string;
  subpath: string;
  embed: boolean;
  constructor(path: string, display?: string, subpath = "", embed = false) {
    this.path = path;
    this.display = display;
    this.subpath = subpath;
    this.embed = embed;
  }
  toString(): string {
    return `[[${this.path}${this.subpath}${this.display ? `|${this.display}` : ""}]]`;
  }
}

export class DateValue {
  ms: number;
  hasTime: boolean;
  constructor(ms: number, hasTime = false) {
    this.ms = ms;
    this.hasTime = hasTime;
  }
}

export class Duration {
  ms: number;
  constructor(ms: number) {
    this.ms = ms;
  }
}

export class Lambda {
  params: string[];
  body: Node;
  scope: Scope;
  constructor(params: string[], body: Node, scope: Scope) {
    this.params = params;
    this.body = body;
    this.scope = scope;
  }
}

export type Value = null | number | string | boolean | Link | DateValue | Duration | Lambda | Value[] | { [k: string]: Value };

const DAY = 86400000;
const UNITS: Record<string, number> = {
  ms: 1, millisecond: 1, milliseconds: 1,
  s: 1000, sec: 1000, secs: 1000, second: 1000, seconds: 1000,
  m: 60000, min: 60000, mins: 60000, minute: 60000, minutes: 60000,
  h: 3600000, hr: 3600000, hrs: 3600000, hour: 3600000, hours: 3600000,
  d: DAY, day: DAY, days: DAY,
  w: 7 * DAY, wk: 7 * DAY, wks: 7 * DAY, week: 7 * DAY, weeks: 7 * DAY,
  mo: 30 * DAY, month: 30 * DAY, months: 30 * DAY,
  yr: 365 * DAY, yrs: 365 * DAY, year: 365 * DAY, years: 365 * DAY,
};

export function parseDuration(text: string): Duration | null {
  const re = /(-?\d+(?:\.\d+)?)\s*([a-z]+)/gi;
  let ms = 0;
  let any = false;
  for (const m of text.matchAll(re)) {
    const u = UNITS[m[2].toLowerCase()];
    if (u === undefined) return null;
    ms += parseFloat(m[1]) * u;
    any = true;
  }
  return any ? new Duration(ms) : null;
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?(Z|[+-]\d{2}:?\d{2})?$/;

/** Local-time date from an ISO string ("2026-12-18", "2026-12-18T14:05"). */
export function parseDate(text: string): DateValue | null {
  const m = ISO_DATE.exec(text.trim());
  if (!m) return null;
  if (m[7]) {
    const t = Date.parse(text.trim());
    return Number.isNaN(t) ? null : new DateValue(t, true);
  }
  const d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0, m[6] ? +m[6] : 0);
  return Number.isNaN(d.getTime()) ? null : new DateValue(d.getTime(), !!m[4]);
}

function startOfDay(ms: number): number {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function specialDate(word: string): DateValue | null {
  const now = Date.now();
  const today = startOfDay(now);
  const d = new Date(today);
  switch (word.toLowerCase()) {
    case "now":
      return new DateValue(now, true);
    case "today":
      return new DateValue(today);
    case "tomorrow":
      return new DateValue(today + DAY);
    case "yesterday":
      return new DateValue(today - DAY);
    case "sow":
      return new DateValue(today - ((d.getDay() + 6) % 7) * DAY);
    case "eow":
      return new DateValue(today + (6 - ((d.getDay() + 6) % 7)) * DAY);
    case "som":
      return new DateValue(new Date(d.getFullYear(), d.getMonth(), 1).getTime());
    case "eom":
      return new DateValue(new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime());
    case "soy":
      return new DateValue(new Date(d.getFullYear(), 0, 1).getTime());
    case "eoy":
      return new DateValue(new Date(d.getFullYear(), 11, 31).getTime());
  }
  return null;
}

// ---------------------------------------------------------------- tokens

export type Tok =
  | { t: "num"; v: number; s: number }
  | { t: "str"; v: string; s: number }
  | { t: "id"; v: string; s: number }
  | { t: "op"; v: string; s: number }
  | { t: "tag"; v: string; s: number }
  | { t: "link"; v: string; s: number }
  | { t: "raw"; v: string; s: number } // date(...) / dur(...) literal text
  | { t: "eof"; v: ""; s: number };

const OPS = ["=>", "==", "!=", "<=", ">=", "&&", "||", "=", "<", ">", "+", "-", "*", "/", "%", "!", "(", ")", "[", "]", "{", "}", ",", ".", ":", "&", "|"];

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const s = i;
    if (c === '"' || c === "'") {
      let v = "";
      i++;
      while (i < n && src[i] !== c) {
        if (src[i] === "\\" && i + 1 < n) {
          const e = src[++i];
          v += e === "n" ? "\n" : e === "t" ? "\t" : e;
        } else v += src[i];
        i++;
      }
      i++;
      out.push({ t: "str", v, s });
      continue;
    }
    if (c === "[" && src[i + 1] === "[") {
      const end = src.indexOf("]]", i + 2);
      if (end < 0) throw new Error("Unclosed [[link]]");
      out.push({ t: "link", v: src.slice(i + 2, end), s });
      i = end + 2;
      continue;
    }
    if (c === "#" && /[\p{L}\p{N}_/-]/u.test(src[i + 1] ?? "")) {
      let j = i + 1;
      while (j < n && /[\p{L}\p{N}_/-]/u.test(src[j])) j++;
      out.push({ t: "tag", v: src.slice(i, j), s });
      i = j;
      continue;
    }
    if (/\d/.test(c) || (c === "." && /\d/.test(src[i + 1] ?? ""))) {
      let j = i;
      while (j < n && /[\d.]/.test(src[j])) j++;
      if (src[j] === "e" || src[j] === "E") {
        j++;
        if (src[j] === "-" || src[j] === "+") j++;
        while (j < n && /\d/.test(src[j])) j++;
      }
      out.push({ t: "num", v: parseFloat(src.slice(i, j)), s });
      i = j;
      continue;
    }
    if (/[\p{L}_]/u.test(c)) {
      let j = i;
      while (j < n && (/[\p{L}\p{N}_]/u.test(src[j]) || (src[j] === "-" && /[\p{L}\p{N}_]/u.test(src[j + 1] ?? "") && /[\p{L}\p{N}_]/u.test(src[j - 1] ?? "")))) j++;
      const word = src.slice(i, j);
      // date(today), dur(7 days): keep the literal text unless it is a real expression
      if ((word === "date" || word === "dur") && src[j] === "(") {
        let depth = 0;
        let k = j;
        for (; k < n; k++) {
          if (src[k] === "(") depth++;
          else if (src[k] === ")" && --depth === 0) break;
        }
        const inner = src.slice(j + 1, k).trim();
        const literal = word === "date" ? /^(now|today|tomorrow|yesterday|sow|eow|som|eom|soy|eoy|\d{4}-\d{2}-\d{2}[\dT:.+\-Z ]*)$/i.test(inner) : /^-?[\d.]+\s*[a-z]+(\s*,?\s*-?[\d.]+\s*[a-z]+)*$/i.test(inner);
        if (literal) {
          out.push({ t: "raw", v: `${word}:${inner}`, s });
          i = k + 1;
          continue;
        }
      }
      out.push({ t: "id", v: word, s });
      i = j;
      continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (!op) throw new Error(`Unexpected "${c}"`);
    out.push({ t: "op", v: op, s });
    i += op.length;
  }
  out.push({ t: "eof", v: "", s: n });
  return out;
}

// ---------------------------------------------------------------- AST

export type Node =
  | { k: "lit"; v: Value }
  | { k: "var"; name: string }
  | { k: "member"; obj: Node; name: string }
  | { k: "index"; obj: Node; idx: Node }
  | { k: "call"; fn: Node; args: Node[] }
  | { k: "unary"; op: string; arg: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "lambda"; params: string[]; body: Node }
  | { k: "list"; items: Node[] }
  | { k: "obj"; entries: [string, Node][] };

export class Parser {
  i = 0;
  toks: Tok[];
  constructor(toks: Tok[]) {
    this.toks = toks;
  }
  peek(o = 0): Tok {
    return this.toks[Math.min(this.i + o, this.toks.length - 1)];
  }
  next(): Tok {
    return this.toks[this.i++];
  }
  isOp(v: string, o = 0): boolean {
    const t = this.peek(o);
    return t.t === "op" && t.v === v;
  }
  isWord(v: string, o = 0): boolean {
    const t = this.peek(o);
    return t.t === "id" && t.v.toLowerCase() === v;
  }
  expectOp(v: string): void {
    if (!this.isOp(v)) throw new Error(`Expected "${v}"${this.peek().t === "eof" ? " at the end" : ` near "${String(this.peek().v)}"`}`);
    this.i++;
  }

  expr(): Node {
    return this.or();
  }
  private or(): Node {
    let a = this.and();
    while (this.isWord("or") || this.isOp("||") || this.isOp("|")) {
      this.i++;
      a = { k: "bin", op: "or", a, b: this.and() };
    }
    return a;
  }
  private and(): Node {
    let a = this.cmp();
    while (this.isWord("and") || this.isOp("&&") || this.isOp("&")) {
      this.i++;
      a = { k: "bin", op: "and", a, b: this.cmp() };
    }
    return a;
  }
  private cmp(): Node {
    let a = this.add();
    for (;;) {
      const t = this.peek();
      if (t.t === "op" && ["=", "==", "!=", "<", ">", "<=", ">="].includes(t.v)) {
        this.i++;
        a = { k: "bin", op: t.v === "==" ? "=" : t.v, a, b: this.add() };
      } else return a;
    }
  }
  private add(): Node {
    let a = this.mul();
    for (;;) {
      const t = this.peek();
      if (t.t === "op" && (t.v === "+" || t.v === "-")) {
        this.i++;
        a = { k: "bin", op: t.v, a, b: this.mul() };
      } else return a;
    }
  }
  private mul(): Node {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (t.t === "op" && (t.v === "*" || t.v === "/" || t.v === "%")) {
        this.i++;
        a = { k: "bin", op: t.v, a, b: this.unary() };
      } else return a;
    }
  }
  private unary(): Node {
    if (this.isOp("!")) {
      this.i++;
      return { k: "unary", op: "!", arg: this.unary() };
    }
    if (this.isOp("-")) {
      this.i++;
      return { k: "unary", op: "-", arg: this.unary() };
    }
    return this.postfix();
  }
  private postfix(): Node {
    let a = this.primary();
    for (;;) {
      if (this.isOp(".")) {
        this.i++;
        const t = this.next();
        if (t.t !== "id") throw new Error("Expected a field name after '.'");
        a = { k: "member", obj: a, name: t.v };
      } else if (this.isOp("[")) {
        this.i++;
        const idx = this.expr();
        this.expectOp("]");
        a = { k: "index", obj: a, idx };
      } else if (this.isOp("(")) {
        this.i++;
        const args: Node[] = [];
        if (!this.isOp(")")) {
          do args.push(this.expr());
          while (this.isOp(",") && this.next());
        }
        this.expectOp(")");
        a = { k: "call", fn: a, args };
      } else return a;
    }
  }
  private lambdaAhead(): boolean {
    // ( a, b ) =>
    let j = 1;
    if (this.peek(j).t === "op" && this.peek(j).v === ")") return this.peek(j + 1).t === "op" && this.peek(j + 1).v === "=>";
    for (;;) {
      if (this.peek(j).t !== "id") return false;
      j++;
      const t = this.peek(j);
      if (t.t === "op" && t.v === ",") {
        j++;
        continue;
      }
      if (t.t === "op" && t.v === ")") return this.peek(j + 1).t === "op" && this.peek(j + 1).v === "=>";
      return false;
    }
  }
  private primary(): Node {
    const t = this.peek();
    if (t.t === "op" && t.v === "(") {
      if (this.lambdaAhead()) {
        this.i++;
        const params: string[] = [];
        while (!this.isOp(")")) {
          params.push(String(this.next().v));
          if (this.isOp(",")) this.i++;
        }
        this.i++;
        this.expectOp("=>");
        return { k: "lambda", params, body: this.expr() };
      }
      this.i++;
      const e = this.expr();
      this.expectOp(")");
      return e;
    }
    if (t.t === "op" && t.v === "[") {
      this.i++;
      const items: Node[] = [];
      if (!this.isOp("]")) {
        do items.push(this.expr());
        while (this.isOp(",") && this.next());
      }
      this.expectOp("]");
      return { k: "list", items };
    }
    if (t.t === "op" && t.v === "{") {
      this.i++;
      const entries: [string, Node][] = [];
      while (!this.isOp("}")) {
        const key = this.next();
        this.expectOp(":");
        entries.push([String(key.v), this.expr()]);
        if (this.isOp(",")) this.i++;
      }
      this.i++;
      return { k: "obj", entries };
    }
    this.i++;
    switch (t.t) {
      case "num":
        return { k: "lit", v: t.v };
      case "str":
        return { k: "lit", v: t.v };
      case "link":
        return { k: "lit", v: linkFromText(t.v) };
      case "tag":
        return { k: "lit", v: t.v };
      case "raw": {
        const [word, inner] = [t.v.slice(0, t.v.indexOf(":")), t.v.slice(t.v.indexOf(":") + 1)];
        if (word === "dur") return { k: "lit", v: parseDuration(inner) };
        return { k: "lit", v: specialDate(inner) ?? parseDate(inner) };
      }
      case "id": {
        const w = t.v.toLowerCase();
        if (w === "true") return { k: "lit", v: true };
        if (w === "false") return { k: "lit", v: false };
        if (w === "null") return { k: "lit", v: null };
        if (this.isOp("=>")) {
          this.i++;
          return { k: "lambda", params: [t.v], body: this.expr() };
        }
        return { k: "var", name: t.v };
      }
    }
    throw new Error(t.t === "eof" ? "The expression ends too early" : `Unexpected "${String(t.v)}"`);
  }
}

export function parseExpr(src: string): Node {
  const p = new Parser(tokenize(src));
  const e = p.expr();
  if (p.peek().t !== "eof") throw new Error(`Unexpected "${String(p.peek().v)}"`);
  return e;
}

export function linkFromText(inner: string): Link {
  const raw = inner.replace(/\\\|/g, "|");
  const bar = raw.indexOf("|");
  const target = bar >= 0 ? raw.slice(0, bar) : raw;
  const hash = target.indexOf("#");
  return new Link((hash >= 0 ? target.slice(0, hash) : target).trim(), bar >= 0 ? raw.slice(bar + 1).trim() : undefined, hash >= 0 ? target.slice(hash) : "");
}

// ---------------------------------------------------------------- evaluation

export interface Scope {
  get(name: string): Value | undefined;
  /** Resolves a link (path or name) to a page object; used by member access on links. */
  page?(link: Link): Value | undefined;
  /** Methods on special objects (Bases: file.inFolder()). */
  method?(obj: Value, name: string, args: Value[]): Value | undefined;
}

export const isObj = (v: Value): v is { [k: string]: Value } =>
  v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof Link) && !(v instanceof DateValue) && !(v instanceof Duration) && !(v instanceof Lambda);

export function truthy(v: Value | undefined): boolean {
  if (v === null || v === undefined || v === false || v === 0 || v === "") return false;
  if (Array.isArray(v)) return v.length > 0;
  if (isObj(v)) return Object.keys(v).length > 0;
  return true;
}

function typeRank(v: Value): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "boolean") return 1;
  if (typeof v === "number") return 2;
  if (v instanceof DateValue) return 3;
  if (v instanceof Duration) return 4;
  if (typeof v === "string") return 5;
  if (v instanceof Link) return 6;
  if (Array.isArray(v)) return 7;
  return 8;
}

export function linkName(l: Link): string {
  const p = l.path.replace(/\.md$/, "");
  return p.slice(p.lastIndexOf("/") + 1);
}

export function compare(a: Value | undefined, b: Value | undefined): number {
  a ??= null;
  b ??= null;
  const ra = typeRank(a);
  const rb = typeRank(b);
  // numbers and numeric strings compare as numbers
  if (ra !== rb) {
    if (typeof a === "number" && typeof b === "string" && b.trim() !== "" && !Number.isNaN(Number(b))) return a - Number(b);
    if (typeof b === "number" && typeof a === "string" && a.trim() !== "" && !Number.isNaN(Number(a))) return Number(a) - b;
    if (a instanceof Link && typeof b === "string") return compare(linkName(a), b);
    if (b instanceof Link && typeof a === "string") return compare(a, linkName(b));
    return ra - rb;
  }
  if (a === null) return 0;
  if (typeof a === "boolean") return Number(a) - Number(b);
  if (typeof a === "number") return a - (b as number);
  if (a instanceof DateValue) return a.ms - (b as DateValue).ms;
  if (a instanceof Duration) return a.ms - (b as Duration).ms;
  if (typeof a === "string") return a.localeCompare(b as string, undefined, { numeric: true });
  if (a instanceof Link) return a.path.localeCompare((b as Link).path);
  if (Array.isArray(a)) {
    const bb = b as Value[];
    for (let i = 0; i < Math.min(a.length, bb.length); i++) {
      const c = compare(a[i], bb[i]);
      if (c) return c;
    }
    return a.length - bb.length;
  }
  return JSON.stringify(a).localeCompare(JSON.stringify(b));
}

export function equals(a: Value | undefined, b: Value | undefined): boolean {
  a ??= null;
  b ??= null;
  if (a instanceof Link && b instanceof Link) return a.path === b.path;
  if (a instanceof Link && typeof b === "string") return linkName(a) === b || a.path === b;
  if (b instanceof Link && typeof a === "string") return linkName(b) === a || b.path === a;
  if (typeof a === "number" && typeof b === "string") return num(b) === a;
  if (typeof b === "number" && typeof a === "string") return num(a) === b;
  if (typeof a === "string" && typeof b === "string") return a === b;
  return typeRank(a) === typeRank(b) && compare(a, b) === 0;
}

export function toText(v: Value | undefined): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v instanceof Link) return v.display ?? linkName(v);
  if (v instanceof DateValue) return formatDate(v);
  if (v instanceof Duration) return formatDuration(v);
  if (Array.isArray(v)) return v.map(toText).join(", ");
  if (v instanceof Lambda) return "<function>";
  return JSON.stringify(v);
}

export function formatDate(d: DateValue, fmt?: string): string {
  const dt = new Date(d.ms);
  if (fmt) return formatPattern(dt, fmt);
  const day = dt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  return d.hasTime ? `${dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} - ${day}` : day;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Luxon/moment-style patterns: yyyy YYYY MM M MMMM MMM dd DD D d dddd EEEE ddd EEE HH H hh mm ss a A. */
export function formatPattern(dt: Date, fmt: string): string {
  const p2 = (n: number) => String(n).padStart(2, "0");
  const tokens: [RegExp, () => string][] = [
    [/^(yyyy|YYYY)/, () => String(dt.getFullYear())],
    [/^(yy|YY)/, () => String(dt.getFullYear()).slice(2)],
    [/^MMMM/, () => MONTHS[dt.getMonth()]],
    [/^MMM/, () => MONTHS[dt.getMonth()].slice(0, 3)],
    [/^MM/, () => p2(dt.getMonth() + 1)],
    [/^M/, () => String(dt.getMonth() + 1)],
    [/^(dddd|EEEE|cccc)/, () => WEEKDAYS[dt.getDay()]],
    [/^(ddd|EEE|ccc)/, () => WEEKDAYS[dt.getDay()].slice(0, 3)],
    [/^(dd|DD)/, () => p2(dt.getDate())],
    [/^(d|D)/, () => String(dt.getDate())],
    [/^HH/, () => p2(dt.getHours())],
    [/^H/, () => String(dt.getHours())],
    [/^hh/, () => p2(((dt.getHours() + 11) % 12) + 1)],
    [/^h/, () => String(((dt.getHours() + 11) % 12) + 1)],
    [/^mm/, () => p2(dt.getMinutes())],
    [/^ss/, () => p2(dt.getSeconds())],
    [/^(a|A)/, () => (dt.getHours() < 12 ? "AM" : "PM")],
  ];
  let out = "";
  let i = 0;
  while (i < fmt.length) {
    if (fmt[i] === "'" || fmt[i] === "[") {
      const close = fmt[i] === "'" ? "'" : "]";
      const j = fmt.indexOf(close, i + 1);
      out += fmt.slice(i + 1, j < 0 ? fmt.length : j);
      i = j < 0 ? fmt.length : j + 1;
      continue;
    }
    const rest = fmt.slice(i);
    const hit = tokens.find(([re]) => re.test(rest));
    if (hit) {
      const len = hit[0].exec(rest)![0].length;
      out += hit[1]();
      i += len;
    } else out += fmt[i++];
  }
  return out;
}

export function formatDuration(d: Duration): string {
  const parts: string[] = [];
  let ms = Math.abs(d.ms);
  for (const [u, size] of [["day", DAY], ["hour", 3600000], ["minute", 60000], ["second", 1000]] as [string, number][]) {
    const n = Math.floor(ms / size);
    if (n) parts.push(`${n} ${u}${n === 1 ? "" : "s"}`);
    ms -= n * size;
  }
  return (d.ms < 0 ? "-" : "") + (parts.join(", ") || "0 seconds");
}

function arith(op: string, a: Value, b: Value): Value {
  if (a === null || b === null) return null;
  if (op === "+" && (typeof a === "string" || typeof b === "string")) return toText(a) + toText(b);
  if (typeof a === "number" && typeof b === "number") {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return a / b;
      case "%":
        return a % b;
    }
  }
  if (a instanceof DateValue && b instanceof Duration) {
    if (op === "+") return new DateValue(a.ms + b.ms, a.hasTime);
    if (op === "-") return new DateValue(a.ms - b.ms, a.hasTime);
  }
  if (a instanceof Duration && b instanceof DateValue && op === "+") return new DateValue(b.ms + a.ms, b.hasTime);
  if (a instanceof DateValue && b instanceof DateValue && op === "-") return new Duration(a.ms - b.ms);
  if (a instanceof Duration && b instanceof Duration) {
    if (op === "+") return new Duration(a.ms + b.ms);
    if (op === "-") return new Duration(a.ms - b.ms);
  }
  if (a instanceof Duration && typeof b === "number") {
    if (op === "*") return new Duration(a.ms * b);
    if (op === "/") return new Duration(a.ms / b);
  }
  return null;
}

export function member(v: Value | undefined, name: string, scope?: Scope): Value {
  if (v === null || v === undefined) return null;
  if (Array.isArray(v)) {
    if (name === "length") return v.length;
    return v.map((x) => member(x, name, scope));
  }
  if (v instanceof Link) {
    const page = scope?.page?.(v);
    if (page !== undefined) return member(page, name, scope);
    if (name === "path") return v.path;
    if (name === "display") return v.display ?? null;
    return null;
  }
  if (v instanceof DateValue) {
    const d = new Date(v.ms);
    const parts: Record<string, number> = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds(), weekday: ((d.getDay() + 6) % 7) + 1 };
    return parts[name] ?? null;
  }
  if (v instanceof Duration) {
    const per: Record<string, number> = { days: DAY, hours: 3600000, minutes: 60000, seconds: 1000, weeks: 7 * DAY, months: 30 * DAY, years: 365 * DAY };
    return per[name] ? v.ms / per[name] : null;
  }
  if (typeof v === "string" && name === "length") return v.length;
  if (isObj(v)) {
    if (name in v) return v[name];
    const lower = name.toLowerCase();
    for (const k of Object.keys(v)) if (k.toLowerCase() === lower || sanitizeKey(k) === lower) return v[k];
    return null;
  }
  return null;
}

/** Dataview's normalized field name: "Reference electrode" → "reference-electrode". */
export function sanitizeKey(k: string): string {
  return k.trim().toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, "").replace(/\s+/g, "-");
}

export function evaluate(node: Node, scope: Scope): Value {
  switch (node.k) {
    case "lit":
      return node.v;
    case "var": {
      const v = scope.get(node.name);
      return v === undefined ? null : v;
    }
    case "member":
      return member(evaluate(node.obj, scope), node.name, scope);
    case "index": {
      const o = evaluate(node.obj, scope);
      const i = evaluate(node.idx, scope);
      if (Array.isArray(o) && typeof i === "number") return o[i < 0 ? o.length + i : i] ?? null;
      if (typeof o === "string" && typeof i === "number") return o[i] ?? null;
      if (typeof i === "string") return member(o, i, scope);
      return null;
    }
    case "list":
      return node.items.map((x) => evaluate(x, scope));
    case "obj":
      return Object.fromEntries(node.entries.map(([k, v]) => [k, evaluate(v, scope)]));
    case "lambda":
      return new Lambda(node.params, node.body, scope);
    case "unary": {
      const v = evaluate(node.arg, scope);
      if (node.op === "!") return !truthy(v);
      if (typeof v === "number") return -v;
      if (v instanceof Duration) return new Duration(-v.ms);
      return null;
    }
    case "bin": {
      if (node.op === "and") return truthy(evaluate(node.a, scope)) ? truthy(evaluate(node.b, scope)) : false;
      if (node.op === "or") return truthy(evaluate(node.a, scope)) ? true : truthy(evaluate(node.b, scope));
      const a = evaluate(node.a, scope);
      const b = evaluate(node.b, scope);
      switch (node.op) {
        case "=":
          return equals(a, b);
        case "!=":
          return !equals(a, b);
        case "<":
          return a !== null && b !== null && compare(a, b) < 0;
        case ">":
          return a !== null && b !== null && compare(a, b) > 0;
        case "<=":
          return a !== null && b !== null && compare(a, b) <= 0;
        case ">=":
          return a !== null && b !== null && compare(a, b) >= 0;
        default:
          return arith(node.op, a, b);
      }
    }
    case "call": {
      if (node.fn.k === "member") {
        // method call: obj.name(args) — Bases style, or a function stored in a field
        const obj = evaluate(node.fn.obj, scope);
        const args = node.args.map((a) => evaluate(a, scope));
        const special = scope.method?.(obj, node.fn.name, args);
        if (special !== undefined) return special;
        const fn = FUNCTIONS[node.fn.name.toLowerCase()];
        if (fn) return fn([obj, ...args], scope);
        throw new Error(`Unknown method ${node.fn.name}()`);
      }
      if (node.fn.k === "var") {
        const fn = FUNCTIONS[node.fn.name.toLowerCase()];
        if (!fn) {
          const v = scope.get(node.fn.name);
          if (v instanceof Lambda) return callLambda(v, node.args.map((a) => evaluate(a, scope)));
          throw new Error(`Unknown function ${node.fn.name}()`);
        }
        return fn(
          node.args.map((a) => evaluate(a, scope)),
          scope,
        );
      }
      const f = evaluate(node.fn, scope);
      if (f instanceof Lambda) return callLambda(f, node.args.map((a) => evaluate(a, scope)));
      throw new Error("Not a function");
    }
  }
}

export function callLambda(f: Lambda, args: Value[]): Value {
  const local = new Map<string, Value>(f.params.map((p, i) => [p, args[i] ?? null]));
  const scope: Scope = {
    get: (n) => (local.has(n) ? local.get(n) : f.scope.get(n)),
    page: f.scope.page,
    method: f.scope.method,
  };
  return evaluate(f.body, scope);
}

const asList = (v: Value | undefined): Value[] => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
const num = (v: Value | undefined): number | null => (typeof v === "number" ? v : typeof v === "string" && v.trim() && !Number.isNaN(Number(v)) ? Number(v) : null);
const fnArg = (v: Value | undefined): Lambda => {
  if (!(v instanceof Lambda)) throw new Error("Expected a function like (x) => ...");
  return v;
};

type Fn = (args: Value[], scope: Scope) => Value;

export const FUNCTIONS: Record<string, Fn> = {
  date: ([a, fmt]) => {
    if (a instanceof DateValue) return a;
    if (a instanceof Link) return parseDate(linkName(a));
    if (typeof a === "string") {
      if (typeof fmt === "string") return parseDate(a);
      return specialDate(a) ?? parseDate(a);
    }
    if (typeof a === "number") return new DateValue(a, true);
    return null;
  },
  dur: ([a]) => (a instanceof Duration ? a : typeof a === "string" ? parseDuration(a) : null),
  number: ([a]) => {
    if (typeof a === "number") return a;
    if (typeof a === "string") {
      const m = /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i.exec(a);
      return m ? parseFloat(m[0]) : null;
    }
    return null;
  },
  string: ([a]) => toText(a),
  link: ([a, display]) => (typeof a === "string" ? new Link(a, typeof display === "string" ? display : undefined) : a instanceof Link ? new Link(a.path, typeof display === "string" ? display : a.display, a.subpath) : null),
  embed: ([a]) => (a instanceof Link ? new Link(a.path, a.display, a.subpath, true) : null),
  elink: ([url, display]) => `[${toText(display ?? url)}](${toText(url)})`,
  typeof: ([a]) => (a === null ? "null" : Array.isArray(a) ? "array" : a instanceof Link ? "link" : a instanceof DateValue ? "date" : a instanceof Duration ? "duration" : a instanceof Lambda ? "function" : typeof a === "object" ? "object" : typeof a),
  length: ([a]) => (a === null || a === undefined ? 0 : Array.isArray(a) || typeof a === "string" ? a.length : isObj(a) ? Object.keys(a).length : 0),
  list: (args) => args,
  array: (args) => args,
  object: (args) => {
    const o: Record<string, Value> = {};
    for (let i = 0; i + 1 < args.length; i += 2) o[toText(args[i])] = args[i + 1];
    return o;
  },
  contains: ([a, b]) => {
    if (Array.isArray(a)) return a.some((x) => equals(x, b) || (typeof x === "string" && typeof b === "string" && x.includes(b)));
    if (typeof a === "string") return typeof b === "string" && a.includes(b);
    if (a instanceof Link) return typeof b === "string" && a.path.includes(b);
    if (isObj(a)) return typeof b === "string" && b in a;
    return false;
  },
  icontains: ([a, b]) => {
    const bb = toText(b).toLowerCase();
    if (Array.isArray(a)) return a.some((x) => toText(x).toLowerCase().includes(bb));
    return toText(a).toLowerCase().includes(bb);
  },
  econtains: ([a, b]) => (Array.isArray(a) ? a.some((x) => equals(x, b)) : typeof a === "string" ? a === b : false),
  containsword: ([a, b]) => new RegExp(`\\b${toText(b).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(toText(a)),
  lower: ([a]) => (a === null ? null : toText(a).toLowerCase()),
  upper: ([a]) => (a === null ? null : toText(a).toUpperCase()),
  replace: ([a, b, c]) => (typeof a === "string" ? a.split(toText(b)).join(toText(c)) : a ?? null),
  regextest: ([re, s]) => (s === null ? false : new RegExp(toText(re)).test(toText(s))),
  regexmatch: ([re, s]) => (s === null ? false : new RegExp(`^(?:${toText(re)})$`).test(toText(s))),
  regexreplace: ([s, re, r]) => (s === null ? null : toText(s).replace(new RegExp(toText(re), "g"), toText(r))),
  split: ([s, d]) => (s === null ? null : toText(s).split(new RegExp(toText(d)))),
  startswith: ([s, p]) => toText(s).startsWith(toText(p)),
  endswith: ([s, p]) => toText(s).endsWith(toText(p)),
  padleft: ([s, n, c]) => toText(s).padStart(num(n) ?? 0, c === undefined ? " " : toText(c)),
  padright: ([s, n, c]) => toText(s).padEnd(num(n) ?? 0, c === undefined ? " " : toText(c)),
  substring: ([s, a, b]) => toText(s).substring(num(a) ?? 0, b === undefined ? undefined : num(b) ?? undefined),
  truncate: ([s, n, suf]) => {
    const t = toText(s);
    const k = num(n) ?? t.length;
    return t.length > k ? t.slice(0, k) + (suf === undefined ? "..." : toText(suf)) : t;
  },
  trim: ([s]) => toText(s).trim(),
  round: ([a, d]) => {
    const x = num(a);
    if (x === null) return null;
    const f = 10 ** (num(d) ?? 0);
    return Math.round(x * f) / f;
  },
  trunc: ([a]) => (num(a) === null ? null : Math.trunc(num(a)!)),
  floor: ([a]) => (num(a) === null ? null : Math.floor(num(a)!)),
  ceil: ([a]) => (num(a) === null ? null : Math.ceil(num(a)!)),
  abs: ([a]) => (num(a) === null ? null : Math.abs(num(a)!)),
  min: (args) => {
    const l = (args.length === 1 ? asList(args[0]) : args).filter((x) => x !== null);
    return l.length ? l.reduce((m, x) => (compare(x, m) < 0 ? x : m)) : null;
  },
  max: (args) => {
    const l = (args.length === 1 ? asList(args[0]) : args).filter((x) => x !== null);
    return l.length ? l.reduce((m, x) => (compare(x, m) > 0 ? x : m)) : null;
  },
  sum: ([a]) => {
    const l = asList(a).map(num).filter((x): x is number => x !== null);
    return l.reduce((s, x) => s + x, 0);
  },
  product: ([a]) => asList(a).map(num).filter((x): x is number => x !== null).reduce((s, x) => s * x, 1),
  average: ([a]) => {
    const l = asList(a).map(num).filter((x): x is number => x !== null);
    return l.length ? l.reduce((s, x) => s + x, 0) / l.length : null;
  },
  default: ([a, b]) => (a === null || a === undefined || (Array.isArray(a) && !a.length) ? b ?? null : a),
  choice: ([c, a, b]) => (truthy(c) ? a ?? null : b ?? null),
  striptime: ([d]) => (d instanceof DateValue ? new DateValue(startOfDay(d.ms)) : null),
  dateformat: ([d, f]) => (d instanceof DateValue ? formatPattern(new Date(d.ms), toText(f)) : null),
  durationformat: ([d]) => (d instanceof Duration ? formatDuration(d) : null),
  any: ([a, f]) => (f instanceof Lambda ? asList(a).some((x) => truthy(callLambda(f, [x]))) : asList(a).some(truthy)),
  all: ([a, f]) => (f instanceof Lambda ? asList(a).every((x) => truthy(callLambda(f, [x]))) : asList(a).every(truthy)),
  none: ([a, f]) => (f instanceof Lambda ? !asList(a).some((x) => truthy(callLambda(f, [x]))) : !asList(a).some(truthy)),
  map: ([a, f]) => (a === null ? null : asList(a).map((x) => callLambda(fnArg(f), [x]))),
  filter: ([a, f]) => (a === null ? null : asList(a).filter((x) => truthy(callLambda(fnArg(f), [x])))),
  reduce: ([a, f, init]) => asList(a).reduce<Value>((acc, x) => callLambda(fnArg(f), [acc, x]), init ?? null),
  sort: ([a, f]) => [...asList(a)].sort((x, y) => (f instanceof Lambda ? compare(callLambda(f, [x]), callLambda(f, [y])) : compare(x, y))),
  reverse: ([a]) => [...asList(a)].reverse(),
  flat: ([a, d]) => (asList(a) as unknown[]).flat((num(d) ?? 1) as 1) as Value[],
  join: ([a, sep]) => asList(a).map(toText).join(sep === undefined ? ", " : toText(sep)),
  nonnull: ([a]) => asList(a).filter((x) => x !== null),
  unique: ([a]) => {
    const out: Value[] = [];
    for (const x of asList(a)) if (!out.some((y) => equals(x, y))) out.push(x);
    return out;
  },
  firstvalue: ([a]) => asList(a).find((x) => x !== null) ?? null,
  extract: ([o, ...keys]) => Object.fromEntries(keys.map((k) => [toText(k), member(o, toText(k))])),
  meta: ([l]) => (l instanceof Link ? { path: l.path, display: l.display ?? null, subpath: l.subpath || null, embed: l.embed } : null),
  display: ([a]) => toText(a),
  // Bases helpers that also read well in Dataview
  isempty: ([a]) => !truthy(a),
  now: () => new DateValue(Date.now(), true),
  today: () => new DateValue(startOfDay(Date.now())),
  if: ([c, a, b]) => (truthy(c) ? a ?? null : b ?? null),
  tostring: ([a]) => toText(a),
  tonumber: ([a]) => num(a),
};
