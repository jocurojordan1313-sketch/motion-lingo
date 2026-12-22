// Pieces shared by the lens, light and color loops: a night scene, a lens you can work, meters and dials.
import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { clamp, random, rep, type Fn } from './motion.ts';
import { C, mix } from './palette.ts';
import { box, circ, g, house, line, oval, path, rect, text, tower, tree } from './parts.ts';
import { full } from './shots.ts';

const spread = (i: number, base: number): number => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); } return r; };
/** City lights at fixed spots, each drawn by `make` so a loop can change their shape. */
export const lights = (make: (i: number, c: string) => Node, n = 14): Kid[] => rep(n, i => g({ x: Math.round(spread(i + 1, 2) * 400), y: Math.round(20 + spread(i + 1, 3) * 210) }, make(i, [C.yellow, C.pink, C.orange, C.teal, C.cream][i % 5])));
/** Daylight view with near, middle and far things. Blur each plane on its own. */
export const planes = (near: Num = 0, mid: Num = 0, far: Num = 0, who: Kid = null): Kid[] => [g({ blur: far }, rect(-160, -160, 720, 720, C.sky), circ(34, C.yellow, { x: 330, y: 70 }), path('M-160 240L60 90L150 190L270 70L560 260V400H-160Z', C.navy3), tower(56, 110, C.pink2, C.yellow, { x: 330, y: 250 })), rect(-160, 240, 720, 320, C.teal), g({ blur: mid }, tree({ x: 70, y: 280, s: 1.1 }, C.navy2), who), g({ blur: near }, flower(330, 420, 1.5, C.pink), flower(392, 440, 1.7, C.yellow))];
export const flower = (x: number, y: number, s: number, c: Str): Node => g({ x, y, s }, line('M0 0V-70', C.navy2, 6), ...rep(6, i => oval(9, 18, c, { x: Math.sin((i * Math.PI) / 3) * 17, y: -78 - Math.cos((i * Math.PI) / 3) * 17, r: i * 60 })), circ(10, C.orange, { y: -78 }));
/** A lens side on, glass at the right, centered on 0,0. `turn` slides the grip ribs on the ring. */
export const barrel = (p: Props = {}, turn: Num = 0, body: Str = C.navy, ring: Str = C.pink): Node => { const u: Fn = typeof turn === 'function' ? turn : () => turn; return g(p, box(150, 92, body, { rx: 10 }), box(30, 108, body, { x: 80, rx: 8 }), oval(9, 44, C.sky, { x: 95 }), box(20, 76, C.navy3, { x: -82, rx: 4 }), box(56, 102, ring, { x: 6, rx: 6 }), g({ clip: box(56, 98, '#fff', { x: 6 }) }, ...rep(12, i => rect(-22, -4, 56, 5, body, { y: t => (((i * 14 + u(t) * 14) % 168) + 168) % 168 - 84, o: 0.5 })))); };
/** Iris of eight blades. `open` 0..1. */
export const iris = (r: number, open: Fn, p: Props = {}, blade: Str = C.navy2, hole: Str = C.sky): Node => g(p, circ(r, hole), ...rep(8, i => path(t => { const a = r * (0.12 + open(t) * 0.86), A = (i * Math.PI) / 4, B = A + 0.95; return `M${(Math.cos(A) * a).toFixed(1)} ${(Math.sin(A) * a).toFixed(1)}L${(Math.cos(B) * a).toFixed(1)} ${(Math.sin(B) * a).toFixed(1)}L${(Math.cos(B) * r * 1.1).toFixed(1)} ${(Math.sin(B) * r * 1.1).toFixed(1)}L${(Math.cos(A) * r * 1.1).toFixed(1)} ${(Math.sin(A) * r * 1.1).toFixed(1)}Z`; }, i % 2 ? blade : C.navy3, { clip: circ(r, '#fff') })), circ(r, 'none', { stroke: C.navy, 'stroke-width': 12 }));
/** Slider with a knob; `u` runs 0..1. */
export const fader = (w: number, u: Fn, p: Props = {}, knob: Str = C.yellow, track: Str = C.night): Node => g(p, box(w, 10, track, { rx: 5 }), circ(13, knob, { x: t => -w / 2 + clamp(u(t)) * w }));
/** Labels that swap at given times. */
export const swaps = (labels: [number, number, string][], size: number, c: Str, p: Props = {}, font: 'brand' | 'mono' | 'body' = 'brand'): Node => g(p, ...labels.map(([a, b, s]) => text(s, size, c, { o: t => (t >= a && t < b ? 1 : 0) }, 0, font)));
/** Film-style noise: a few fixed speckle patterns that swap every step, `fps` steps across the loop. */
export const specks = (n: number, size: number, c: (i: number) => string, o: Num = 0.5, fps = 60, w = 400, ht = 400, layers = 6): Node => {
  const r = random(n * 7 + size);
  return g({ o }, ...rep(layers, l => g({ o: t => (Math.floor(t * fps) % layers === l ? 1 : 0) }, ...[0, 1].map(q => path(rep(Math.ceil(n / 2), () => `M${Math.round(r() * w)} ${Math.round(r() * ht)}h${size}v${size}h${-size}Z`).join(''), c(q))))));
};
/** A little street scene in colors you choose; good for before and after looks. */
export const view = (c: { sky: Str; sun: Str; hill: Str; land: Str; wall: Str; roof: Str; glass: Str; leaf: Str }, p: Props = {}): Node => g(p, full(c.sky), circ(36, c.sun, { x: 306, y: 84 }), path('M-60 260Q90 150 230 232T460 210V460H-60Z', c.hill), rect(-60, 286, 520, 200, c.land), house({ x: 210, y: 300, s: 1.5 }, c.wall, c.roof, c.glass), tree({ x: 84, y: 306, s: 1.4 }, c.leaf));
export const DAY = { sky: C.sky, sun: C.yellow, hill: '#7fdccf', land: C.teal, wall: C.cream, roof: C.pink, glass: C.sky, leaf: '#1f9f8e' };
export const tint = (c: typeof DAY, to: string, u: number): typeof DAY => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, mix(v as string, to, u)])) as typeof DAY;
export { full };
