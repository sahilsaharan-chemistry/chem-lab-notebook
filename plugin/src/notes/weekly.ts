/**
 * Daily check-ins and the weekly update email. The week ends on a set weekday and hour
 * (by default Thursday 5:00 pm), so it runs from the end of the last one: Thursday 5 pm to Thursday 5 pm.
 * Pure logic.
 */
import type { PageActivity, WeekReport } from "./activity.ts";

export interface Window {
  from: Date;
  to: Date;
}

/** The week that contains `at`: from the previous end (exclusive of nothing before it) to the next end. */
export function weekWindow(at: Date, endDay = 4, endHour = 17): Window {
  const to = new Date(at);
  to.setHours(endHour, 0, 0, 0);
  const ahead = (endDay - to.getDay() + 7) % 7;
  to.setDate(to.getDate() + ahead);
  if (to.getTime() <= at.getTime()) to.setDate(to.getDate() + 7);
  const from = new Date(to);
  from.setDate(from.getDate() - 7);
  return { from, to };
}

/**
 * The week an update written now is about: the week that is ending, or, in the first three days
 * after an end (Thursday evening to Sunday), the week that just ended.
 */
export function reportWindow(now: Date, endDay = 4, endHour = 17): Window {
  const cur = weekWindow(now, endDay, endHour);
  if (now.getTime() - cur.from.getTime() < 3 * 86400_000) return weekWindow(new Date(cur.from.getTime() - 1), endDay, endHour);
  return cur;
}

