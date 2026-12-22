/**
 * A small SVG chart used by every plotting block: lines, points or sticks, nice
 * ticks, an HTML legend, markers with labels and a hover readout.
 * Colors come from the categorical palette in styles.css (chem-nb-s1 … s8).
 */
import { decimate, niceTicks } from "../blocks/cv.ts";

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_POINTS = 4000;

export interface ChartSeries {
  label: string;
  x: ArrayLike<number>;
  y: ArrayLike<number>;
  kind?: "line" | "scatter" | "stick";
  /** Palette slot (0-based); defaults to the series index. */
  slot?: number;
  dashed?: boolean;
  /** Leave out of legend and hover (fit lines, guides). */
  quiet?: boolean;
}

export interface ChartMarker {
  x: number;
  y: number;
  slot: number;
  label?: string;
  /** Hollow ring instead of a filled dot. */
  ring?: boolean;
}

export interface ChartOptions {
  title?: string;
  xLabel: string;
  yLabel: string;
  reverseX?: boolean;
  xDomain?: [number, number];
  yDomain?: [number, number];
  /** Draw y = 0 (default true when 0 is inside the range). */
  zeroLine?: boolean;
  markers?: ChartMarker[];
  /** Small text in the top corner of the plot. */
  corner?: string;
  height?: number;
  /** Hide y tick labels (schematic spectra). */
  hideYTicks?: boolean;
  /** Formats the hover readout. */
  tip?: (x: number, y: number) => { value: string; sub: string };
  legend?: boolean;
}

export function svgEl<K extends keyof SVGElementTagNameMap>(parent: Element, tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent.appendChild(node);
  return node;
}

export function decimalsFor(ticks: number[]): number {
  if (ticks.length < 2) return 2;
  const step = Math.abs(ticks[1] - ticks[0]);
  let d = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  if (Math.abs(Math.round(step * 10 ** d) - step * 10 ** d) > 1e-6) d += 1;
  return Math.min(d, 6);
}

export function fmtNum(v: number, decimals: number): string {
  const s = v.toFixed(decimals);
  if (/^-0(\.0+)?$/.test(s)) return s.slice(1);
  return s.startsWith("-") ? "−" + s.slice(1) : s;
}

/** Legend row for several series. */
export function legend(parent: HTMLElement, items: { label: string; slot: number }[]): void {
  const box = parent.createDiv({ cls: "chem-nb-legend" });
  for (const it of items) {
    const item = box.createSpan({ cls: "chem-nb-legend-item" });
    item.createSpan({ cls: `chem-nb-key chem-nb-s${(it.slot % 8) + 1}` });
    item.createSpan({ text: it.label });
  }
}

