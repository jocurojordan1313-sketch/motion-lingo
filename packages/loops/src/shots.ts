// Pieces shared by the camera, lens and composition loops: a full-length actor, framing guides, camera height diagrams.
import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { k, lerp, osc, rep, type Fn } from './motion.ts';
import { C } from './palette.ts';
import { box, camera, circ, dashed, g, line, oval, path, rect } from './parts.ts';
import { portrait, type Look } from './scenes.ts';

const full = (c: Str, p: Props = {}) => rect(-60, -60, 520, 520, c, p);
export interface Body extends Look { legs?: Str; armL?: string; armR?: string; hold?: Kid; dress?: boolean }
/** Whole figure facing us with a face that holds up in close-up. Shoulders at 0,0, top of the head at -180, feet at 480. */
export const actor = (p: Props = {}, o: Body = {}): Node => g(p,
  ...[-1, 1].map(q => g({}, line(`M${q * 34} 190L${q * 38} 450`, o.legs ?? C.navy2, 52), path(`M${q * 38 - 30} 480V456Q${q * 38} 430 ${q * 38 + 30} 456V480Z`, C.night))),
  path('M-90 -8H90L74 200Q0 222 -74 200Z', o.top ?? C.yellow), rect(-76, 182, 152, 16, C.night),
  line(o.armL ?? 'M-78 4L-104 110L-96 214', o.top ?? C.yellow, 34), line(o.armR ?? 'M78 4L104 110L96 214', o.top ?? C.yellow, 34),
  ...[o.armL ?? 'M-78 4L-104 110L-96 214', o.armR ?? 'M78 4L104 110L96 214'].map(d => { const [x, y] = d.split('L').pop()!.split(' ').map(Number); return circ(20, o.skin ?? C.skin, { x, y: y + 12 }); }),
  portrait({}, o), o.hold);
