import { loop } from '../engine.ts';
import { clamp, k, lerp, rep, spring } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { box, circ, g, ground, line, path, rect, tree, window_ } from '../parts.ts';

/** A row of repeated things sliding left by whole periods, so it loops. */
const strip = (period: number, times: number, draw: (i: number) => ReturnType<typeof g>) =>
  g({ x: t => -period * times * t }, ...rep(Math.ceil(400 / period) + times + 1, i => g({ x: i * period }, draw(i))));

export default [
  loop('parallax', 6, C.sky, 0.3, () => [
    circ(38, C.yellow, { x: 300, y: 82 }),
    strip(400, 1, () => path('M0 300V214Q70 130 150 196T290 170Q350 140 400 214H401V300Z', C.navy3)),
    strip(200, 4, () => path('M0 320V256Q50 196 100 250T200 256H201V320Z', C.navy2)),
    ground(306, C.teal),
    strip(200, 9, () => tree({ x: 60, y: 318, s: 1.1 }, C.navy)),
    rect(-10, 316, 420, 100, C.cream2),
    g({ x: 190, y: t => 338 + Math.sin(t * Math.PI * 24) * 1.5 },
      path('M-74 0V-30Q-70 -40 -52 -40L-32 -72Q-28 -78 -18 -78H26Q36 -78 42 -70L58 -42Q78 -38 78 -20V0Z', C.pink),
      path('M-24 -66H0V-42H-40ZM10 -66H26L42 -42H10Z', C.cream),
      ...[-42, 44].map(x => g({ x, r: t => t * 360 * 8 }, circ(18, C.navy), circ(8, C.cream), box(4, 30, C.cream)))),
    strip(400, 7, () => g({ x: 200, y: 412 }, circ(30, C.navy, { x: -24 }), circ(38, C.navy, { x: 14 }), circ(26, C.navy, { x: 52 }))),
  ]),

  loop('stagger', 3.2, C.yellow, 0.3, () => [
    box(268, 324, C.cream, { x: 200, y: 200, rx: 26 }),
    ...rep(5, i => {
      const a = 0.05 + i * 0.075;
      return g({ y: k([a, 40], [a + 0.13, 0, 'back'], [0.86, 0], [0.94, -14, 'in']), o: k([a, 0], [a + 0.07, 1, 'lin'], [0.86, 1], [0.94, 0, 'lin']) },
        g({ x: 90, y: 72 + i * 54 }, circ(18, [C.pink, C.navy, C.sky, C.orange, C.teal][i], { x: 20, y: 20 }),
          rect(52, 8, 150 - (i % 2) * 34, 10, C.navy, { rx: 5 }), rect(52, 25, 96 + (i % 3) * 18, 8, C.cream2, { rx: 4 })));
    }),
  ]),

  loop('toggleswitch', 3, t => mix(C.cream, C.navy, k([0.2, 0], [0.32, 1], [0.7, 1], [0.82, 0])(t)), 0.5, () => {
    const pos = k([0.18, 0], [0.32, 1], [0.68, 1], [0.82, 0]);
    const speed = (t: number) => Math.abs(pos(t + 0.01) - pos(t - 0.01)) * 4;
    const press = k([0.12, 1], [0.17, 0.94], [0.26, 1], [0.62, 1], [0.67, 0.94], [0.76, 1]);
    return [g({ x: 200, y: 200, s: press },
      box(250, 130, t => mix(C.cream2, C.yellow, pos(t)), { rx: 65 }),
      g({ x: t => lerp(-60, 60, pos(t)), sx: t => 1 + speed(t) * 0.42, sy: t => 1 - speed(t) * 0.14 }, circ(52, C.white),
        g({ o: t => 1 - pos(t), r: t => pos(t) * 90 }, circ(17, C.orange), ...rep(8, i => g({ r: i * 45 }, rect(-3, -32, 6, 9, C.orange, { rx: 3 })))),
        g({ o: pos, r: t => -60 + pos(t) * 60 }, path('M8 -26A27 27 0 1 0 26 10A22 22 0 0 1 8 -26Z', C.navy))))];
  }),

  loop('pulltorefresh', 4, C.sky, 0.3, () => {
    const pull = k([0.08, 0], [0.32, 104, 'out'], [0.38, 104], [0.46, 62, 'back'], [0.72, 62], [0.82, 0, 'io']);
    const spinOn = (t: number) => t > 0.38 && t < 0.78;
    const row = (i: number) => g({ y: i * 62 }, circ(17, C.navy3, { x: 32, y: 30 }), rect(60, 18, 110, 9, C.navy, { rx: 4.5 }), rect(60, 34, 74, 8, C.cream2, { rx: 4 }));
    const drop = k([0.72, 0], [0.82, 62]);
    return [
      box(236, 372, C.navy, { x: 200, y: 200, rx: 34 }),
      g({ clip: window_(92, 24, 216, 352, 24) },
        rect(92, 24, 216, 352, C.yellow),
        g({ x: 200, y: t => 24 + pull(t) / 2, s: t => clamp(pull(t) / 60) },
          line(t => { const a = spinOn(t) ? 270 : clamp(pull(t) / 104) * 300 + 1, e = (a * Math.PI) / 180; return `M0 -16A16 16 0 ${a > 180 ? 1 : 0} 1 ${(Math.sin(e) * 16).toFixed(1)} ${(-Math.cos(e) * 16).toFixed(1)}`; }, C.navy, 6, { r: t => k([0.38, 0], [0.8, 1080, 'lin'])(t) })),
        g({ x: 92, y: t => 24 + pull(t) },
          rect(0, 0, 216, 480, C.cream, { rx: 18 }),
          g({ y: t => drop(t) - 62, clip: window_(0, 62, 216, 460) }, ...rep(7, row),
            g({ o: k([0.72, 0], [0.8, 1], [0.92, 1], [0.99, 0]) }, circ(17, C.pink, { x: 32, y: 30 })))),
      ),
      g({ x: 236, y: t => 92 + pull(t) * 1.25, o: k([0.02, 0], [0.07, 1], [0.38, 1], [0.44, 0], [1, 0]), s: k([0.03, 1.4], [0.08, 1], [0.38, 1], [0.44, 1.4]) },
        circ(24, C.pink, { o: 0.9 }), circ(24, 'none', { stroke: C.white, 'stroke-width': 4 })),
    ];
  }),

  loop('magnetic', 4, C.navy, 0.42, () => {
    // The pointer sweeps past; inside its reach the button leans toward it, then springs home.
    const px = k([0, 40], [0.3, 262], [0.5, 286], [0.72, 390], [1, 40]);
    const py = k([0, 340], [0.3, 236], [0.5, 150], [0.72, 60], [1, 340]);
    const near = (t: number) => { const d = Math.hypot(px(t) - 200, py(t) - 200); return clamp((165 - d) / 60); };
    const bx = spring(t => (px(t) - 200) * 0.5 * near(t), 4, 170, 11), by = spring(t => (py(t) - 200) * 0.5 * near(t), 4, 170, 11);
    return [
      circ(150, 'none', { x: 200, y: 200, stroke: C.navy3, 'stroke-width': 3, 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' }),
      box(180, 76, 'none', { x: 200, y: 200, rx: 38, stroke: C.navy2, 'stroke-width': 4 }),
      g({ x: t => 200 + bx(t), y: t => 200 + by(t) }, box(180, 76, C.yellow, { rx: 38 }),
        g({ x: t => bx(t) * 0.35, y: t => by(t) * 0.35 }, box(76, 12, C.navy, { rx: 6, x: -12 }), line('M36 -11L48 0L36 11', C.navy, 7))),
      path('M0 0L0 44L11 34L19 53L29 49L21 30L36 29Z', C.white, { x: px, y: py, stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }),
    ];
  }),
];
