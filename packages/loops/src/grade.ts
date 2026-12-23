import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { clamp, k, rep, TAU, type Fn } from './motion.ts';
import { C, mix } from './palette.ts';
import { box, circ, dashed, g, line, oval, path, person, rect, text } from './parts.ts';
import { sit, type Mood } from './lit.ts';

/** A look changes one color into another. Pictures below ask a `Tone` for every color they use, so any look can be put on any picture. */
export type Look = (hex: string) => string;
export type Tone = (hex: string) => Str;
export const raw: Tone = c => c;
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (v: number[]) => '#' + v.map(n => Math.round(clamp(n) * 255).toString(16).padStart(2, '0')).join('');
export const luma = (c: string) => { const [r, gg, b] = rgb(c); return r * 0.3 + gg * 0.59 + b * 0.11; };
export const sat = (n: number): Look => c => { const l = luma(c); return hex(rgb(c).map(v => l + (v - l) * n)); };
export const con = (n: number, pivot = 0.45): Look => c => hex(rgb(c).map(v => pivot + (v - pivot) * n));
export const add = (r: number, gg: number, b: number): Look => c => hex(rgb(c).map((v, i) => v + [r, gg, b][i]));
export const gain = (r: number, gg: number, b: number): Look => c => hex(rgb(c).map((v, i) => v * [r, gg, b][i]));
export const lift = (to: string, n: number): Look => c => { const T = rgb(to); return hex(rgb(c).map((v, i) => v + (T[i] - v) * n * (1 - v))); };
/** Spreads colors along a ramp by how bright they are. */
export const ramp = (...stops: string[]): Look => c => { const p = clamp(luma(c)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)); return mix(stops[i], stops[i + 1], p - i); };
export const toward = (to: string, n: number): Look => c => mix(c, to, n);
/** One tint for the shadows, another for the highlights. */
export const split = (dark: string, light: string, n: number): Look => c => { const l = luma(c); return l < 0.5 ? mix(c, dark, n * (1 - l * 2)) : mix(c, light, n * (l * 2 - 1)); };
export const hue = (deg: number): Look => c => { const [r, gg, b] = rgb(c), a = (deg * Math.PI) / 180, co = Math.cos(a), s = Math.sin(a), q = (1 - co) / 3, w = Math.sqrt(1 / 3) * s; return hex([r * (co + q) + gg * (q - w) + b * (q + w), r * (q + w) + gg * (co + q) + b * (q - w), r * (q - w) + gg * (q + w) + b * (co + q)]); };
export const both = (...ls: Look[]): Look => c => ls.reduce((v, l) => l(v), c);
export const set = (l: Look): Tone => c => l(c);
/** Slides from the plain picture into a look. */
export const ease = (l: Look, u: Fn, from: Look = c => c): Tone => c => { const a = from(c), b = l(c); return a === b ? a : t => mix(a, b, u(t)); };

// ---------- pictures ----------
const leaf = (m: Tone, x: number, y: number, s: number, c = '#2f7f3a') => g({ x, y, s }, rect(-6, -40, 12, 40, m('#6b4226')), circ(34, m(c), { x: -18, y: -66 }), circ(34, m(c), { x: 18, y: -66 }), circ(38, m(c), { y: -94 }));
/** A park: sky, grass, trees, and someone in a red coat. */
export const park = (m: Tone, o: { coat?: Str; grass?: Str; walk?: Fn; who?: boolean } = {}): Node => g({}, rect(-60, -60, 520, 520, m('#6fb9ea')), circ(34, m('#ffe28a'), { x: 324, y: 70 }), circ(30, m('#f4f8fb'), { x: 80, y: 80 }), circ(38, m('#f4f8fb'), { x: 118, y: 72 }), circ(26, m('#f4f8fb'), { x: 154, y: 84 }),
  path('M-60 220Q60 130 190 206T460 170V460H-60Z', m('#5f8f8a')), path('M-60 270Q140 226 460 262V460H-60Z', o.grass ?? m('#62b04a')), path('M150 460Q190 330 250 256H262Q300 340 340 460Z', m('#e2c793')), leaf(m, 66, 292, 1.15), leaf(m, 350, 280, 0.95, '#3f9a45'),
  o.who === false ? null : person({ x: 204, y: 368, s: 1.5 }, o.walk ? { armL: (t: number) => o.walk!(t) * 24, armR: (t: number) => -o.walk!(t) * 24 } : {}, { top: o.coat ?? m('#d9362f'), hair: m('#4a2b1a'), legs: m('#2c3550'), skin: m('#f0b184'), ink: m('#1d1a22') }), o.who === false ? null : path('M-27 -100H27L36 -56H-36Z', o.coat ?? m('#d9362f'), { x: 204, y: 368, s: 1.5 }));