export function renderChart(parent: HTMLElement, series: ChartSeries[], opts: ChartOptions): void {
  const W = 720;
  const H = opts.height ?? 400;
  const M = { left: opts.hideYTicks ? 30 : 72, right: 18, top: 14, bottom: 50 };
  const visible = series.filter((s) => s.x.length > 0);
  if (opts.title) parent.createDiv({ cls: "chem-nb-cv-title", text: opts.title });
  const legendItems = visible.filter((s) => !s.quiet).map((s, k) => ({ label: s.label, slot: s.slot ?? k }));
  if ((opts.legend ?? legendItems.length > 1) && legendItems.length > 0) legend(parent, legendItems);

  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
  for (const s of visible) {
    for (let k = 0; k < s.x.length; k++) {
      const x = s.x[k], y = s.y[k];
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      if (opts.xDomain && (x < opts.xDomain[0] || x > opts.xDomain[1])) continue;
      if (x < xMin) xMin = x;
      if (x > xMax) xMax = x;
      if (y < yMin) yMin = y;
      if (y > yMax) yMax = y;
    }
    if (s.kind === "stick") { yMin = Math.min(yMin, 0); }
  }
  for (const m of opts.markers ?? []) {
    yMin = Math.min(yMin, m.y);
    yMax = Math.max(yMax, m.y);
  }
  if (opts.xDomain) [xMin, xMax] = opts.xDomain;
  if (opts.yDomain) [yMin, yMax] = opts.yDomain;
  else {
    const pad = (yMax - yMin) * 0.06 || Math.abs(yMax) * 0.1 || 1;
    yMin -= pad;
    yMax += pad;
  }
  if (!Number.isFinite(xMin) || !Number.isFinite(yMin)) return;
  if (xMin === xMax) { xMin -= 1; xMax += 1; }
  const xTicks = niceTicks(xMin, xMax, 7);
  const yTicks = niceTicks(yMin, yMax, 6);
  const plotL = M.left, plotR = W - M.right, plotT = M.top, plotB = H - M.bottom;
  const sx = (v: number) => {
    const f = (v - xMin) / (xMax - xMin || 1);
    return opts.reverseX ? plotR - f * (plotR - plotL) : plotL + f * (plotR - plotL);
  };
  const sy = (v: number) => plotB - ((v - yMin) / (yMax - yMin || 1)) * (plotB - plotT);

  const box = parent.createDiv({ cls: "chem-nb-cv-box" });
  const chart = svgEl(box, "svg", { viewBox: `0 0 ${W} ${H}`, class: "chem-nb-cv-svg", role: "img" });
  svgEl(chart, "title", {}).textContent = `${opts.title ?? "Chart"}: ${opts.yLabel} against ${opts.xLabel}`;
  const clipId = `chem-nb-clip-${Math.random().toString(36).slice(2)}`;
  const defs = svgEl(chart, "defs", {});
  const clip = svgEl(defs, "clipPath", { id: clipId });
  svgEl(clip, "rect", { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT });

  const xd = decimalsFor(xTicks);
  const yd = decimalsFor(yTicks);
  for (const v of xTicks) {
    if (v < xMin - 1e-12 || v > xMax + 1e-12) continue;
    const x = sx(v);
    svgEl(chart, "line", { x1: x, x2: x, y1: plotT, y2: plotB, class: "chem-nb-grid" });
    svgEl(chart, "text", { x, y: plotB + 18, class: "chem-nb-tick", "text-anchor": "middle" }).textContent = fmtNum(v, xd);
  }
  const showZero = opts.zeroLine ?? (yMin < 0 && yMax > 0);
  for (const v of yTicks) {
    if (v < yMin || v > yMax) continue;
    const y = sy(v);
    svgEl(chart, "line", { x1: plotL, x2: plotR, y1: y, y2: y, class: v === 0 && showZero ? "chem-nb-zero" : "chem-nb-grid" });
    if (!opts.hideYTicks) svgEl(chart, "text", { x: plotL - 8, y: y + 4, class: "chem-nb-tick", "text-anchor": "end" }).textContent = fmtNum(v, yd);
  }
  svgEl(chart, "line", { x1: plotL, x2: plotR, y1: plotB, y2: plotB, class: "chem-nb-axis" });
  svgEl(chart, "text", { x: (plotL + plotR) / 2, y: H - 8, class: "chem-nb-axis-label", "text-anchor": "middle" }).textContent = opts.xLabel;
  svgEl(chart, "text", { x: 0, y: 0, class: "chem-nb-axis-label", "text-anchor": "middle", transform: `translate(16 ${(plotT + plotB) / 2}) rotate(-90)` }).textContent = opts.yLabel;
  if (opts.corner) svgEl(chart, "text", { x: plotR - 4, y: plotT + 14, class: "chem-nb-tick", "text-anchor": "end" }).textContent = opts.corner;

  const layer = svgEl(chart, "g", { "clip-path": `url(#${clipId})` });
  const drawn: { x: number; y: number; dx: number; dy: number; s: number }[] = [];
  visible.forEach((s, k) => {
    const slot = s.slot ?? k;
    const cls = `chem-nb-s${(slot % 8) + 1}`;
    const idx = decimate(s.x.length, MAX_POINTS);
    const inDomain = (x: number) => !opts.xDomain || (x >= opts.xDomain[0] && x <= opts.xDomain[1]);
    if ((s.kind ?? "line") === "line") {
      let d = "";
      let pen = false;
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) { pen = false; continue; }
        d += `${pen ? "L" : "M"}${sx(xv).toFixed(1)} ${sy(yv).toFixed(1)}`;
        pen = true;
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
      svgEl(layer, "path", { d, class: `chem-nb-line ${cls}${s.dashed ? " chem-nb-dashed" : ""}` });
    } else if (s.kind === "scatter") {
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) continue;
        svgEl(layer, "circle", { cx: sx(xv), cy: sy(yv), r: 4, class: `chem-nb-dot ${cls}` });
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
    } else {
      for (const j of idx) {
        const xv = s.x[j], yv = s.y[j];
        if (!Number.isFinite(xv) || !Number.isFinite(yv) || !inDomain(xv)) continue;
        svgEl(layer, "line", { x1: sx(xv), x2: sx(xv), y1: sy(0), y2: sy(yv), class: `chem-nb-stick ${cls}` });
        if (!s.quiet) drawn.push({ x: sx(xv), y: sy(yv), dx: xv, dy: yv, s: k });
      }
    }
  });
  for (const m of opts.markers ?? []) {
    const cx = sx(m.x), cy = sy(m.y);
    svgEl(chart, "circle", { cx, cy, r: 4.5, class: `chem-nb-dot chem-nb-s${(m.slot % 8) + 1}${m.ring ? " chem-nb-ring" : ""}` });
    if (m.label) {
      const right = cx < (plotL + plotR) / 2;
      svgEl(chart, "text", { x: cx + (right ? 8 : -8), y: Math.max(plotT + 10, cy - 8), class: "chem-nb-mark-label", "text-anchor": right ? "start" : "end" }).textContent = m.label;
    }
  }

  if (drawn.length === 0) return;
  const cursor = svgEl(chart, "circle", { r: 4, class: "chem-nb-dot chem-nb-cursor", visibility: "hidden" });
  const tip = box.createDiv({ cls: "chem-nb-tip" });
  tip.hide();
  const hit = svgEl(chart, "rect", { x: plotL, y: plotT, width: plotR - plotL, height: plotB - plotT, class: "chem-nb-hit" });
  const fmtTip = opts.tip ?? ((x: number, y: number) => ({ value: fmtNum(y, Math.max(yd + 1, 2)), sub: `${opts.xLabel}: ${fmtNum(x, xd + 1)}` }));
  hit.addEventListener("pointermove", (evt: PointerEvent) => {
    const ctm = chart.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(evt.clientX, evt.clientY).matrixTransform(ctm.inverse());
    let best = -1;
    let bestD = Infinity;
    for (let k = 0; k < drawn.length; k++) {
      const dist = (drawn[k].x - p.x) ** 2 + (drawn[k].y - p.y) ** 2;
      if (dist < bestD) { bestD = dist; best = k; }
    }
    if (best < 0) return;
    const pt = drawn[best];
    const s = visible[pt.s];
    const slot = s.slot ?? pt.s;
    cursor.setAttribute("cx", String(pt.x));
    cursor.setAttribute("cy", String(pt.y));
    cursor.setAttribute("class", `chem-nb-dot chem-nb-cursor chem-nb-s${(slot % 8) + 1}`);
    cursor.setAttribute("visibility", "visible");
    tip.empty();
    const t = fmtTip(pt.dx, pt.dy);
    tip.createDiv({ cls: "chem-nb-tip-value", text: t.value });
    tip.createDiv({ cls: "chem-nb-tip-sub", text: t.sub });
    if (legendItems.length > 1) {
      const lab = tip.createDiv({ cls: "chem-nb-tip-sub" });
      lab.createSpan({ cls: `chem-nb-key chem-nb-s${(slot % 8) + 1}` });
      lab.appendText(s.label);
    }
    tip.show();
    const rect = box.getBoundingClientRect();
    const scale = rect.width / W;
    tip.style.left = `${Math.min(pt.x * scale + 12, rect.width - tip.offsetWidth - 4)}px`;
    tip.style.top = `${Math.max(pt.y * scale - tip.offsetHeight - 10, 0)}px`;
  });
  hit.addEventListener("pointerleave", () => {
    cursor.setAttribute("visibility", "hidden");
    tip.hide();
  });
}
