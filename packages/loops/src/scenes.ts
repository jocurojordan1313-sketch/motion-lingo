// Places to cut between. Each fills the 400 x 400 frame with room to spare on every side.
import type { Kid, Node, Num, Props, Str } from './engine.ts';
import { on, random, rep, type Fn } from './motion.ts';
import { block, box, circ, eyes, g, ground, house, line, oval, path, poly, rect, star, tower, tree } from './parts.ts';
import { C } from './palette.ts';

const B = -80, W = 560;
const back = (fill: string) => rect(B, B, W, W, fill);
export const day = (...more: Kid[]): Node => g({}, back(C.sky), circ(36, C.yellow, { x: 310, y: 84 }), rect(B, 290, W, 200, C.teal), tree({ x: 70, y: 304, s: 1.4 }, C.navy2), house({ x: 210, y: 306, s: 1.5 }), ...more);
export const city = (...more: Kid[]): Node => g({}, back(C.navy), circ(34, C.cream, { x: 92, y: 80 }), ...rep(5, i => tower(74, 130 + ((i * 67) % 120), i % 2 ? C.navy2 : C.navy3, C.yellow, { x: 34 + i * 84, y: 330 })), rect(B, 326, W, 160, C.pink), ...more);
export const beach = (...more: Kid[]): Node => g({}, back(C.yellow), circ(62, C.pink, { x: 280, y: 196 }), rect(B, 200, W, 120, C.teal), ...rep(4, i => line('M0 0H40', C.sky, 5, { x: 40 + i * 92, y: 226 + (i % 2) * 30 })), path(`M${B} 320Q100 270 220 296T480 280V480H${B}Z`, C.cream), g({ x: 110, y: 330, r: -12 }, rect(-4, -120, 8, 124, C.navy), path('M-70 -110A70 60 0 0 1 70 -110Z', C.pink), path('M-24 -110A24 60 0 0 1 24 -110Z', C.white)), ...more);
export const desert = (...more: Kid[]): Node => g({}, back(C.orange), circ(46, C.yellow, { x: 96, y: 100 }), path(`M${B} 270Q60 200 200 262T480 236V480H${B}Z`, C.pink), path(`M${B} 330Q120 270 260 322T480 310V480H${B}Z`, C.pink2), g({ x: 290, y: 330 }, block(34, 130, C.teal, { rx: 17 }), line('M-14 -44H-44V-84M14 -62H44V-104', C.teal, 20)), ...more);
export const snow = (...more: Kid[]): Node => g({}, back(C.sky), path(`M${B} 330L60 130L150 250L250 80L400 300L480 220V480H${B}Z`, C.navy3), path('M60 130L24 190L56 178L78 196L100 184ZM250 80L198 168L236 150L262 176L300 152Z', C.white), path(`M${B} 320Q100 280 240 316T480 300V480H${B}Z`, C.white), ...more);
export const forest = (...more: Kid[]): Node => g({}, back(C.teal), circ(40, C.cream, { x: 200, y: 90 }), ...rep(7, i => g({ x: -20 + i * 74, y: 330, s: 1 + (i % 3) * 0.3 }, rect(-6, -30, 12, 40, C.navy), poly([[0, -190], [38, -100], [-38, -100]], C.navy2), poly([[0, -140], [48, -24], [-48, -24]], C.navy2))), rect(B, 326, W, 160, C.navy), ...more);
const dots = (() => { const r = random(77); return rep(26, () => [Math.round(r() * 440 - 20), Math.round(r() * 440 - 20), 1.5 + r() * 2.5]); })();
export const space = (...more: Kid[]): Node => g({}, back(C.night), ...dots.map(([x, y, r]) => circ(r, C.cream, { x, y })), circ(76, C.pink, { x: 230, y: 190 }), path('M160 162Q230 190 302 162M154 190Q230 224 306 192M166 230Q230 252 294 232', 'none', { stroke: C.pink2, 'stroke-width': 9, 'stroke-linecap': 'round' }), oval(128, 24, 'none', { x: 230, y: 190, stroke: C.yellow, 'stroke-width': 9, r: -16, 'stroke-dasharray': '290 180', 'stroke-dashoffset': -20 }), ...more);
export const room = (...more: Kid[]): Node => g({}, back(C.pink), rect(238, 60, 110, 120, C.navy, { rx: 8 }), rect(248, 70, 90, 100, C.sky), line('M293 70V170M248 120H338', C.navy, 6), rect(B, 300, W, 180, C.navy2), g({ x: 80, y: 306 }, rect(-4, -150, 8, 150, C.navy), path('M-34 -146L-20 -196H20L34 -146Z', C.yellow), block(56, 8, C.navy, { rx: 4 })), ...more);

