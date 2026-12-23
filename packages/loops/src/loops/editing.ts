import { loop } from '../engine.ts';
import { k, on, rep } from '../motion.ts';
import { C } from '../palette.ts';
import { circ, g, ground, house, line, path, person, rect, text, tower, tree, window_ } from '../parts.ts';

export default [
  loop('matchcut', 3.6, C.navy, 0.1, () => {
    // Three shots, one circle: same place, same size, same spin across every cut.
    const spin = (t: number) => t * 360;
    return [
      g({ o: on(0, 1 / 3) }, rect(0, 0, 400, 400, C.pink), rect(0, 300, 400, 100, C.navy), rect(192, 40, 16, 270, C.navy),
        g({ x: 200, y: 190 }, circ(92, C.cream), circ(92, 'none', { stroke: C.navy, 'stroke-width': 12 }), ...rep(12, i => g({ r: i * 30 }, rect(-3, -78, 6, 14, C.navy))), g({ r: spin }, rect(-5, -62, 10, 66, C.navy, { rx: 5 })), g({ r: t => spin(t) / 12 }, rect(-6, -40, 12, 44, C.pink, { rx: 6 })))),
      g({ o: on(1 / 3, 2 / 3) }, rect(0, 0, 400, 400, C.sky),
        g({ x: 200, y: 190 }, g({ r: spin }, ...rep(12, i => g({ r: i * 30 }, path('M-11 -106L0 -138L11 -106Z', C.yellow)))), circ(98, C.yellow)),
        path('M-10 400V318Q100 236 210 306T410 280V400Z', C.teal)),
      g({ o: on(2 / 3, 1.1) }, rect(0, 0, 400, 400, C.yellow), ground(288, C.navy),
        g({ x: 200, y: 190, r: spin }, circ(98, C.navy), circ(78, C.cream), ...rep(6, i => g({ r: i * 60 }, rect(-3, -78, 6, 78, C.navy))), circ(16, C.pink)),
        line('M200 190L330 66M306 60H356', C.pink, 16)),
    ];
  }),

  loop('whip', 3.4, C.sky, 0.36, () => {
    const pan = k([0.3, 0], [0.42, 1, 'io'], [0.8, 1], [0.92, 2, 'io']);
    const v = (t: number) => (pan(Math.min(1, t + 0.008)) - pan(Math.max(0, t - 0.008))) * 1000;
    const a = (x: number) => g({ x }, rect(0, 0, 1000, 400, C.sky), ground(300, C.teal), house({ x: 210, y: 306, s: 1.7 }), tree({ x: 60, y: 310, s: 1.3 }, C.navy2), tree({ x: 350, y: 316 }, C.navy2), rect(400, 300, 620, 100, C.teal), ...rep(4, i => tree({ x: 470 + i * 140, y: 310, s: 1.4 }, i % 2 ? C.navy2 : C.yellow)));
    const b = (x: number) => g({ x }, rect(0, 0, 1000, 400, C.navy), circ(30, C.cream, { x: 310, y: 76 }), ...rep(9, i => tower(76 + (i % 3) * 14, 150 + ((i * 83) % 130), i % 2 ? C.navy2 : C.navy3, C.yellow, { x: 50 + i * 112, y: 330 })), rect(-20, 326, 1040, 80, C.pink));
    return [g({ blur: [t => v(t) * 0.2, 0] }, g({ x: t => -1000 * pan(t) }, a(0), b(1000), a(2000)))];
  }),

  loop('iris', 4, C.yellow, 0.3, () => {
    const r = k([0, 0], [0.16, 350, 'out'], [0.42, 350], [0.62, 62, 'io'], [0.76, 62], [0.8, 74], [0.9, 0, 'in']);
    const wave = (t: number) => 150 + Math.sin(t * Math.PI * 16) * 18;
    return [ground(300, C.teal), circ(44, C.cream, { x: 76, y: 82 }),
      person({ x: 200, y: 352, s: 1.75 }, { armR: wave, elbowR: 10 }, { top: C.pink }),
      circ(t => r(t) + 300, 'none', { x: 200, y: 122, stroke: C.navy, 'stroke-width': 600 })];
  }),

  loop('jlcut', 6, C.navy, 0.2, () => {
    // First half: B's sound starts early (J). Second half: A's sound runs on (L).
    const x0 = 44, x1 = 356, head = (t: number) => x0 + (((t * 2) % 1) * (x1 - x0)), mid = 200, off = 62;
    const J = on(0, 0.5), L = on(0.5, 1.1);
    const local = (t: number) => ((t * 2) % 1);
    const seeB = (t: number) => (local(t) >= 0.5 ? 1 : 0), hearB = (t: number) => (local(t) >= (t < 0.5 ? 0.5 - off / 312 : 0.5 + off / 312) ? 1 : 0);
    const clip = (a: number, b: number, y: number, ht: number, fill: string) => rect(a + 1.5, y, b - a - 3, ht, fill, { rx: 6 });
    const wave = (a: number, b: number, y: number, ink: string) => line(rep(Math.floor((b - a - 14) / 7), i => `M${a + 10 + i * 7} ${y - 4 - Math.abs(Math.sin(i * 1.7) * 9)}V${y + 4 + Math.abs(Math.sin(i * 1.7) * 9)}`).join(''), ink, 3);
    const audio = (cut: number) => [clip(x0, cut, 330, 38, C.orange), wave(x0, cut, 349, C.navy), clip(cut, x1, 330, 38, C.pink2), wave(cut, x1, 349, C.cream)];
    const talk = (t: number) => 1 + Math.abs(Math.sin(t * Math.PI * 30)) * 0.9;
    const shot = (bg: string, top: string, hears: (t: number) => number, x: number) => [rect(76, 28, 248, 186, bg), g({ clip: window_(76, 28, 248, 186, 14) }, person({ x, y: 312, s: 1.6 }, {}, { top }), mouth(x, 96, hears, talk))];
    return [
      g({ clip: window_(76, 28, 248, 186, 14) },
        g({ o: t => 1 - seeB(t) }, ...shot(C.yellow, C.navy2, t => 1 - hearB(t), 200)), g({ o: seeB }, ...shot(C.pink, C.cream, hearB, 200))),
      // Whose sound is playing right now.
      g({ x: 292, y: 60 }, circ(19, t => (hearB(t) ? C.pink2 : C.orange), { stroke: C.cream, 'stroke-width': 4 }), path('M-9 -4H-4L3 -10V10L-4 4H-9Z', C.cream), line('M8 -5Q11 0 8 5', C.cream, 3)),
      clip(x0, mid, 256, 62, C.yellow), clip(mid, x1, 256, 62, C.pink), text('A', 30, C.navy, { x: 122, y: 298 }), text('B', 30, C.cream, { x: 278, y: 298 }),
      g({ o: J }, ...audio(mid - off), line(`M${mid} 324H${mid - off}V374`, C.white, 6)),
      g({ o: L }, ...audio(mid + off), line(`M${mid} 324H${mid + off}V374`, C.white, 6)),
      g({ x: head }, rect(-2, 240, 4, 140, C.white), path('M-10 234H10L0 248Z', C.white)),
      g({ x: 40, y: 134 }, g({ o: J }, text('J', 58, C.yellow)), g({ o: L }, text('L', 58, C.yellow))),
    ];
  }),
];

/** An open mouth that moves only while this person's sound is the one playing. */
function mouth(x: number, y: number, hears: (t: number) => number, talk: (t: number) => number) {
  return g({ x, y: y + 12, sy: t => (hears(t) ? talk(t) : 0.5) }, circ(7, C.navy));
}