/** Corner marks of a viewfinder. */
export const finder = (c: Str = C.white, p: Props = {}, m = 22, len = 34, w = 6): Node => g(p, line(rep(4, i => { const x = i % 2 ? 400 - m : m, y = i > 1 ? 400 - m : m, a = i % 2 ? -len : len, b = i > 1 ? -len : len; return `M${x + a} ${y}H${x}V${y + b}`; }).join(''), c, w, { 'stroke-linejoin': 'round' }));
/** Starts on the full figure, then tightens to the crop. The little map shows where the frame sits on the body. */
export const framing = (y0: number, y1: number, o: Body, bg: Kid[], more: { fromY0?: number; fromY1?: number; map?: string; front?: Kid[]; x?: number } = {}): Kid[] => {
  const u = k([0.06, 0], [0.3, 1, 'io'], [0.84, 1], [0.99, 0, 'io']), A = more.fromY0 ?? -260, B = more.fromY1 ?? 520, a: Fn = t => lerp(A, y0, u(t)), b: Fn = t => lerp(B, y1, u(t)), S: Fn = t => 400 / (b(t) - a(t));
  const m = 0.17, mapX = 344, mapY = 304;
  return [g({ x: t => 200 - (more.x ?? 0) * S(t), y: t => -a(t) * S(t), s: S }, ...bg, actor({}, o), ...(more.front ?? [])), finder(),
    g({ x: mapX, y: mapY }, box(84, 132, more.map ?? C.navy, { y: 25, rx: 12 }), actor({ s: m }, { ...o, hold: undefined }), line(t => { const x = Math.min(36, (b(t) - a(t)) * m * 0.43), p = Math.max(-36, a(t) * m), q = Math.min(86, b(t) * m); return `M${(-x).toFixed(1)} ${p.toFixed(1)}H${x.toFixed(1)}V${q.toFixed(1)}H${(-x).toFixed(1)}Z`; }, C.yellow, 4.5, { 'stroke-linejoin': 'round' }))];
};
/** Left: where the camera stands. Right: what it sees. The horizon always sits at the height of the lens. */
export const level = (camY: number, o: Body, sky: string, floor: string, near: Kid[] = []): Kid[] => {
  const c = k([0.06, camY < 0 ? 300 : -115], [0.34, camY, 'io'], [0.86, camY], [0.99, camY < 0 ? 300 : -115, 'io']), s = 0.34, base = 176, S = 0.78;
  return [rect(0, 0, 400, 400, sky), g({ clip: rect(154, 0, 246, 400, '#fff') }, rect(154, 200, 246, 200, floor), ...rep(9, i => line(`M${277 + (i - 4) * 12} 200L${277 + (i - 4) * 120} 400`, C.navy, 3, { o: 0.25 })), ...[180, 366].map((x, i) => g({ x, y: t => 200 - (c(t) - 480) * 0.34, s: 0.34 }, rect(-34, -760, 68, 760, C.navy3), ...rep(5, j => rect(-18, -720 + j * 140, 36, 60, i ? C.yellow : C.cream)))), g({ x: 277, y: t => 200 - c(t) * S, s: S }, actor({}, o)), ...near), dashed('M154 200H400', C.white, 4, '3 11'),
    rect(0, 0, 150, 400, C.navy), rect(150, 0, 6, 400, C.white), rect(0, base + 480 * s, 150, 100, C.navy2), actor({ x: 108, y: base, s }, o), dashed(t => `M44 ${(base + c(t) * s).toFixed(1)}H98`, C.yellow, 4, '2 9'), line(t => `M20 ${(base + c(t) * s + 10).toFixed(1)}L8 ${base + 480 * s}M20 ${(base + c(t) * s + 10).toFixed(1)}L34 ${base + 480 * s}`, C.cream, 4), g({ x: 42, y: t => base + c(t) * s, s: 0.56 }, camera(C.pink))];
};
/** Small top-corner diagram on a dark card. */
export const inset = (x: number, y: number, w: number, ht: number, ...kids: Kid[]): Node => g({ x, y }, box(w, ht, C.navy, { rx: 14, stroke: C.white, 'stroke-width': 4 }), g({ clip: box(w - 4, ht - 4, '#fff', { rx: 12 }) }, ...kids));
export const blink: Fn = t => ((t > 0.44 && t < 0.465) || (t > 0.72 && t < 0.745) ? 0.1 : 1);
export const sway = (a = 3, n = 2): Fn => osc(0, a, n);
export { full };
/** A hill-and-sky backdrop in figure units, for behind an actor. */
export const hills = (sky: string, a: string, b: string, sun: string = C.yellow): Kid[] => [rect(-900, -900, 1800, 1800, sky), circ(70, sun, { x: 190, y: -150 }), path('M-900 200Q-400 -60 0 120T900 40V900H-900Z', a), path('M-900 400Q-200 330 100 400T900 380V900H-900Z', b)];
export const wrap = (v: number) => ((v % 1) + 1) % 1;
export const drone = (p: Props = {}) => g(p, line('M-38 -8H38', C.navy, 7), box(34, 20, C.navy, { rx: 7 }), circ(7, C.pink, { y: 12 }), ...[-38, 38].map(x => oval(t => 6 + Math.abs(Math.sin(t * 200)) * 18, 4, C.white, { x, y: -16 })));
/** Three-quarter back view of a head and shoulder, close to the lens. */
export const back = (p: Props, top: Str, hair: Str) => g(p, path('M-150 260V120Q-150 20 -40 10H40Q150 20 150 120V260Z', top), rect(-30, -30, 60, 60, C.skin2), path('M-78 -60Q-84 -170 0 -170T78 -60Q80 0 40 12H-40Q-80 0 -78 -60Z', hair));
export const side = (p: Props, top: Str, hair: Str, mouth: Num = 0) => g(p, path('M-90 60Q-90 -40 -20 -46H20Q70 -40 80 60Z', top), rect(-22, -76, 40, 44, C.skin2), path('M-62 -130C-62 -200 50 -204 54 -140L74 -112Q76 -104 60 -102V-88Q60 -62 20 -62Q-56 -62 -62 -130Z', C.skin), path('M-70 -110C-84 -216 60 -224 58 -150Q20 -166 -6 -150Q-10 -110 -34 -84Q-64 -84 -70 -110Z', hair), circ(6, C.navy, { x: 36, y: -128 }), line('M38 -82H54', C.navy, 5), oval(8, t => (typeof mouth === 'function' ? mouth(t) : mouth) * 9 + 0.1, C.navy, { x: 48, y: -80 }));
export const car = (p: Props = {}, c: Str = C.pink) => g(p, path('M-92 -14V-40Q-90 -52 -70 -54L-46 -84H24L56 -54Q90 -50 92 -34V-14Z', c), path('M-38 -56L-26 -76H-8V-56ZM2 -56V-76H18L36 -56Z', C.sky), ...[-52, 52].map(x => g({ x, y: -14 }, circ(18, C.navy), circ(8, C.cream))));
export const roofs = (n: number, x0: number, dx: number, y: number, s: number) => rep(n, i => box(44 * s, 36 * s, [C.pink, C.yellow, C.cream, C.orange][i % 4], { x: x0 + i * dx, y, rx: 4 }));

