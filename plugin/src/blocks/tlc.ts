/**
 * The ```tlc``` block: a drawn TLC plate with Rf values.
 *
 *   eluent: 20% EtOAc/hexanes
 *   stain: KMnO4
 *   front: 5.0 cm               (solvent front, measured from the baseline)
 *   SM | 2.1
 *   co | 2.1, 3.4
 *   rxn | 3.4, 0.6 faint
 *
 * Without front:, numbers of 1 or less are read as Rf values. A spot can be marked
 * faint, strong, streak or uv. Pure logic.
 */
import { blockLines, cells, keyValue, num } from "./common.ts";

export interface TlcSpot {
  distance: number;
  rf: number;
  intensity: "faint" | "normal" | "strong";
  streak: boolean;
  note?: string;
}

export interface TlcLane {
  label: string;
  spots: TlcSpot[];
}

export interface TlcPlate {
  eluent?: string;
  stain?: string;
  front?: number;
  lanes: TlcLane[];
  messages: string[];
}

export function parseTlc(source: string): TlcPlate {
  const plate: TlcPlate = { lanes: [], messages: [] };
  const lanes: { label: string; spots: string[] }[] = [];
  for (const { text } of blockLines(source)) {
    const kv = keyValue(text);
    if (kv && !text.includes("|")) {
      if (["eluent", "solvent", "mobile_phase", "system"].includes(kv.key)) plate.eluent = kv.value;
      else if (["stain", "visualization", "visualisation", "detection"].includes(kv.key)) plate.stain = kv.value;
      else if (["front", "solvent_front", "height"].includes(kv.key)) {
        const v = num(kv.value.replace(/\s*(cm|mm)$/i, ""));
        if (v === undefined || v <= 0) plate.messages.push(`front: "${kv.value}" should be a distance such as 5.0 cm`);
        else plate.front = /mm$/i.test(kv.value) ? v / 10 : v;
      } else if (kv.key === "lane") {
        const parts = cells(kv.value);
        lanes.push({ label: parts[0], spots: parts.slice(1) });
      } else plate.messages.push(`unknown option "${kv.key}"`);
      continue;
    }
    const parts = cells(text);
    lanes.push({ label: parts[0], spots: parts.slice(1) });
  }
  for (const l of lanes) {
    const lane: TlcLane = { label: l.label, spots: [] };
    for (const raw of l.spots.join(",").split(",")) {
      const t = raw.trim();
      if (!t) continue;
      const m = /^(\d*\.?\d+)\s*(cm|mm)?\s*(.*)$/i.exec(t);
      if (!m) {
        plate.messages.push(`lane ${l.label}: "${t}" is not a distance`);
        continue;
      }
      let d = parseFloat(m[1]);
      if (m[2]?.toLowerCase() === "mm") d /= 10;
      const words = m[3].toLowerCase();
      const rf = plate.front ? d / plate.front : d;
      if (!plate.front && d > 1) {
        plate.messages.push(`lane ${l.label}: ${t} is more than 1; add \`front: 5.0 cm\` to give distances`);
        continue;
      }
      if (rf > 1.0001) plate.messages.push(`lane ${l.label}: a spot at ${t} is above the solvent front`);
      lane.spots.push({
        distance: d,
        rf: Math.min(rf, 1),
        intensity: /faint|weak|trace/.test(words) ? "faint" : /strong|major|intense|dark/.test(words) ? "strong" : "normal",
        streak: /streak|tail/.test(words),
        note: m[3].trim() || undefined,
      });
    }
    plate.lanes.push(lane);
  }
  if (plate.lanes.length === 0) plate.messages.push("Add a lane per line: `SM | 2.1` (cm from the baseline) and `front: 5.0 cm`.");
  return plate;
}
