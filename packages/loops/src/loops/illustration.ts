import { loop } from '../engine.ts';
import { k, random, rep, TAU } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { circ, g, line, oval, path, poly, rect } from '../parts.ts';

type P3 = [number, number, number];
const iso = ([x, y, z]: P3): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z];
/** An isometric box: three visible faces, no vanishing point. */
const cube = (x: number, y: number, z: number, w: number, d: number, ht: number, c: [string, string, string]) => g({},
  poly([[x, y, z + ht], [x + w, y, z + ht], [x + w, y + d, z + ht], [x, y + d, z + ht]].map(p => iso(p as P3)), c[0]),
  poly([[x, y + d, z + ht], [x + w, y + d, z + ht], [x + w, y + d, z], [x, y + d, z]].map(p => iso(p as P3)), c[1]),
  poly([[x + w, y, z + ht], [x + w, y + d, z + ht], [x + w, y + d, z], [x + w, y, z]].map(p => iso(p as P3)), c[2]));
const tones = (c: string): [string, string, string] => [mix(c, C.white, 0.25), c, mix(c, C.navy, 0.35)];

export default [
  loop('lineboil', 0.5, C.cream, 0, () => {
    // The same drawing traced four times by an unsteady hand, shown one after another.
    const wob = (pts: [number, number][], seed: number, close = true, amp = 4) => {
      const takes = rep(4, f => { const r = random(seed * 97 + f * 13), q = pts.map(([x, y]) => [x + (r() - 0.5) * amp * 2, y + (r() - 0.5) * amp * 2]);
        const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`, pt = (a: number[]) => `${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
        return close ? `M${mid(q[q.length - 1], q[0])}` + q.map((p, i) => `Q${pt(p)} ${mid(p, q[(i + 1) % q.length])}`).join('') + 'Z'
          : `M${pt(q[0])}` + q.slice(1, -1).map((p, i) => `Q${pt(p)} ${mid(p, q[i + 2])}`).join('') + `L${pt(q[q.length - 1])}`; });
      return (t: number) => takes[Math.min(3, Math.floor(t * 4))];
    };
    const ring = (cx: number, cy: number, rx: number, ry: number, n = 9): [number, number][] => rep(n, i => [cx + Math.cos((i / n) * TAU) * rx, cy + Math.sin((i / n) * TAU) * ry]);
    const ink = { stroke: C.navy, 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    return [
      path(wob([[120, 160], [104, 60], [160, 100]], 1, true, 5), C.yellow, ink), path(wob([[280, 160], [296, 60], [240, 100]], 2, true, 5), C.yellow, ink),
      path(wob(ring(200, 292, 78, 88), 3, true, 6), C.yellow, ink), path(wob(ring(200, 178, 104, 88, 11), 4, true, 6), C.yellow, ink),
      path(wob([[276, 330], [340, 344], [352, 270], [318, 232], [350, 204]], 5, false, 5), 'none', { ...ink, 'stroke-width': 16 }),
      path(wob(ring(162, 168, 11, 15, 6), 6, true, 2.5), C.navy), path(wob(ring(238, 168, 11, 15, 6), 7, true, 2.5), C.navy),
      path(wob(ring(200, 198, 11, 7, 5), 8, true, 2), C.pink),
      ...[[[200, 204], [186, 226], [166, 214]], [[200, 204], [214, 226], [234, 214]], [[92, 176], [66, 168], [38, 172]], [[92, 196], [68, 200], [42, 212]], [[308, 176], [334, 168], [362, 172]], [[308, 196], [332, 200], [358, 212]]]
        .map((p, i) => path(wob(p as [number, number][], 20 + i, false, 3), 'none', { ...ink, 'stroke-width': 6 })),
    ];
  }),

  loop('halftone', 4, C.yellow, 0.1, () => {
    const step = 25, dots = rep(17 * 19, i => { const row = Math.floor(i / 17), col = i % 17; return [col * step + (row % 2 ? step / 2 : 0) - 6, row * step * 0.88 + 2]; });
    return dots.map(([x, y]) => {
      const dx = (x - 200) / 138, dy = (y - 200) / 138, q = dx * dx + dy * dy;
      if (q > 1) return null;
      const nz = Math.sqrt(1 - q);
      return circ(t => { const a = t * TAU, l = dx * Math.cos(a) * 0.72 + dy * Math.sin(a) * 0.72 + nz * 0.6; return 2 + 13.4 * Math.min(1, Math.max(0, 0.95 - l)); }, C.navy, { x: +x.toFixed(1), y: +y.toFixed(1) });
    });
  }),

  loop('isometric', 4, C.sky, 0.5, () => {
    const land = (d: number) => (t: number) => k([d, -150], [d + 0.13, 0, 'back'], [0.86, 0], [0.96, -150, 'in'])(t), seen = (d: number) => k([d, 0], [d + 0.04, 1], [0.9, 1], [0.96, 0]);
    const drop = (d: number, ...kids: ReturnType<typeof g>[]) => g({ y: land(d), o: seen(d) }, ...kids);
    const tr = (x: number, y: number) => g({}, cube(x + 7, y + 7, 0, 8, 8, 16, tones(C.navy2)), cube(x, y, 16, 22, 22, 30, tones(C.teal)));
    return [g({ x: 200, y: 172, s: 1.12 },
      cube(0, 0, -18, 170, 170, 18, [C.cream, C.orange, C.pink2]),
      poly([[112, 0, 0], [140, 0, 0], [140, 170, 0], [112, 170, 0]].map(p => iso(p as P3)), C.navy3),
      drop(0.04, cube(18, 14, 0, 62, 52, 92, tones(C.pink)), ...rep(3, i => poly([[30, 66, 20 + i * 24], [44, 66, 20 + i * 24], [44, 66, 34 + i * 24], [30, 66, 34 + i * 24]].map(p => iso(p as P3)), C.yellow)), ...rep(3, i => poly([[55, 66, 20 + i * 24], [69, 66, 20 + i * 24], [69, 66, 34 + i * 24], [55, 66, 34 + i * 24]].map(p => iso(p as P3)), C.yellow))),
      drop(0.14, tr(146, 14)), drop(0.2, cube(20, 96, 0, 58, 54, 42, tones(C.yellow))),
      g({ x: t => { const u = (t * 2) % 1; return iso([0, u * 120, 0])[0]; }, y: t => { const u = (t * 2) % 1; return iso([0, u * 120, 0])[1]; }, o: t => { const u = (t * 2) % 1; return Math.min(1, u * 8, (1 - u) * 8); } }, cube(116, 6, 0, 20, 34, 13, tones(C.white))),
      drop(0.28, tr(146, 126)))];
  }),

  loop('rubberhose', 1.6, C.cream, 0.12, () => {
    const b = (ph: number, times = 1) => (t: number) => Math.sin((t * times + ph) * TAU);
    const bob = (t: number) => Math.abs(b(0)(t)) * -16;
    const hose = (x0: number, y0: number, x1: (t: number) => number, y1: (t: number) => number, bend: (t: number) => number) =>
      line(t => { const X = x1(t), Y = y1(t), mx = (x0 + X) / 2 + bend(t), my = (y0 + bob(t) + Y) / 2 + 12; return `M${x0} ${(y0 + bob(t)).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}`; }, C.navy, 15);
    const lx = (t: number) => 84 + b(0.1)(t) * 20, ly = (t: number) => 170 + b(0)(t) * 74, rx = (t: number) => 316 + b(0.1)(t) * 20, ry = (t: number) => 170 - b(0)(t) * 74;
    const fl = (t: number) => 350 - Math.max(0, b(0)(t)) * 42, fr = (t: number) => 350 - Math.max(0, -b(0)(t)) * 42;
    const glove = (x: (t: number) => number, y: (t: number) => number, side: number) => g({ x, y, sx: side }, ...[-26, 0, 26].map(a => g({ r: a - 40 }, oval(8, 17, C.white, { y: -18, stroke: C.navy, 'stroke-width': 5 }))), circ(17, C.white, { stroke: C.navy, 'stroke-width': 5 }), circ(13, C.white));
    const shoe = (x: number, y: (t: number) => number, side: number) => g({ x, y, sx: side }, path('M-16 8V-10Q-14 -20 0 -18Q34 -14 36 8Z', C.pink, { stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    const eye = (x: number) => g({ x, y: -8 }, oval(17, 26, C.white), path('M0 0L16 -14A14 21 0 1 1 6 -20Z', C.navy, { s: 0.92 }));
    return [rect(0, 358, 400, 42, C.yellow),
      hose(172, 238, () => 150, t => fl(t) - 6, t => -44 - b(0)(t) * 26), hose(228, 238, () => 250, t => fr(t) - 6, t => 44 - b(0)(t) * 26),
      shoe(150, fl, -1), shoe(250, fr, 1),
      hose(140, 188, lx, ly, t => b(0.25)(t) * 34), hose(260, 188, rx, ry, t => b(0.25)(t) * 34),
      g({ x: 200, y: t => 172 + bob(t), r: t => b(0.05)(t) * 7 }, line('M0 -74Q-2 -92 8 -106', C.navy, 9), path('M4 -92Q26 -128 66 -112Q46 -78 4 -92Z', C.teal, { stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' }), circ(78, C.orange, { stroke: C.navy, 'stroke-width': 6 }), ...[[-52, 30], [-40, 46], [50, 34], [38, 50]].map(([x, y]) => circ(3, C.navy, { x, y })),
        eye(-19), eye(19), oval(13, 9, C.navy, { y: 22 }), path('M-32 34Q0 78 32 34Q0 48 -32 34Z', C.pink, { stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' })),
      glove(lx, ly, 1), glove(rx, ry, -1)];
  }),
];
