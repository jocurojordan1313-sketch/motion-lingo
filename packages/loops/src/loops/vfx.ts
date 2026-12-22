import { loop } from '../engine.ts';
import { clamp, k, on, random, rep, shake } from '../motion.ts';
import { C } from '../palette.ts';
import { box, circ, g, house, line, path, person, poly, rect, star, tree, window_ } from '../parts.ts';

export default [
  loop('chromakey', 5, '#22C55E', 0.42, () => {
    const cut = k([0.2, 420], [0.38, -20, 'io'], [1, -20]), bg = k([0.5, 420], [0.68, -20, 'io'], [0.92, -20], [0.921, -20]);
    const back = k([0.9, 0], [0.97, 1]);
    const wave = (t: number) => 140 + Math.sin(t * Math.PI * 14) * 16;
    const actor = g({ x: 200, y: 372, s: 1.95 }, person({}, { armR: wave }, { top: C.pink, legs: C.navy2 }));
    const scan = (at: (t: number) => number, c: string) => rect(0, -10, 7, 420, c, { x: at, o: t => (at(t) > -10 && at(t) < 410 ? 1 : 0) });
    return [rect(0, 0, 400, 400, '#22C55E'), line('M40 40L56 56M56 40L40 56M344 40L360 56M360 40L344 56M40 200L56 216M56 200L40 216M344 200L360 216M360 200L344 216', '#15803D', 5), path('M0 336H400V400H0Z', '#1CAB50'),
      // Green goes, leaving nothing behind the actor.
      g({ clip: g({}, rect(cut, 0, 480, 400, '#fff')) }, rect(0, 0, 400, 400, '#FFFFFF'), path(rep(50, i => `M${(i % 5) * 80 + (Math.floor(i / 5) % 2) * 40} ${Math.floor(i / 5) * 40}h40v40h-40z`).join(''), '#D5D8E4')),
      // Then any world can go in.
      g({ clip: g({}, rect(bg, 0, 480, 400, '#fff')) }, rect(0, 0, 400, 400, C.teal), circ(64, C.yellow, { x: 306, y: 100 }), g({ x: 306, y: 100, r: -18 }, path('M-104 0A104 22 0 0 0 104 0L92 0A92 14 0 0 1 -92 0Z', C.cream)), ...rep(12, i => circ(3 + (i % 3), C.cream, { x: (i * 97) % 390, y: (i * 53) % 240, o: t => 0.4 + 0.6 * Math.abs(Math.sin((t * 3 + i * 0.2) * Math.PI)) })), path('M0 400V330Q100 296 210 326T400 312V400Z', C.orange), circ(18, C.pink2, { x: 70, y: 362 }), circ(11, C.pink2, { x: 340, y: 356 })),
      rect(0, 0, 400, 400, '#22C55E', { o: back }), scan(cut, C.white), scan(bg, C.yellow), actor];
  }),

  loop('disintegrate', 4, C.navy, 0.45, () => {
    const r = random(21), S = 19, art = ['..##..##..', '.########.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....'];
    return [circ(150, C.navy2, { x: 200, y: 200 }), ...art.flatMap((row, j) => [...row].map((ch, i) => {
      if (ch === '.') return null;
      const x = 200 + (i - 4.5) * S, y = 200 + (j - 4) * S, a = 0.2 + (9 - i) * 0.03 + r() * 0.07, dx = 90 + r() * 150, dy = -30 - r() * 110, turn = (r() - 0.5) * 300, c = r() < 0.18 ? C.yellow : r() < 0.35 ? C.pink2 : C.pink;
      const go = k([a, 0], [a + 0.32, 1, 'quadIn'], [0.86, 1], [0.8601, 0, 'hold']);
      return g({ x: t => x + go(t) * dx, y: t => y + go(t) * dy, r: t => go(t) * turn, s: t => (t > 0.86 ? k([0.86, 0], [0.97, 1, 'back'])(t) : 1 - go(t) * 0.9), o: t => (t > 0.86 ? 1 : 1 - go(t) ** 3) }, box(S + 0.8, S + 0.8, c));
    }))];
  }),

  loop('shatter', 3.4, C.pink, 0.44, () => {
    const r = random(5), cx = 214, cy = 186, n = 11, cuts = rep(n, i => (i / n) * Math.PI * 2 + (r() - 0.5) * 0.34), rings = [0, 46, 104, 330], jit = rep(n, () => rep(3, () => 0.8 + r() * 0.4));
    const pt = (a: number, q: number): [number, number] => { const R = rings[q] * (q === 3 ? 1 : q === 0 ? 0 : jit[a % n][q]); return [cx + Math.cos(cuts[a % n]) * R, cy + Math.sin(cuts[a % n]) * R]; };
    const X = (v: number) => clamp(v, 60, 340), Y = (v: number) => clamp(v, 50, 350), hit = 0.3, q = shake(hit, 0.12, 10, 9);
    const shards = rep(n, a => rep(3, i => { const pts = (i ? [pt(a, i), pt(a, i + 1), pt(a + 1, i + 1), pt(a + 1, i)] : [pt(a, 0), pt(a, 1), pt(a + 1, 1)]).map(([x, y]) => [X(x), Y(y)] as [number, number]);
      const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length, ang = Math.atan2(my - cy, mx - cx), far = 150 + r() * 130, spin = (r() - 0.5) * 420, go = hit + 0.09 + i * 0.012;
      const u = k([go, 0], [go + 0.34, 1, 'quadOut']), fall = (t: number) => clamp((t - go) / 0.34) ** 2 * 260;
      return g({ x: t => mx + Math.cos(ang) * far * u(t), y: t => my + Math.sin(ang) * far * 0.7 * u(t) + fall(t), r: t => spin * u(t), s: t => 1 - u(t) * 0.35, o: t => (t < go + 0.34 ? 1 : 0) }, poly(pts.map(([x, y]) => [x - mx, y - my]), (a + i) % 3 === 0 ? '#BDE9FB' : (a + i) % 3 === 1 ? C.sky : '#86D7F6', { stroke: C.white, 'stroke-width': 2.5, 'stroke-linejoin': 'round' })); }));
    return [g({ x: q }, box(300, 320, C.navy, { x: 200, y: 200, rx: 16 }), g({ o: k([0.82, 0], [0.92, 1], [1, 1]) }, rect(60, 50, 280, 300, C.sky), path('M90 50L60 90V130L140 50ZM170 50L60 170V190L200 50Z', C.white, { o: 0.5 })),
      g({ o: on(0, hit) }, rect(60, 50, 280, 300, C.sky), path('M90 50L60 90V130L140 50ZM170 50L60 170V190L200 50Z', C.white, { o: 0.5 })), g({ o: t => (t >= hit && t < 0.82 ? 1 : 0) }, ...shards)),
      circ(20, C.yellow, { x: k([0.16, -40], [hit, cx, 'in'], [0.5, 150, 'out']), y: k([0.16, 330], [hit, cy, 'in'], [0.52, 440, 'in']), o: on(0.16, 0.52) }),
      g({ x: cx, y: cy, o: on(hit, hit + 0.05) }, star(9, 60, 26, C.white))];
  }),

  loop('cameratrack', 5, C.navy, 0.75, () => {
    // The footage sways by hand. Points lock to it, then a new object locks to the points.
    const mx = (t: number) => Math.sin(t * Math.PI * 2) * 30 + Math.sin(t * Math.PI * 6) * 7, my = (t: number) => Math.cos(t * Math.PI * 4) * 11, rot = (t: number) => Math.sin(t * Math.PI * 4) * 2.4;
    const pts: [number, number][] = [[-142, 34], [-84, 34], [-114, -44], [118, 52], [86, 6], [-30, 84], [48, 92], [-96, 100], [140, 98], [10, 46]];
    const cube = g({ y: k([0.5, -130], [0.58, 0, 'in'], [0.61, -14, 'out'], [0.64, 0, 'in'], [1, 0]), o: k([0.5, 0], [0.52, 1], [0.94, 1], [0.99, 0]) }, path('M0 -78L48 -56L0 -34L-48 -56Z', '#FFE07A'), path('M-48 -56L0 -34V22L-48 0Z', C.yellow), path('M48 -56L0 -34V22L48 0Z', C.orange));
    return [g({ clip: window_(24, 50, 352, 300, 14) }, g({ x: t => 200 + mx(t), y: t => 200 + my(t), r: rot },
      rect(-260, -220, 520, 260, C.sky), rect(-260, 30, 520, 240, C.teal), path('M-50 270L-16 32H22L120 270Z', C.cream2), house({ x: -114, y: 38, s: 1.05 }), tree({ x: 110, y: 52, s: 1.2 }, C.navy2),
      path('M-42 78H62L78 98H-34Z', C.navy, { x: 4, y: 0, o: k([0.56, 0], [0.6, 0.35], [0.94, 0.35], [0.99, 0]) }),
      g({ x: 14, y: 72 }, cube),
      g({ o: k([0.94, 1], [0.99, 0]) }, ...pts.map(([x, y], i) => g({ x, y, s: k([0.08 + i * 0.022, 0], [0.13 + i * 0.022, 1, 'back'], [1, 1]) }, line('M-9 0H9M0 -9V9', i % 3 ? C.white : C.pink, 4), circ(13, 'none', { stroke: i % 3 ? C.white : C.pink, 'stroke-width': 2.5 })))))),
      rect(24, 50, 352, 300, 'none', { rx: 14, stroke: C.cream, 'stroke-width': 6 }), circ(8, C.pink, { x: 48, y: 74, o: t => ((t * 5) % 1 < 0.6 ? 1 : 0) })];
  }),
];
