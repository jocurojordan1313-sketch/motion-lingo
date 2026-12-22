import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { rep, type Fn } from './motion.ts';
import { C, mix } from './palette.ts';
import { box, circ, eyes, g, line, oval, path, rect } from './parts.ts';

/**
 * A head and shoulders that can be relit. It fills the 400 frame, faces the lens, and has a nose, because the nose
 * shadow is what tells most portrait lighting patterns apart. Shadows and light are shapes laid over it, cut to its outline.
 */
export interface Who { hair?: Str; top?: Str; skin?: Str }
export interface Mood { open?: Num; smile?: number; brow?: number; turn?: number; look?: Num; nose?: Str; ink?: Str; extra?: Kid }
const HEAD = 'M108 160Q108 284 200 288Q292 284 292 160Q292 70 200 70Q108 70 108 160Z', BODY = 'M0 400H400Q394 322 316 312L236 300V250H164V300L84 312Q6 322 0 400Z', HAIR = 'M100 178Q88 44 200 44Q312 44 300 178Q296 128 262 116Q180 128 150 104Q112 126 100 178Z';
// Every part runs the same way round, so overlaps stay filled.
const CUT = `${HEAD}${BODY}M100 178Q112 126 150 104Q180 128 262 116Q296 128 300 178Q312 44 200 44Q88 44 100 178ZM90 184A16 16 0 0 0 122 184A16 16 0 0 0 90 184ZM278 184A16 16 0 0 0 310 184A16 16 0 0 0 278 184Z`;
export const OUT = 'M0 400Q6 322 84 312L164 300V282Q104 262 104 172Q90 44 200 44Q310 44 296 172Q296 262 236 282V300L316 312Q394 322 400 400';
export const ALL = 'M-60 -60H460V460H-60Z';
export const sit = (w: Who, p: Props = {}, over: Kid[] = [], m: Mood = {}): Node => {
  const d = m.turn ?? 0, skin = w.skin ?? C.skin, hair = w.hair ?? C.pink2, s = m.smile ?? 10;
  return g(p, path(BODY, w.top ?? C.teal), path('M164 250H236V300Q200 330 164 300Z', skin), rect(160, 282, 80, 8, C.night, { o: 0.16 }), ...(d ? [circ(17, skin, { x: 112 - d * 0.1, y: 184 })] : [circ(15, skin, { x: 106, y: 184 }), circ(15, skin, { x: 294, y: 184 })]), path(HEAD, skin), path(HAIR, hair),
    g({ x: d }, g({ x: m.look ?? 0 }, eyes(68, 9, m.ink ?? C.navy, { x: 200, y: 176 }, m.open ?? 1)), ...[-1, 1].map(q => line('M-17 0Q0 -7 17 0', w.hair ?? C.pink2, 7, { x: 200 + q * 34, y: 146, r: q * (m.brow ?? 0) })), path('M202 172Q210 196 216 210Q206 222 188 215', 'none', { stroke: m.nose ?? '#e08a55', 'stroke-width': 5, 'stroke-linecap': 'round' }), path(`M172 ${246 - s / 3}Q200 ${246 + s} 228 ${246 - s / 3}`, 'none', { stroke: m.ink ?? C.navy, 'stroke-width': 7, 'stroke-linecap': 'round' }), m.extra),
    g({ clip: path(CUT, '#fff') }, ...over));
};
/** Shadow and light laid on a sitter. */
export const sh = (d: Str, o: Num = 0.62, blur: Num = 0, c: Str = C.night): Node => g({ blur }, path(d, c, { o }));
export const gl = (d: Str, c: Str, o: Num = 0.5, blur: Num = 0): Node => g({ blur }, path(d, c, { o }));
/** A light that catches the outline from behind; `side` keeps only one half. */
export const rim = (c: Str, w: number, o: Num = 1, side: 'left' | 'right' | 'both' = 'both'): Node => g({ clip: rect(side === 'right' ? 200 : -60, -60, side === 'both' ? 520 : 260, 520, '#fff') }, path(OUT, 'none', { stroke: c, 'stroke-width': w, o, 'stroke-linejoin': 'round' }));
/** The shadow side for a light on the left, at 45 degrees. */
export const KEY = 'M460 -60H232Q222 60 212 130Q206 160 214 196L238 214Q222 236 220 262Q214 290 232 320Q250 360 236 460H460Z';
export const HALF = 'M200 -60H460V460H200Z';
/** The set seen from above: a head facing the camera, and lamps at an angle (0 = by the lens, 90 = right of picture, 180 = behind). */
export interface Spot { a: Num; c?: Str; o?: Num; w?: number; r?: number }
export const plan = (ls: Spot[], p: Props = {}, turn: Num = 0): Node => g(p, box(116, 116, C.navy, { rx: 14, stroke: C.white, 'stroke-width': 4 }),
  ...ls.map(({ a, c = C.yellow, o = 1, w = 20, r = 42 }) => g({ r: t => -(typeof a === 'function' ? a(t) : a) }, path(`M${-w / 2} ${r}L-13 0H13L${w / 2} ${r}Z`, c, { o: t => (typeof o === 'function' ? o(t) : o) * 0.42 }), box(w, 9, c, { y: r, rx: 3, o }))),
  g({ r: turn }, path('M-5 12L0 21L5 12Z', C.skin), circ(13, C.pink2), path('M-13 0A13 13 0 0 0 13 0Z', C.skin)), path('M-7 57V49H7V57Z', C.white));
