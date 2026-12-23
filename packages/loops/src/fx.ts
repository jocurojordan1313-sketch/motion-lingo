// Shared pieces for the visual effects loops: particles, smoke, wobble and silhouettes.
import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { clamp, k, random, rep, TAU, type Fn } from './motion.ts';
import { C, mix } from './palette.ts';
import { box, circ, g, line, person, rect, text } from './parts.ts';
import { wrap } from './shots.ts';

/** Smooth noise that comes back to where it started when t reaches 1. */
export const noise = (seed: number, speed = 2) => (t: number, x = 0): number =>
  Math.sin((t * speed + seed * 0.37 + x) * TAU) * 0.5 + Math.sin((t * (speed + 1) - seed * 0.61 + x * 1.7) * TAU) * 0.3 + Math.sin((t * (speed + 3) + seed * 0.13 - x * 2.3) * TAU) * 0.2;

type Speck = { x: number; y: number; r: number; o: number };
/** A steady stream: each particle lives one cycle, offset from the last. `at` maps life 0..1 to a place. */
export const stream = (n: number, cycles: number, at: (life: number, r: number[], i: number) => Speck, color: (r: number[], i: number) => Str, seed = 3, p: Props = {}): Node => {
  const rnd = random(seed);
  return g(p, ...rep(n, i => { const r = rep(5, () => rnd()), life: Fn = t => wrap(t * cycles + i / n); return circ(t => Math.max(0, at(life(t), r, i).r), color(r, i), { x: t => at(life(t), r, i).x, y: t => at(life(t), r, i).y, o: t => clamp(at(life(t), r, i).o) }); }));
};
/** Round flames that rise, narrow and die. */
export const fire = (w: number, h: number, p: Props = {}, n = 16, hot: string[] = ['#e8431f', '#ff8a1f', '#ffd21f', '#fff3b0']): Node => g(p, ...hot.map((c, q) => stream(Math.round(n * (1 - q * 0.12)), 3, (u, r) => ({ x: (r[0] - 0.5) * w * (1 - q * 0.2) * (1 - u * 0.8) + Math.sin(u * 7 + r[1] * 9) * w * 0.07, y: -u * h * (1 - q * 0.22) * (0.7 + r[2] * 0.5), r: w * 0.2 * (1 - q * 0.17) * (1 - u) ** 0.8, o: 1 }), () => c, q + 5)));
/** Smoke that swells and thins as it climbs. */
export const smoke = (w: number, h: number, p: Props = {}, n = 16, a = '#5c6070', b = '#c9ccd6', cycles = 1): Node => stream(n, cycles, (u, r) => ({ x: (r[0] - 0.5) * w * 0.4 + Math.sin(u * 5 + r[1] * 6) * w * 0.25 * u, y: -u * h, r: w * (0.12 + u * 0.3) * (0.7 + r[2] * 0.5), o: Math.min(1, u * 8) * (1 - u) * 1.3 }), r => mix(a, b, r[3]), 11, p);
/** One flat color person, for mattes and shadows. */
export const shape = (c: Str, p: Props, pose: object = {}): Node => person(p, pose, { top: c, hair: c, legs: c, skin: c, face: false } as object);
export const checks = (a = '#ffffff', b = '#d5d8e4', s = 25): Node => g({}, rect(0, 0, 400, 400, a), ...rep(Math.round(400 / s), r => line(`M${(r % 2) * s} ${r * s + s / 2}H400`, b, s, { 'stroke-dasharray': `${s} ${s}`, 'stroke-linecap': 'butt' })));
/** A caption on a dark tag, readable over any picture. */
export const tag = (s: string, x: Num, y: Num, o: Num = 1, w = 0, bg: Str = C.navy, fg: Str = C.white, size = 22): Node => g({ x, y, o }, box(w || s.length * size * 0.62 + 30, size + 16, bg, { rx: (size + 16) / 2 }), text(s, size, fg, { y: size * 0.34 }));
/** Captions on tags that take turns. */
export const tags = (list: [number, number, string][], x = 200, y = 374, size = 22): Kid[] => list.map(([a, b, s]) => tag(s, x, y, t => (t >= a && t < b ? 1 : 0), 0, C.navy, C.yellow, size));
/** Cross marks a tracker leaves on corners or points. */
export const mark = (c: Str, p: Props = {}, r = 12): Node => g(p, line(`M${-r} 0H${r}M0 ${-r}V${r}`, c, 4), box(r * 1.5, r * 1.5, 'none', { stroke: c, 'stroke-width': 3 }));
/** Steps up through the loop, holds, then goes home before the end. */
export const step = (a: number, b: number, c = 0.92, d = 0.99): Fn => k([a, 0], [b, 1, 'io'], [c, 1], [d, 0, 'io']);
