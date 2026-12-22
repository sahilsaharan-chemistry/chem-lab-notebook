import { parseTlc } from "../blocks/tlc.ts";
import { svgEl } from "./chart.ts";
import { blockRoot, copyButton, errorBox, simpleTable } from "./dom.ts";

/** ```tlc``` — a drawn plate and an Rf table. */
export function renderTlc(source: string, el: HTMLElement): void {
  const root = blockRoot(el, "tlc");
  const plate = parseTlc(source);
  if (plate.lanes.length === 0) {
    errorBox(root, plate.messages);
    return;
  }
  const row = root.createDiv({ cls: "chem-nb-tlc-row" });
  const laneW = 46;
  const W = Math.max(140, plate.lanes.length * laneW + 30);
  const H = 300;
  const top = 26, base = H - 48;
  const svg = svgEl(row.createDiv({ cls: "chem-nb-tlc-plate" }), "svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img" });
  svgEl(svg, "title", {}).textContent = `TLC plate${plate.eluent ? ` in ${plate.eluent}` : ""}`;
  svgEl(svg, "rect", { x: 4, y: 6, width: W - 8, height: H - 12, rx: 4, class: "chem-nb-tlc-bg" });
  svgEl(svg, "line", { x1: 10, x2: W - 10, y1: top, y2: top, class: "chem-nb-tlc-front" });
  svgEl(svg, "line", { x1: 10, x2: W - 10, y1: base, y2: base, class: "chem-nb-tlc-base" });
  svgEl(svg, "text", { x: W - 10, y: top - 6, class: "chem-nb-tick", "text-anchor": "end" }).textContent = "front";
  const x0 = (W - plate.lanes.length * laneW) / 2 + laneW / 2;
  plate.lanes.forEach((lane, k) => {
    const cx = x0 + k * laneW;
    svgEl(svg, "circle", { cx, cy: base, r: 1.6, class: "chem-nb-tlc-origin" });
    for (const s of lane.spots) {
      const cy = base - s.rf * (base - top);
      if (s.streak) {
        svgEl(svg, "rect", { x: cx - 7, y: cy, width: 14, height: Math.max(6, base - cy - 4), rx: 7, class: `chem-nb-tlc-spot chem-nb-tlc-${s.intensity} chem-nb-tlc-streak` });
      }
      svgEl(svg, "ellipse", { cx, cy, rx: 10, ry: 6, class: `chem-nb-tlc-spot chem-nb-tlc-${s.intensity}` });
    }
    const lab = svgEl(svg, "text", { x: cx, y: base + 22, class: "chem-nb-tick", "text-anchor": "middle" });
    lab.textContent = lane.label.length > 7 ? lane.label.slice(0, 6) + "…" : lane.label;
  });
  const side = row.createDiv({ cls: "chem-nb-tlc-side" });
  const facts: string[] = [];
  if (plate.eluent) facts.push(`Eluent: ${plate.eluent}`);
  if (plate.stain) facts.push(`Stain: ${plate.stain}`);
  if (plate.front) facts.push(`Front: ${plate.front} cm`);
  for (const f of facts) side.createDiv({ cls: "chem-nb-sub", text: f });
  const rows = plate.lanes.flatMap((l) => l.spots.map((s) => [l.label, s.rf.toFixed(2), s.note ?? ""]));
  simpleTable(side, [["Lane", false], ["Rf", true], ["", false]], rows, "chem-nb-compact");
  const text = `TLC${plate.eluent ? ` (${plate.eluent})` : ""}: ${plate.lanes.map((l) => `${l.label} Rf ${l.spots.map((s) => s.rf.toFixed(2)).join(", ") || "—"}`).join("; ")}${plate.stain ? `; ${plate.stain}` : ""}.`;
  const si = side.createDiv({ cls: "chem-nb-si" });
  si.createSpan({ text });
  copyButton(si, "Copy", () => text);
  errorBox(root, plate.messages);
}