/** A face against a sunlit wall. */
export const face = (m: Tone, p: Props = {}, over: Kid[] = [], mood: Mood = {}, o: { bg?: string; side?: string; hair?: string; top?: string; skin?: string } = {}): Node => g({}, rect(-60, -60, 520, 520, m(o.bg ?? '#8fb7c9')), path('M250 -60H460V460H330Z', m(o.side ?? '#e8c48e')), sit({ hair: m(o.hair ?? '#5b3420'), top: m(o.top ?? '#c9483a'), skin: m(o.skin ?? '#f0b184') }, p, over, { ink: m('#241a22'), nose: m('#c67a4e'), ...mood }));
/** Fruit on a table. */
export const fruit = (m: Tone): Node => g({}, rect(-60, -60, 520, 520, m('#3f6f8f')), rect(-60, 270, 520, 200, m('#a5683a')), rect(-60, 270, 520, 12, m('#c98a55')), path('M268 274Q236 210 270 160V96H306V160Q340 210 308 274Z', m('#2f8f6a')), path('M262 236Q256 206 276 172', 'none', { stroke: m('#a9e6c8'), 'stroke-width': 8, 'stroke-linecap': 'round' }), circ(52, m('#d9362f'), { x: 120, y: 244 }), path('M120 196Q118 174 132 162', 'none', { stroke: m('#5b3a20'), 'stroke-width': 7, 'stroke-linecap': 'round' }), oval(12, 17, m('#ff9a8a'), { x: 100, y: 226, r: 20 }), circ(44, m('#f08a24'), { x: 200, y: 262 }), circ(8, m('#ffc887'), { x: 184, y: 246 }), path('M40 296Q100 356 190 312Q200 300 188 296Q110 318 58 278Q42 276 40 296Z', m('#f6d13a')), ...rep(6, i => circ(15, m('#6a3a8c'), { x: 250 + (i % 3) * 24 + (i > 2 ? 12 : 0), y: 306 + (i > 2 ? 22 : 0) })));
/** A street at night with lit windows. */
export const street = (m: Tone): Node => g({}, rect(-60, -60, 520, 520, m('#1b2a4a')), ...rep(5, i => g({ x: i * 92 - 20, y: 300 }, rect(0, -(170 + (i * 47) % 90), 80, 280, m(i % 2 ? '#2a3a5e' : '#34466e')), ...rep(6, j => rect(12 + (j % 2) * 34, -(150 + (i * 47) % 90) + Math.floor(j / 2) * 44, 22, 26, m((i + j) % 3 ? '#f2c14e' : '#22304f'))))), rect(-60, 296, 520, 170, m('#20273a')), rect(-60, 296, 520, 8, m('#46506a')), circ(24, m('#f4f1e0'), { x: 326, y: 52 }), line('M80 330V170Q80 150 104 150', m('#0f1626'), 9), circ(14, m('#fff0b8'), { x: 110, y: 156 }));
/** Sea, sand and an umbrella. */
export const shore = (m: Tone, wave: Num = 0): Node => g({}, rect(-60, -60, 520, 520, m('#74c7ee')), circ(38, m('#fff0a8'), { x: 90, y: 80 }), rect(-60, 180, 520, 120, m('#1f8fb5')), rect(-60, 216, 520, 6, m('#a6e2f0'), { x: wave }), path('M-60 276Q60 256 180 276T460 270V460H-60Z', m('#efd29a')), line('M270 366L300 196', m('#f7f3ea'), 9), ...rep(4, i => path(`M${[-96, -48, 0, 48][i]} 0Q${[-80, -36, 0, 36][i]} -76 0 -84Q${[-36, 0, 36, 80][i]} -76 ${[-48, 0, 48, 96][i]} 0Z`, m(i % 2 ? '#f7f3ea' : '#e2473c'), { x: 300, y: 212, r: 10 })), circ(24, m('#f2a13a'), { x: 130, y: 348 }), path('M108 340Q130 326 152 340', 'none', { stroke: m('#f7f3ea'), 'stroke-width': 7 }));

