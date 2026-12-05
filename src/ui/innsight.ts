// Innsight (inn#90): hold L2 (Alt) to read the room; R2 (Shift+Alt) adds what only a debugger sees.
// The camera eases in, the room greys out, guests show their occupation's colour, and a card under
// each one says what the keeper has seen: who they are, roughly how they're doing, what they were
// served and how it went. Tastes stay unknown: the card shows evidence, never the answer.

import type { Outcome } from "../core.js";
import type { Game, Patron } from "../game.js";
import { ROOM, RECIPES } from "../data.js";
import { roomName, stepName, tempAt, tooHot } from "../warmth.js";
import { have } from "../stock.js";
import { COATS } from "./wardrobe.js";
import { PLATE } from "./render.js";

export type InsightMode = "on" | "debug";
const held: { key: InsightMode | null; pad: InsightMode | null } = { key: null, pad: null };
let mix = 0;
let ease = 0;

export const INSIGHT = { zoom: 1.9, seconds: 0.45, saturation: 0.8, dim: 0.22 };

export function holdInsight(from: "key" | "pad", mode: InsightMode | null): void {
  held[from] = mode;
}
export const insightMode = (): InsightMode | null => held.pad ?? held.key;
export const insightMix = (): number => mix;

/** Each frame: ease towards held or let go. Returns the zoom to multiply the camera's by. */
export function updateInsight(realDt: number): number {
  const target = insightMode() ? 1 : 0;
  ease = Math.max(0, Math.min(1, ease + Math.sign(target - ease) * (realDt / INSIGHT.seconds)));
  mix = ease * ease * (3 - 2 * ease);
  return 1 + (INSIGHT.zoom - 1) * mix;
}

const hash = (s: string): number => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
const seedOf = (p: Patron) => hash(p.regularId ?? `v${p.id}`);

