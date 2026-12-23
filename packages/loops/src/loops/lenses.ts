import { loop } from '../engine.ts';
import { k, lerp, rad, rep } from '../motion.ts';
import { C } from '../palette.ts';
import { camera, circ, g, house, line, oval, path, person, rect, text, tower, tree, window_ } from '../parts.ts';

export default [
  loop('fisheye', 4, C.navy, 0.45, () => {
    const amt = k([0.1, 0], [0.36, 1, 'back'], [0.66, 1], [0.86, 0]);
    // Barrel distortion: points swell near the middle and squeeze together at the rim.
    const bend = (x: number, y: number, a: number): string => { const dx = x - 200, dy = y - 200, r = Math.hypot(dx, dy), q = 176 * Math.tanh(r / 150), f = r ? lerp(1, q / r, a) : 1; return `${(200 + dx * f).toFixed(1)} ${(200 + dy * f).toFixed(1)}`; };
    const shape = (pts: [number, number][], fill: string, n = 6) => path(t => { const a = amt(t); const out: string[] = []; pts.forEach(([x, y], i) => { const [X, Y] = pts[(i + 1) % pts.length]; for (let j = 0; j < n; j++) out.push(bend(lerp(x, X, j / n), lerp(y, Y, j / n), a)); }); return `M${out.join('L')}Z`; }, fill);
    const r = (x: number, y: number, w: number, ht: number, fill: string, n?: number) => shape([[x, y], [x + w, y], [x + w, y + ht], [x, y + ht]], fill, n);
    const lineTo = (x0: number, y0: number, x1: number, y1: number) => line(t => 'M' + rep(13, i => bend(lerp(x0, x1, i / 12), lerp(y0, y1, i / 12), amt(t))).join('L'), C.navy2, 4);
    return [r(-60, -60, 520, 340, C.sky, 12), r(-60, 280, 520, 180, C.yellow, 12),
      ...rep(5, i => lineTo(-60, 300 + i * 32, 460, 300 + i * 32)), ...rep(9, i => lineTo(200 + (i - 4) * 36, 280, 200 + (i - 4) * 110, 460)),
      r(-30, 40, 100, 240, C.pink), r(330, 40, 100, 240, C.pink), r(86, 110, 66, 170, C.navy3), r(248, 110, 66, 170, C.navy3),
      ...[0, 1, 2].flatMap(i => [r(10, 66 + i * 66, 36, 38, C.cream, 2), r(354, 66 + i * 66, 36, 38, C.cream, 2)]),
      person({ x: 200, y: 320, s: t => 1.1 + amt(t) * 0.55 }, {}, { top: C.orange }),
      circ(t => 480 - 164 * amt(t) + 0, 'none', { x: 200, y: 200, stroke: C.navy, 'stroke-width': 280 })];
  }),

  loop('anamorphic', 4.4, C.navy, 0.5, () => {
    const pass = (t: number) => Math.sin(t * Math.PI * 2);
    const flare = (x: number, y: number, a: number) => g({ x: t => x + pass(t) * 34, y },
      oval(t => 250 * a * (0.75 + 0.25 * Math.cos(t * Math.PI * 4)), 3.4, C.sky), oval(t => 170 * a * (0.8 + 0.2 * Math.cos(t * Math.PI * 4)), 8, C.sky, { o: 0.35 }), circ(42 * a, C.sky, { o: 0.25 }), circ(17 * a, C.white));
    return [
      ...rep(7, i => tower(58, 100 + ((i * 61) % 80), C.navy2, C.yellow, { x: 20 + i * 62, y: 240, o: 0.8 })), rect(-10, 238, 420, 90, C.night),
      g({ x: t => 200 + pass(t) * 34, y: 268 }, path('M-92 0V-34Q-88 -52 -64 -54L-44 -88Q-40 -94 -30 -94H30Q40 -94 44 -88L64 -54Q88 -52 92 -34V0Z', C.pink), path('M-52 -56L-36 -82H36L52 -56Z', C.navy2), rect(-84, -4, 28, 18, C.night, { rx: 5 }), rect(56, -4, 28, 18, C.night, { rx: 5 }), rect(-34, -26, 68, 12, C.pink2, { rx: 6 })),
      flare(134, 244, 1), flare(266, 244, 1), ...[[0.4, C.pink], [0.75, C.yellow], [1.3, C.sky]].map(([m, c]) => oval(9, 14, c as string, { x: t => 200 - pass(t) * 90 * (m as number), y: 244 - 60 * (m as number), o: 0.45 })),
      // The squeeze opens out to a 2.39:1 frame.
      rect(0, 0, 400, k([0.02, 40], [0.2, 116, 'out'], [0.84, 116], [0.98, 40]), C.night), g({ y: 400, sy: -1 }, rect(0, 0, 400, k([0.02, 40], [0.2, 116, 'out'], [0.84, 116], [0.98, 40]), C.night)),
    ];
  }),

  loop('focallength', 6, C.cream, 0.5, () => {
    const mm = k([0.24, 24], [0.32, 50], [0.56, 50], [0.64, 135], [0.9, 135], [0.98, 24]), zoom = (t: number) => mm(t) / 24;
    const half = (t: number) => (Math.atan(18 / mm(t)) * 180) / Math.PI, show = (a: number, b: number) => (t: number) => (t >= a && t < b ? 1 : 0);
    return [
      g({ clip: window_(36, 24, 328, 214, 14) }, g({ x: 200, y: t => lerp(150, 128, (zoom(t) - 1) / 4.6), s: zoom },
        rect(-200, -160, 400, 200, C.sky), rect(-200, 26, 400, 120, C.teal), circ(17, C.yellow, { x: 92, y: -84 }), house({ x: -100, y: 34, s: 0.62 }), tower(40, 92, C.navy3, C.yellow, { x: 118, y: 32 }), tree({ x: 60, y: 38, s: 0.62 }, C.navy2), person({ x: 0, y: 48, s: 0.42 }, {}, { top: C.pink }))),
      rect(36, 24, 328, 214, 'none', { rx: 14, stroke: C.navy, 'stroke-width': 7 }),
      g({ x: 82, y: 318 }, path(t => { const L = 270, y = Math.min(62, Math.tan(rad(half(t))) * L), x = y / Math.tan(rad(half(t))); return `M0 0L${x.toFixed(1)} ${(-y).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}Z`; }, C.yellow),
        camera(C.navy, { s: 0.85 }, C.pink), path(t => { const L = 6 + (zoom(t) - 1) * 8; return `M-14 -11H${L.toFixed(1)}V11H-14Z`; }, C.pink), person({ x: 246, y: 34, s: 0.44 }, {}, { top: C.pink })),
      ...([['24mm', 0, 0.28], ['50mm', 0.28, 0.6], ['135mm', 0.6, 0.94], ['24mm', 0.94, 1.1]] as const).map(([s, a, b]) => g({ o: show(a, b) }, text(s, 34, C.navy, { x: 108, y: 388 }))),
    ];
  }),

  loop('shutterangle', 3, C.navy, 0.2, () => {
    // One turn of the shutter per frame. The open wedge decides how much movement each frame smears.
    const frames = 6, half = (cx: number, open: number, c: string, name: string) => {
      const u = (t: number) => (t * frames) % 1, f = (t: number) => Math.floor(Math.min(t, 0.99999) * frames), start = (t: number) => cx - 62 + (f(t) / (frames - 1)) * 96, smear = (open / 360) * 58;
      const a = rad(open), wedge = `M0 0L0 -62A62 62 0 ${open > 180 ? 1 : 0} 1 ${(Math.sin(a) * 62).toFixed(1)} ${(-Math.cos(a) * 62).toFixed(1)}Z`;
      return g({}, g({ x: cx, y: 112 }, circ(70, C.navy2), circ(62, C.navy3), g({ r: t => u(t) * 360 }, path(wedge, c)), circ(9, C.navy), path('M-9 -86H9L0 -72Z', C.cream)),
        text(name, 36, c, { x: cx + 5, y: 230 }), circ(5, 'none', { stroke: c, 'stroke-width': 4, x: cx + 5 + name.length * 13, y: 208 }),
        rect(cx - 88, 260, 176, 92, C.navy2, { rx: 12 }),
        path(t => { const x = start(t), r = 21; return `M${x.toFixed(1)} ${306 - r}h${smear.toFixed(1)}a${r} ${r} 0 0 1 0 ${2 * r}h${-smear.toFixed(1)}a${r} ${r} 0 0 1 0 ${-2 * r}Z`; }, c, { o: open > 90 ? 0.55 : 0.95 }),
        circ(open > 90 ? 13 : 20, c, { x: t => start(t) + smear / 2, y: 306 }));
    };
    return [half(104, 180, C.yellow, '180'), half(296, 45, C.pink, '45'), rect(198.5, 30, 3, 330, C.navy2)];
  }),
];
