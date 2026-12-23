import { loop } from '../engine.ts';
import { clamp, k, lerp, rad, rep } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { block, box, circ, g, ground, house, line, path, person, rect, tower, tree, window_ } from '../parts.ts';

export default [
  loop('dollyzoom', 5, C.sky, 0.5, () => {
    // Real camera math: the subject stands 1 unit deep per unit of distance, so it never changes size.
    // Near and wide, far things shrink away. Far and long, they loom.
    const d = k([0.05, 170], [0.45, 1500, 'sine'], [0.55, 1500], [0.95, 170, 'sine']);
    const at = (z: number) => (t: number) => d(t) / (d(t) + z), hy = 232;
    const deep = [2600, 1500, 900, 520, 260];
    return [
      ground(hy, C.yellow),
      g({ x: 200, y: hy, s: at(4200) }, path('M-900 0L-560 -380L-330 -150L-60 -520L260 -120L520 -400L900 0Z', C.navy3)),
      path(`M-118 420L200 ${hy}L518 420Z`, C.navy),
      ...deep.map((z, i) => g({ x: 200, y: t => hy + 124 * at(z)(t), s: at(z) }, ...[-1, 1].map(s => g({ x: s * 330 }, tower(190, 420 + (i % 2) * 90, i % 2 ? C.pink : C.navy2, C.yellow))))),
      person({ x: 200, y: 356, s: 1.75 }, { armL: -10, armR: 10 }, { top: C.pink, legs: C.cream }),
    ];
  }),

  loop('dutch', 4.4, C.navy, 0.45, () => {
    const tilt = k([0.14, 0], [0.32, -19, 'back'], [0.7, -19], [0.86, 0]);
    return [
      g({ clip: window_(30, 60, 340, 280, 16) }, g({ x: 200, y: 200, r: tilt, s: t => 1 + Math.abs(tilt(t)) * 0.012 },
        rect(-330, -300, 660, 600, t => mix(C.sky, C.pink, clamp(Math.abs(tilt(t)) / 19))), rect(-330, 86, 660, 300, C.navy2),
        house({ x: -118, y: 90, s: 1.35 }), tower(96, 210, C.navy3, C.yellow, { x: 130, y: 90 }), line('M58 90V-70H22', C.navy, 9), path('M8 -70H36L30 -56H14Z', C.yellow),
        person({ x: 4, y: 132, s: 1.12 }, {}, { top: C.yellow }))),
      rect(30, 60, 340, 280, 'none', { rx: 16, stroke: C.cream, 'stroke-width': 7 }),
      // A level, showing how far off true the horizon is.
      g({ x: 200, y: 372 }, line('M-60 0H60', C.navy3, 5), line('M-50 0H50', C.yellow, 7, { r: tilt }), circ(6, C.cream)),
    ];
  }),

  loop('orbit', 5, C.yellow, 0.12, () => {
    const a = (t: number) => t * 360, face = (deg: number) => (t: number) => rad(deg - a(t));
    const R = 66;
    /** Something painted on the side of a turning cylinder. */
    const on = (deg: number, draw: ReturnType<typeof g>, r = R) => g({ x: t => Math.sin(face(deg)(t)) * r, sx: t => Math.max(0.02, Math.cos(face(deg)(t))), o: t => (Math.cos(face(deg)(t)) > 0.04 ? 1 : 0) }, draw);
    const pillars = (front: boolean) => rep(8, i => { const z = (t: number) => Math.cos(face(i * 45)(t)), s = (t: number) => 0.72 - z(t) * -0.34;
      return g({ x: t => 200 + Math.sin(face(i * 45)(t)) * 230, y: t => 292 + z(t) * 34, s, o: t => ((z(t) > 0) === front ? 1 : 0) }, block(30, 84, i % 2 ? C.pink : C.sky, { rx: 6 }), block(48, 14, C.navy)); });
    return [rect(0, 272, 400, 128, C.orange), ...pillars(false),
      g({ x: 200, y: 322 }, block(150, 34, C.navy, { rx: 8 }), g({ y: -34 },
        block(132, 80, C.cream, { rx: 34 }), g({ y: -40 }, on(0, path('M0 -14L5 -4L16 -3L8 5L10 16L0 10L-10 16L-8 5L-16 -3L-5 -4Z', C.pink)), on(180, box(44, 40, C.navy2, { rx: 8 }))),
        g({ y: -124 }, circ(62, C.skin), g({ clip: window_(-70, -80, 140, 160) }, path('M-64 -8Q-66 -66 0 -66T64 -8Q30 -26 0 -26T-64 -8Z', C.navy)),
          on(-20, circ(6.5, C.navy), 58), on(20, circ(6.5, C.navy), 58), on(0, circ(9, C.skin2, { y: 14 }), 64), on(90, circ(12, C.skin2, { y: 4 }), 60), on(270, circ(12, C.skin2, { y: 4 }), 60),
          on(180, path('M-40 -30H40V34Q0 52 -40 34Z', C.navy), 52)))),
      ...pillars(true),
      // Seen from above: the camera's path.
      g({ x: 336, y: 64 }, circ(50, C.navy), circ(33, 'none', { stroke: C.navy3, 'stroke-width': 3, 'stroke-dasharray': '4 6' }), circ(9, C.cream), g({ r: a }, g({ y: 33 }, path('M-7 -6L-15 -26H15L7 -6Z', C.yellow, { o: 0.8 }), box(20, 14, C.pink, { rx: 4 }))))];
  }),

  loop('rackfocus', 4.4, C.navy, 0.1, () => {
    const f = k([0.18, 0], [0.38, 1], [0.68, 1], [0.88, 0]);
    return [
      g({ blur: t => 11 * (1 - f(t)) }, rect(-60, -60, 520, 520, C.sky), rect(-60, 300, 520, 160, C.teal), tree({ x: 344, y: 312, s: 1.4 }, C.navy2), person({ x: 262, y: 332, s: 1.25 }, { armR: t => 140 + Math.sin(t * Math.PI * 12) * 16 }, { top: C.pink })),
      g({ blur: t => 13 * f(t) }, g({ x: 112, y: 420 }, line('M0 0Q-14 -110 6 -200', C.navy, 15), path('M-6 -86Q-76 -92 -84 -140Q-20 -142 -6 -86Z', C.navy), ...rep(8, i => g({ x: 6, y: -206, r: i * 45 }, path('M0 0Q-34 -46 0 -84Q34 -46 0 0Z', C.yellow))), circ(27, C.pink2, { x: 6, y: -206 }))),
      // Focus brackets jump to whoever is sharp.
      g({ x: t => lerp(118, 262, f(t)), y: t => lerp(214, 250, f(t)), o: k([0, 1], [1, 1]) }, line('M-86 -62V-86H-62M62 -86H86V-62M86 62V86H62M-62 86H-86V62', C.white, 6)),
    ];
  }),

  loop('crabshot', 4, C.cream, 0.25, () => {
    const s = k([0.06, -1], [0.46, 1, 'sine'], [0.54, 1], [0.94, -1, 'sine']);
    return [
      g({ clip: window_(40, 24, 320, 220, 14) }, rect(40, 24, 320, 220, C.sky), rect(40, 190, 320, 60, C.teal),
        ...rep(5, i => tower(64, 100 + (i % 3) * 24, C.navy3, C.yellow, { x: t => 40 + i * 84 - s(t) * 22, y: 192 })),
        person({ x: t => 200 - s(t) * 84, y: 232, s: 1.05 }, {}, { top: C.pink }), ...[-130, 160, 440].map(x => tree({ x: t => 100 + x - s(t) * 170, y: 262, s: 1.35 }, C.navy))),
      rect(40, 24, 320, 220, 'none', { rx: 14, stroke: C.navy, 'stroke-width': 7 }),
      // Below: the camera slides sideways on its track and never turns.
      line('M44 356H356M44 372H356', C.navy, 5), ...rep(11, i => rect(56 + i * 28, 350, 7, 28, C.navy3)),
      g({ x: t => 200 + s(t) * 116, y: 330 }, path('M0 -26L-44 -70H44Z', C.yellow, { o: 0.75 }), box(52, 38, C.pink, { rx: 8 }), box(24, 14, C.navy, { y: -22, rx: 3 }), circ(7, C.navy, { x: -16, y: 24 }), circ(7, C.navy, { x: 16, y: 24 })),
      line('M96 306H70M80 296L70 306L80 316', C.pink, 6, { o: t => (s(t + 0.01) < s(t) ? 1 : 0.2) }), line('M304 306H330M320 296L330 306L320 316', C.pink, 6, { o: t => (s(t + 0.01) > s(t) ? 1 : 0.2) }),
    ];
  }),
];