function lerp(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16),
    pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, "0")}`;
}

/** Everyday clothes, like the keeper's; their occupation's colour shows through under Innsight. */
export const guestColor = (p: Patron): string => lerp(COATS[seedOf(p) % COATS.length].color, p.color, mix);
export const guestHead = (p: Patron): string => lerp(COATS[(seedOf(p) >>> 8) % COATS.length].color, p.color, mix);

let layer: HTMLCanvasElement | null = null;
let layerUsed = false;

/** Grey the room out: a filter on the room's canvas, which the GPU applies. What's drawn after (the guests in
 * their colours, the cards) goes on a clear canvas laid over it, returned here; null while Innsight is off. */
export function insightLayer(room: HTMLCanvasElement): CanvasRenderingContext2D | null {
  if (mix <= 0) {
    if (layerUsed && layer) {
      layer.getContext("2d")!.clearRect(0, 0, layer.width, layer.height);
      layer.style.display = "none";
      layerUsed = false;
    }
    if (room.style.filter) room.style.filter = "";
    return null;
  }
  if (!layer) {
    layer = document.createElement("canvas");
    layer.style.cssText = "position:absolute;pointer-events:none;";
    room.parentElement?.appendChild(layer);
  }
  if (layer.width !== room.width) layer.width = room.width;
  if (layer.height !== room.height) layer.height = room.height;
  Object.assign(layer.style, {
    display: "block",
    left: `${room.offsetLeft}px`,
    top: `${room.offsetTop}px`,
    width: `${room.clientWidth}px`,
    height: `${room.clientHeight}px`,
  });
  room.style.filter = `saturate(${1 - INSIGHT.saturation * mix}) brightness(${1 - INSIGHT.dim * mix})`;
  const c = layer.getContext("2d")!;
  c.clearRect(0, 0, layer.width, layer.height);
  layerUsed = true;
  return c;
}

const WASH = { cold: [70, 130, 230], warm: [240, 150, 60], hot: [225, 70, 40], perStep: 0.3, most: 0.6 };

/** The room's warmth as a wash over the taproom and entry floor: blue where it's cold, amber to red where it's warm. */
export function drawWarmthWash(ctx: CanvasRenderingContext2D, g: Game, tilePath: (x: number, y: number) => void): void {
  if (mix < 0.05) return;
  ctx.save();
  for (const row of g.world.tiles)
    for (const t of row) {
      if (t.base !== "." && t.base !== ";" && t.def.kind !== "front") continue;
      const temp = tempAt(g, { x: t.x + 0.5, y: t.y + 0.5 });
      const off = temp - ROOM.comfortable;
      const [r, gr, b] = off < 0 ? WASH.cold : temp >= ROOM.comfortable + ROOM.hot.over ? WASH.hot : WASH.warm;
      ctx.fillStyle = `rgba(${r},${gr},${b},${Math.min(WASH.most, Math.abs(off) * WASH.perStep) * mix})`;
      tilePath(t.x, t.y);
      ctx.fill();
    }
  ctx.restore();
}

const FACE: Record<Outcome, string> = {
  DELIGHT: "😍",
  PLEASED: "🙂",
  FULFILLED: "😐",
  UNFINISHED: "😕",
  COMPLAINS: "😠",
  LEAVING: "🚪",
};

function needWords(p: Patron, heat: number): string {
  const band = (v: number, mild: string, strong: string) => (v >= 0.66 ? strong : v >= 0.36 ? mild : "");
  const out = [
    band(p.needs.hunger, "🍽 peckish", "🍽 hungry"),
    band(p.needs.thirst, "💧 a bit dry", "💧 thirsty"),
    band(p.needs.warmth, "❄ chilly", "❄ cold"),
  ].filter(Boolean);
  if (heat >= 0.5) out.push("🥵 too hot");
  else if (heat > 0) out.push("🥵 warm");
  return out.length ? out.join(" · ") : "content";
}

function lines(g: Game, p: Patron, debug: boolean): Row[] {
  const def = g.regularDef(p.regularId);
  const st = g.regular(p.regularId);
  const role = def ? def.role : p.archetype?.name;
  const knowName = p.trueName ? p.name === p.trueName : def ? !def.role || !!st?.nameKnown : false;
  const who = role ? `${knowName ? (p.trueName ?? def?.name ?? p.name) : "???"} · ${role}` : p.name;
  const out: Row[] = [{ text: who, bold: true, color: "#fff3d6" }];
  out.push({ text: needWords(p, tooHot(g, p)), color: "#d8ccb8" });
  if (p.craving && p.ordersPlaced >= 1 && p.schema !== "reserved")
    out.push({ text: `said: “something ${p.craving.tag}”`, color: "#e8d9a8" });
  const before = (st?.served ?? [])
    .filter((s) => s.day < g.day)
    .slice(-4)
    .map((s) => `${s.icon}${FACE[s.outcome]}`);
  const now = (p.served ?? []).map((s) => `${s.icon}${FACE[s.outcome]}`);
  out.push({
    text:
      now.length || before.length
        ? [before.length ? `before: ${before.join(" ")}` : "", now.length ? `now: ${now.join(" ")}` : ""]
            .filter(Boolean)
            .join("  ")
        : "nothing served yet",
    color: "#f0e6d2",
  });
  out.push({ text: "tastes ???", color: "#9c8f7c" });
  if (debug) {
    const t = p.tastes;
    const set = (k: "food" | "drink") =>
      `${k} ♥ ${t[k].love.join(", ") || "–"} · + ${t[k].like.join(", ") || "–"} · ✗ ${t[k].dislike.join(", ") || "–"}`;
    out.push({ text: set("food"), color: "#ffb3c7" }, { text: set("drink"), color: "#9fd0ff" });
    out.push({
      text: `hunger ${p.needs.hunger.toFixed(2)} thirst ${p.needs.thirst.toFixed(2)} cold ${p.needs.warmth.toFixed(2)} · here ${tempAt(g, p.pos).toFixed(1)}, right at ${p.comfort.toFixed(1)} · ${p.schema} · fuss ${p.fussiness.toFixed(2)}${p.craving ? ` · craving ${p.craving.tag}${p.craving.honest ? "" : " (noise)"}` : ""}`,
      color: "#c9c9c9",
    });
  }
  return out;
}

interface Row {
  text: string;
  color?: string;
  bold?: boolean;
}
const queued: { rows: Row[]; x: number; top: number; ts: number }[] = [];

/** Queue a card; flushCards lays them all out so none overlap, then draws them. */
function plate(rows: Row[], x: number, top: number, ts: number): void {
  queued.push({ rows, x, top, ts });
}

/** Text widths, kept: the same lines are measured frame after frame. */
const widths = new Map<string, number>();
function widthOf(ctx: CanvasRenderingContext2D, font: string, text: string): number {
  const key = `${font}|${text}`;
  let w = widths.get(key);
  if (w === undefined) {
    if (widths.size > 2000) widths.clear();
    ctx.font = font;
    w = ctx.measureText(text).width;
    widths.set(key, w);
  }
  return w;
}

export function flushCards(ctx: CanvasRenderingContext2D): void {
  if (!queued.length) return;
  ctx.save();
  ctx.globalAlpha = mix;
  const boxes = queued
    .map((q) => {
      const size = Math.max(9, Math.floor(q.ts * 0.2));
      const lh = size * 1.3,
        pad = size * 0.5;
      const font = (bold?: boolean) => `${bold ? "600 " : ""}${size}px system-ui, sans-serif`;
      const w = Math.max(...q.rows.map((r) => widthOf(ctx, font(r.bold), r.text))) + pad * 2;
      const h = q.rows.length * lh + pad;
      return { ...q, size, lh, pad, font, w, h, left: Math.max(2, Math.min(ctx.canvas.width - w - 2, q.x - w / 2)) };
    })
    .sort((a, b) => a.top - b.top);
  const placed: typeof boxes = [];
  for (const b of boxes) {
    const gap = b.size * 0.3;
    for (let moved = true, n = 0; moved && n < 40; n++) {
      moved = false;
      for (const o of placed) {
        if (
          b.left < o.left + o.w + gap &&
          o.left < b.left + b.w + gap &&
          b.top < o.top + o.h + gap &&
          o.top < b.top + b.h + gap
        ) {
          b.top = o.top + o.h + gap;
          moved = true;
        }
      }
    }
    placed.push(b);
    ctx.fillStyle = PLATE;
    ctx.beginPath();
    ctx.roundRect(b.left, b.top, b.w, b.h, b.size * 0.5);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    b.rows.forEach((r, i) => {
      ctx.font = b.font(r.bold);
      ctx.fillStyle = r.color ?? "#fff";
      ctx.fillText(r.text, b.left + b.w / 2, b.top + b.pad / 2 + b.lh * (i + 0.5));
    });
  }
  queued.length = 0;
  ctx.restore();
}

/** The card under a guest standing at (x, y) on screen. */
export function drawGuestCard(
  _ctx: CanvasRenderingContext2D,
  g: Game,
  p: Patron,
  x: number,
  y: number,
  ts: number,
): void {
  if (mix < 0.05 || p.state === "leaving") return;
  plate(lines(g, p, insightMode() === "debug"), x, y, ts);
}

/** What each piece of equipment is doing, and how much is left in it, over the piece. */
export function drawEquipmentCards(
  _ctx: CanvasRenderingContext2D,
  g: Game,
  at: (x: number, y: number) => { x: number; y: number },
  ts: number,
): void {
  if (mix < 0.05) return;
  for (const f of g.world.furniture) {
    const rows: Row[] = [];
    for (const s of f.slots ?? []) {
      const job = g.jobs.get(s.id),
        pot = g.pots.get(s.id);
      const name = (id: string) => RECIPES.find((r) => r.id === id)?.name.toLowerCase() ?? id;
      const text =
        job && !job.done
          ? `cooking ${name(job.recipeId)} ${Math.floor((100 * job.progress) / job.total)}%`
          : pot
            ? `${pot.item.recipeId === "water" ? "hot water" : name(pot.item.recipeId)}: ${pot.left} left`
            : "empty";
      rows.push({ text: `${s.name}: ${text}`, color: pot || job ? "#f0e6d2" : "#9c8f7c" });
    }
    if (f.tap) {
      const r = RECIPES.find((x) => x.id === f.tap);
      if (r?.boughtAs) rows.push({ text: `${r.name}: ${Math.floor(have(g, r.boughtAs))} left`, color: "#f0e6d2" });
    }
    if (f.kind === "fireplace") {
      rows.push({
        text: g.fireLit
          ? `🔥 lit · firewood ${Math.floor(have(g, "firewood"))}`
          : `fire out · firewood ${Math.floor(have(g, "firewood"))}`,
        color: g.fireLit ? "#ffcf8a" : "#9c8f7c",
      });
      rows.push({ text: `🌡 room ${roomName(g)} · outside ${stepName(g.weather.temp)}`, color: "#cfe0f0" });
    }
    if (f.kind === "heater") {
      const lit = g.heatersLit.has(f.id);
      rows.push({
        text: `${f.name}: ${lit ? `🔥 lit · ${f.equip?.heat?.logsPerHour ?? 0} logs an hour` : "out"}`,
        color: lit ? "#ffcf8a" : "#9c8f7c",
      });
    }
    if (!rows.length) continue;
    const xs = f.tiles.map((t) => t.x + 0.5),
      ys = f.tiles.map((t) => t.y + 0.5);
    const c = at(xs.reduce((a, b) => a + b, 0) / xs.length, ys.reduce((a, b) => a + b, 0) / ys.length);
    plate(rows, c.x, c.y - ts * 0.2, ts);
  }
}