/** Shots shown one after another with plain cuts. Each starts at its time and runs to the next. */
export const cuts = (list: [number, Kid][], end = 1.1): Node => {
  // A shot that comes back is drawn once and shown again, which keeps files small.
  const shots = [...new Set(list.map(([, shot]) => shot))];
  return g({}, ...shots.map(shot => { const spans = list.flatMap(([a, s], i) => (s === shot ? [on(i ? a : -1, list[i + 1]?.[0] ?? end)] : [])); return g({ o: t => Math.max(...spans.map(f => f(t))) }, shot); }));
};
/** A strip of clips along the bottom with a playhead. Each clip is [how long, color]. */
export const strip = (clips: [number, Str][], head: Fn = t => t, p: Props = {}, ht = 30): Node => {
  const all = clips.reduce((s, c) => s + c[0], 0); let at = 0;
  return g({ x: 30, y: 352, ...p }, rect(-12, -10, 364, ht + 20, C.navy, { rx: 12 }), ...clips.map(([n, c]) => { const x = (at / all) * 340, w = (n / all) * 340; at += n; return rect(x + 1.5, 0, w - 3, ht, c, { rx: 5 }); }), rect(-2.5, -6, 5, ht + 12, C.white, { rx: 2, x: t => head(t) * 340 }));
};
export interface Look { skin?: Str; hair?: Str; top?: Str; look?: Num; up?: Num; open?: Num; mouth?: Num; smile?: Num; brow?: Num }
/** Head and shoulders facing us. Shoulders sit on 0,0; about 190 tall. */
export const portrait = (p: Props = {}, f: Look = {}): Node => {
  const v = (n: Num | undefined, d: number): Fn => (typeof n === 'function' ? n : () => n ?? d), m = v(f.mouth, 0), s = v(f.smile, 0.5);
  return g(p, path('M-92 0Q-92 -62 -40 -62H40Q92 -62 92 0Z', f.top ?? C.yellow), rect(-18, -84, 36, 40, f.skin ?? C.skin, { rx: 16 }), circ(54, f.skin ?? C.skin, { y: -122 }), path('M-58 -122A58 58 0 1 1 58 -122Q40 -152 6 -152T-58 -122Z', f.hair ?? C.navy),
    g({ x: f.look ?? 0, y: f.up ?? 0 }, eyes(38, 6, C.navy, { y: -114 }, f.open ?? 1), ...(f.brow === undefined ? [] : [-1, 1].map(q => line('M-10 0H10', C.navy, 5, { x: q * 20, y: -132, r: t => q * v(f.brow, 0)(t) }))),
      path(t => `M-15 -92Q0 ${(-92 + s(t) * 16 - m(t) * 5).toFixed(1)} 15 -92Q0 ${(-92 + s(t) * 16 + m(t) * 26).toFixed(1)} -15 -92Z`, C.navy, { stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' })));
};
/** Mouth movement for someone talking. */
export const talking = (from = 0, to = 1): Fn => t => (t >= from && t < to ? Math.abs(Math.sin(t * 40)) * (0.55 + 0.45 * Math.sin(t * 23)) : 0);