/** The week a check-in day belongs to (a day counts by its noon). */
export function weekOfDay(day: string, endDay = 4, endHour = 17): Window {
  return weekWindow(new Date(`${day}T12:00:00`), endDay, endHour);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function isoDay(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dayLabel(day: string, long = false): string {
  const d = new Date(`${day}T12:00:00`);
  return long ? `${LONG_DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` : `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function hourText(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ":00"} ${h < 12 ? "am" : "pm"}`;
}

/** "Fri 18 Dec – Thu 24 Dec 2026, 5:00 pm" (the first day is the day after the last end). */
export function windowLabel(w: Window): string {
  const first = new Date(w.from.getTime() + 86400_000);
  const last = w.to;
  return `${DAYS[first.getDay()]} ${first.getDate()} ${MONTHS[first.getMonth()]} – ${DAYS[last.getDay()]} ${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}, ${hourText(last)}`;
}

/** The days of the week, first to last (the day after the last end to the end day). */
export function windowDays(w: Window): string[] {
  const out: string[] = [];
  const d = new Date(w.from.getTime() + 86400_000);
  d.setHours(12, 0, 0, 0);
  while (d.getTime() <= w.to.getTime() + 12 * 3600_000 && out.length < 7) {
    out.push(isoDay(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

// ---------------------------------------------------------------- check-ins

export interface Checkin {
  date: string;
  completed: string[];
  working: string[];
  expected: string;
  challenges: string[];
  support: string[];
  priorities: string[];
}

export const QUESTIONS: { key: keyof Omit<Checkin, "date" | "expected">; heading: string; question: string; hint: string }[] = [
  { key: "completed", heading: "Completed today", question: "What did you complete today?", hint: "Tasks, experiments, analyses, writing, any milestone. One per line." },
  { key: "working", heading: "Currently working on", question: "What are you working on now?", hint: "One per line." },
  { key: "challenges", heading: "Challenges and issues", question: "Any challenges or issues affecting your progress?", hint: "Leave empty if none." },
  { key: "support", heading: "Support or feedback needed", question: "Do you need feedback, a decision or guidance from your supervisor?", hint: "Leave empty if not." },
  { key: "priorities", heading: "Priorities for next week", question: "What are your top 2–3 priorities?", hint: "One per line." },
];

const lines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s*)?/, "").trim())
    .filter((l) => l && !/^expected completion\s*:/i.test(l) && l !== "–");

/** Reads a check-in note (the headings written by checkinNote; similar headings work too). */
export function parseCheckin(text: string, date: string): Checkin {
  const c: Checkin = { date, completed: [], working: [], expected: "", challenges: [], support: [], priorities: [] };
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
  const parts = body.split(/^#{1,6}\s+/m).slice(1);
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const head = (nl < 0 ? part : part.slice(0, nl)).toLowerCase();
    const content = nl < 0 ? "" : part.slice(nl + 1);
    const key = /complet|done|achiev/.test(head) ? "completed" : /working|progress|ongoing/.test(head) ? "working" : /challeng|issue|problem/.test(head) ? "challenges" : /support|feedback|guidance|help/.test(head) ? "support" : /priorit|next|plan/.test(head) ? "priorities" : undefined;
    if (!key) continue;
    c[key].push(...lines(content));
    const exp = /expected completion\s*:\s*(.+)/i.exec(content);
    if (exp && key === "working") c.expected = exp[1].trim();
  }
  return c;
}

/** A check-in as a note. */
export function checkinNote(c: Checkin, week: Window): string {
  const list = (xs: string[]) => (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "- –");
  const out = [
    "---",
    "type: checkin",
    `date: ${c.date}`,
    `week_ending: ${isoDay(week.to)}`,
    "tags:",
    "  - checkin",
    "---",
    `# Check-in · ${dayLabel(c.date, true)}`,
    "",
  ];
  for (const q of QUESTIONS) {
    out.push(`## ${q.heading}`, list(c[q.key]));
    if (q.key === "working") out.push(`Expected completion: ${c.expected || "–"}`);
    out.push("");
  }
  return out.join("\n");
}

// ---------------------------------------------------------------- the email

export interface WeeklySettings {
  supervisor: string;
  name: string;
}

const val = (v: unknown) => (v === null || v === undefined || v === "" ? "" : String(v).replace(/^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]$/, (_m, a: string, b?: string) => b ?? a));

function pageName(a: PageActivity): string {
  const n = a.note;
  const title = n.title ?? n.path.split("/").pop()!.replace(/\.md$/, "");
  return n.id ? `${n.id}, ${title}` : title;
}

const CHARACTERIZATION: Record<string, string> = { nmr: "NMR", hrms: "HRMS", ea: "EA", xray: "X-ray" };

/** What the notebook itself recorded, as lines for the email. */
export function notebookLines(r: WeekReport): { completed: string[]; working: string[] } {
  const completed: string[] = [];
  const working: string[] = [];
  for (const a of r.experiments) {
    const extra: string[] = [];
    const y = a.props.yield?.[1] ?? (a.finished ? a.note.yield : undefined);
    if (val(y)) extra.push(`yield ${val(y)}%`);
    const fe = a.props.fe_percent?.[1];
    if (val(fe)) extra.push(`FE ${val(fe)}%`);
    const char = Object.entries(CHARACTERIZATION)
      .filter(([k]) => a.props[k] && /^(done|received|ok|yes|complete|recorded)/i.test(val(a.props[k][1])))
      .map(([, label]) => label);
    if (a.finished) completed.push(`Finished ${pageName(a)}${extra.length ? ` (${extra.join(", ")})` : ""}`);
    else {
      if (char.length) completed.push(`${char.join(", ")} for ${pageName(a)}`);
      const status = val(a.props.status?.[1] ?? a.note.status);
      // pages closed before this week are not "working on"
      if (!/^(done|failed|cancell?ed|abandoned)$/i.test(status)) working.push(`${pageName(a)}${status ? ` (${status})` : ""}`);
    }
  }
  if (r.newCompounds.length) completed.push(`New compound notes: ${r.newCompounds.map((n) => n.title ?? n.path.split("/").pop()!.replace(/\.md$/, "")).join(", ")}`);
  if (r.papersRead.length) completed.push(`Read ${r.papersRead.map((n) => n.title ?? n.path.split("/").pop()!.replace(/\.md$/, "")).join("; ")}`);
  return { completed, working };
}

/** Lines in the user's own words first, then notebook lines that do not repeat them (same page ID). */
function combine(own: string[], fromNotebook: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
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

export const DEFAULT_WEEKLY_EMAIL = `Dear Dr. {{supervisor}},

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

/** The values for the email's placeholders, from the week's check-ins (oldest first) and the notebook. */
export function weeklyVars(checkins: Checkin[], r: WeekReport | undefined, s: WeeklySettings, w: Window): Record<string, string> {
  const sorted = [...checkins].sort((a, b) => a.date.localeCompare(b.date));
  const latest = (k: "working" | "priorities") => [...sorted].reverse().find((c) => c[k].length)?.[k] ?? [];
  const all = (k: "completed" | "challenges" | "support") => sorted.flatMap((c) => c[k]);
  const nb = r ? notebookLines(r) : { completed: [], working: [] };
  const bullets = (xs: string[], empty: string) => (xs.length ? xs.map((x) => `* ${x}`).join("\n") : `* ${empty}`);
  const expected = [...sorted].reverse().find((c) => c.expected && c.expected !== "–")?.expected ?? "";
  return {
    supervisor: s.supervisor || "[Supervisor's Name]",
    name: s.name || "[Your Name]",
    period: windowLabel(w),
    completed: bullets(combine(all("completed"), nb.completed), "[Chapter/section/task completed]"),
    working_on: bullets(combine(latest("working"), nb.working), "[What you are working on]"),
    expected_completion: expected ? prettyDate(expected) : "[Date]",
    challenges: bullets(combine(all("challenges"), []), "No major challenges this week."),
    support: bullets(combine(all("support"), []), "No immediate support needed this week."),
    priorities: bullets(latest("priorities"), "[Your top 2–3 priorities]"),
    checkin_days: String(sorted.length),
  };
}

/** "2027-01-08" → "Fri 8 Jan 2027"; anything else stays as typed. */
export function prettyDate(s: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.trim())) return s;
  const d = new Date(`${s.trim()}T12:00:00`);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Fills {{placeholders}}; %% comments %% in the template are dropped; unknown placeholders stay. */
export function fillWeekly(template: string, vars: Record<string, string>): string {
  return template
    .replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "")
    .replace(/%%[\s\S]*?%%\n?/g, "")
    .replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (whole, k: string) => (k in vars ? vars[k] : whole))
    .replace(/^\s+/, "");
}

export function emailSubject(w: Window, name: string): string {
  const first = new Date(w.from.getTime() + 86400_000);
  const last = w.to;
  const range = first.getMonth() === last.getMonth() ? `${first.getDate()}–${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}` : `${first.getDate()} ${MONTHS[first.getMonth()]} – ${last.getDate()} ${MONTHS[last.getMonth()]} ${last.getFullYear()}`;
  return `Weekly update, ${range}${name ? ` (${name})` : ""}`;
}

/** Suggestions for “What did you complete today?” from what the notebook recorded today. */
export function dayLines(r: WeekReport): string[] {
  const out: string[] = [];
  for (const a of r.experiments) {
    const name = pageName(a);
    const sections = a.sections.filter((s) => s !== "top" && !/^(aim|notes?)$/i.test(s));
    const y = val(a.props.yield?.[1]);
    if (a.finished) out.push(`Finished ${name}${y ? ` (yield ${y}%)` : ""}`);
    else if (a.created) out.push(`Started ${name}`);
    else if (sections.length) out.push(`${name}: ${sections.slice(0, 4).join(", ")}`);
    else out.push(`Worked on ${name}`);
  }
  for (const n of r.newCompounds) out.push(`Added compound ${n.title ?? n.path.split("/").pop()!.replace(/\.md$/, "")}`);
  for (const n of r.papersRead) out.push(`Read ${n.title ?? n.path.split("/").pop()!.replace(/\.md$/, "")}`);
  if (r.dataFiles.length) out.push(`Added ${r.dataFiles.length} data file${r.dataFiles.length === 1 ? "" : "s"} (${r.dataFiles.slice(0, 3).map((p) => p.split("/").pop()).join(", ")}${r.dataFiles.length > 3 ? ", …" : ""})`);
  return out;
}