// ---------- instruments ----------
export const HUES = ['#ffd21f', '#ffa51f', '#ff7a2b', '#f5473b', '#d63384', '#8b45c9', '#5548d9', '#2b6ce0', '#1f9ed1', '#17a89a', '#38b35a', '#a3cb38'];
const P = (r: number, d: number) => `${(Math.sin((d * Math.PI) / 180) * r).toFixed(1)} ${(-Math.cos((d * Math.PI) / 180) * r).toFixed(1)}`;
/** The color wheel. `lit(i)` says how strongly each of the twelve hues stands out. */
export const wheel = (p: Props, r: number, lit: (i: number) => Num = () => 1, ...kids: Kid[]): Node => g(p, ...HUES.map((c, i) => { const a = i * 30, l = lit(i), L: Fn = typeof l === 'function' ? l : () => l; return g({ s: t => 1 + L(t) * 0.08 }, path(`M${P(r * 0.55, a - 14)}L${P(r, a - 14)}A${r} ${r} 0 0 1 ${P(r, a + 14)}L${P(r * 0.55, a + 14)}A${r * 0.55} ${r * 0.55} 0 0 0 ${P(r * 0.55, a - 14)}Z`, c, { o: t => 0.28 + L(t) * 0.72 })); }), ...kids);
/** Point on the wheel at `d` degrees. */
export const at = (r: number, d: number): [number, number] => [Math.sin((d * Math.PI) / 180) * r, -Math.cos((d * Math.PI) / 180) * r];
/** A tone graph from black (left) to white (right), drawn through `f`. */
export const graph = (size: number, f: (x: number, t: number) => number, p: Props = {}, c: Str = C.yellow, under: Kid = null): Node => { const h = size / 2, Y = (v: number) => h - clamp(v) * size; return g(p, box(size + 16, size + 16, C.navy, { rx: 10 }), under, line([1, 2, 3].map(i => `M${-h + (size * i) / 4} ${-h}V${h}M${-h} ${-h + (size * i) / 4}H${h}`).join(''), C.navy3, 2), dashed(`M${-h} ${h}L${h} ${-h}`, C.navy3, 3, '5 7'), path(t => rep(17, i => `${i ? 'L' : 'M'}${(-h + (size * i) / 16).toFixed(1)} ${Y(f(i / 16, t)).toFixed(1)}`).join(''), 'none', { stroke: c, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); };
/** Vectorscope face. */
export const scope = (r: number, p: Props = {}, ...kids: Kid[]): Node => g(p, circ(r + 10, C.night), circ(r, 'none', { stroke: C.navy3, 'stroke-width': 3 }), circ(r * 0.5, 'none', { stroke: C.navy3, 'stroke-width': 2 }), line(`M${-r} 0H${r}M0 ${-r}V${r}`, C.navy3, 2), ...([['R', '#ff4a4a', 345], ['M', '#ff4ae0', 45], ['B', '#4a6aff', 105], ['C', '#4ae8ff', 165], ['G', '#4aff6a', 225], ['Y', '#ffe84a', 285]] as const).map(([l, c, d]) => { const [x, y] = at(r * 0.82, d as number); return g({ x, y }, box(18, 18, 'none', { stroke: c as string, 'stroke-width': 3 }), text(l as string, 14, c as string, { x: x * 0.22, y: y * 0.22 + 5 }, 0, 'heavy')); }), ...kids);
export const chips = (cs: Str[], w: number, p: Props = {}, each: (i: number) => Props = () => ({})): Node => g(p, ...cs.map((c, i) => g({ x: (i - (cs.length - 1) / 2) * (w + 8) }, g(each(i), box(w, w * 0.9, c, { rx: w * 0.18, stroke: C.white, 'stroke-width': 4 })))));
/** Same picture before and after, with a handle sliding across. */
export const WIPE = k([0.04, 380], [0.4, 60, 'io'], [0.64, 60], [0.96, 380, 'io']);
export const wiped = (before: Kid, after: Kid, u: Fn = WIPE): Kid[] => [before, g({ clip: rect(0, -20, 460, 440, '#fff', { x: u }) }, after), g({ x: u }, rect(-3, 0, 6, 400, C.white), circ(20, C.white, { y: 346 }), line('M-6 -7L-12 0L-6 7M6 -7L12 0L6 7', C.navy, 4, { y: 346 }))];
export const pill = (s: Str | string, x: number, y: number, o: Num = 1, w = 150, bg: string = C.navy, fg: string = C.yellow): Node => g({ x, y, o }, box(w, 38, bg, { rx: 19 }), text(s as string, 22, fg, { y: 7 }));
export const turn = (t: number) => t * TAU;
