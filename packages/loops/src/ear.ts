// Pieces for the sound loops. The strip along the bottom is the real loudness of the real clip
// (levels.json, written by `npm run sounds`), so what you see is what you hear.
import { readFileSync } from 'node:fs';
import { loop, type Kid, type Loop, type Node, type Num, type Props, type Str } from './engine.ts';
import { clamp, k, lerp, rep, type Fn } from './motion.ts';
import { box, circ, g, line, n1, path, rect, text } from './parts.ts';
import { C } from './palette.ts';

const table: Record<string, number[]> = JSON.parse(readFileSync(new URL('./levels.json', import.meta.url), 'utf8'));
const FLAT = Array.from({ length: 96 }, () => 0);
/** How loud the clip is at t, 0 to 1. */
export const level = (id: string): Fn => { const v = table[id] ?? FLAT; return t => { const i = clamp(t) * (v.length - 1), a = Math.floor(i); return lerp(v[a], v[a + 1] ?? 0, i - a); }; };
/** Turns seconds into a loop's own time. */
export type Clock = (seconds: number) => number;

/** The clip's outline as upright bars between two moments, w wide and h tall, from 0,0 at its left middle. */
export const bars = (id: string, w: number, h: number, color: Str, p: Props = {}, n = 46, a = 0, b = 1): Node => { const f = level(id), gap = w / n; return line(rep(n, i => { const v = (h / 2) * f(lerp(a, b, (i + 0.5) / n)), x = n1((i + 0.5) * gap); return `M${x} ${n1(-v)}V${n1(v + 0.1)}`; }).join(''), color, n1(gap * 0.58), p); };
/** The strip every sound loop shares: the whole clip, lighting up as it plays. */
export const strip = (id: string, color: Str = C.yellow, bg: Str = C.night, dim: Str = C.navy3): Kid[] => [rect(-60, 322, 520, 160, bg), bars(id, 360, 58, dim, { x: 20, y: 361 }), g({ clip: rect(0, 322, t => 20 + t * 360, 90, '#fff') }, bars(id, 360, 58, color, { x: 20, y: 361 })), rect(-2, 329, 4, 64, C.white, { x: t => 20 + t * 360, rx: 2 })];
/** A loop with its sound strip. Times inside are given in seconds through the clock. */
export const heard = (id: string, dur: number, bg: Str, still: number, draw: (q: Clock) => Kid[], color: Str = C.yellow, under: Str = C.night): Loop => loop(id, dur, bg, still / dur, () => [g({ clip: rect(-60, -60, 520, 382, '#fff') }, ...draw(s => s / dur)), ...strip(id, color, under)]);

/** 1 at each moment, then falling away over `fall`. Moments and fall are loop time. */
export const beats = (at: number[], fall: number): Fn => t => { let v = 0; for (const a of at) if (t >= a && t < a + fall) v = Math.max(v, (1 - (t - a) / fall) ** 2); return v; };
/** A mouth that follows the clip between two moments. */
export const lips = (id: string, a: number, b: number): Fn => { const f = level(id); return t => (t >= a && t < b ? clamp(f(t) * 1.25 - 0.15) : 0); };

export const mic = (p: Props = {}, c: Str = C.navy, head: Str = C.white): Node => g(p, line('M-26 -34V-14A26 26 0 0 0 26 -14V-34M0 12V44', c, 7), box(34, 62, head, { y: -34, rx: 17 }), line('M-17 -34H17M-17 -46H17M-17 -22H17', c, 4));
/** A speaker whose cone jumps with `push`. */
export const speaker = (p: Props, push: Num, c: Str = C.navy, cone: Str = C.yellow): Node => { const f: Fn = typeof push === 'function' ? push : () => push; return g(p, box(92, 132, c, { rx: 12 }), circ(16, C.navy3, { y: -40 }), circ(8, cone, { y: -40, s: t => 1 + f(t) * 0.35 }), circ(34, C.navy3, { y: 22 }), circ(27, cone, { y: 22, s: t => 0.86 + f(t) * 0.32 }), circ(10, c, { y: 22, s: t => 0.86 + f(t) * 0.5 })); };
/** Rings of sound leaving a point at each moment. */
export const rings = (x: Num, y: Num, at: number[], c: Str, far = 90, len = 0.18, w = 7, start = 14): Kid[] => at.map(a => circ(t => start + (far - start) * clamp((t - a) / len), 'none', { x, y, stroke: c, 'stroke-width': t => w * (1 - clamp((t - a) / len)) + 0.5, o: t => (t >= a && t < a + len ? 1 : 0) }));
export const note = (p: Props = {}, c: Str = C.yellow, two = false): Node => (two ? g(p, line('M-14 12V-28L22 -36V4', c, 7), circ(9, c, { x: -22, y: 13 }), circ(9, c, { x: 14, y: 5 })) : g(p, line('M8 12V-30Q22 -26 22 -10', c, 7), circ(10, c, { y: 13 })));
/** A speech bubble with its tail at 0,0, holding words or a squiggle. */
export const says = (w: number, h: number, words: string | Kid, p: Props = {}, bg: Str = C.white, ink: Str = C.navy, size = 28): Node => g(p, path('M-4 0L2 -30H34Z', bg), box(w, h, bg, { y: -h / 2 - 22, rx: Math.min(24, h / 2) }), typeof words === 'string' ? text(words, size, ink, { y: -h / 2 - 22 + size * 0.34 }, 0, 'body') : g({ y: -h / 2 - 22 }, words));
/** Pops in at a, out at b. */
export const pops = (a: number, b: number, len = 0.05): Fn => k([a, 0], [a + len, 1, 'back'], [b - len * 0.7, 1], [b, 0, 'in']);
export const phones = (p: Props = {}, c: Str = C.pink): Node => g(p, line('M-58 0A58 62 0 0 1 58 0', c, 10), box(22, 42, c, { x: -60, y: 8, rx: 10 }), box(22, 42, c, { x: 60, y: 8, rx: 10 }));