/** Lamps for sets, all pointing right. */
export const can = (p: Props = {}, c: Str = C.yellow, body: Str = C.navy3): Node => g(p, box(46, 38, body, { x: -20, rx: 8 }), path('M0 -22L18 -32V32L0 22Z', body), rect(14, -28, 6, 56, c, { rx: 2 }));
export const soft = (p: Props = {}, h = 120, c: Str = C.white, body: Str = C.navy3): Node => g(p, path(`M-60 -14L0 ${-h / 2}V${h / 2}L-60 14Z`, body), box(22, 30, body, { x: -68, rx: 5 }), box(12, h, c, { rx: 4 }));
export const beam = (len: number, a: number, b: number, c: Str, o: Num, p: Props = {}): Node => path(`M0 ${-a / 2}L${len} ${-b / 2}V${b / 2}L0 ${a / 2}Z`, c, { o, ...p });
export const stand = (x: number, y: number, c: Str = C.navy3): Node => line(`M${x} ${y}V420`, c, 7);
export const glow = (r: number, c: Str, o: Num = 0.4, p: Props = {}): Kid[] => rep(4, i => circ(r * (1 - i * 0.22), c, { ...p, o: t => (typeof o === 'function' ? o(t) : o) * 0.42 }));
/** Dims everything drawn before it. */
export const night = (o: Num, c: Str = C.night): Node => rect(-60, -60, 520, 520, c, { o });
/** Flame. */
export const flame = (p: Props = {}, n = 5): Node => { const w = (q: number): Fn => t => Math.sin(t * Math.PI * 2 * n + q) * 6 + Math.sin(t * Math.PI * 2 * (n * 2 + 1) + q * 2) * 4; return g(p, ...[[1, C.orange], [0.66, C.yellow], [0.32, C.cream]].map(([s, c], i) => path(t => `M0 0C-46 -4 -44 -52 ${(-16 + w(i)(t)).toFixed(1)} -78Q${(-4 + w(i)(t)).toFixed(1)} -100 ${(w(i + 1)(t) * 1.4).toFixed(1)} -128C${(22 + w(i)(t)).toFixed(1)} -92 48 -58 34 -22Q24 0 0 0Z`, c as string, { s: s as number }))); };
export const warm = (c: string, to: string, u: Num): Str => (typeof u === 'function' ? t => mix(c, to, u(t)) : mix(c, to, u));
