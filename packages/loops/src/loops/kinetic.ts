import { loop } from '../engine.ts';
import { k, rep, shake } from '../motion.ts';
import { C } from '../palette.ts';
import { box, g, line, path, rect, spell, star, text, window_ } from '../parts.ts';
import { letters } from '../type.ts';

export default [
  loop('typewriter', 4, C.cream, 0.4, () => {
    const lines = ['say it', 'better'], size = 66;
    const n = lines.join('').length, typed = (t: number) => Math.floor(k([0.08, 0], [0.56, n, 'lin'], [0.88, n], [0.96, 0, 'lin'])(t) + 0.001);
    const L = lines.map(s => letters(s, size));
    const where = (t: number): [number, number] => { const c = typed(t), a = lines[0].length, r = c < a || c === 0 ? 0 : c > a ? 1 : t < 0.88 ? 1 : 0, i = r ? c - a : c, l = L[r].list; return [56 + (i ? l[i - 1].x + l[i - 1].w : 0), 178 + r * 84]; };
    let c = 0;
    return [
      ...L.map((l, r) => g({ x: 56, y: 178 + r * 84 }, ...l.list.map(q => { const i = c++; return g({ x: q.x + q.w / 2, o: t => (typed(t) > i ? 1 : 0) }, letter(q.d)); }))),
      rect(0, -52, 9, 64, C.pink, { x: t => where(t)[0] + 5, y: t => where(t)[1], o: t => (t < 0.06 || (t > 0.56 && t < 0.88) ? ((t * 16) % 1 < 0.55 ? 1 : 0) : 1) }),
      box(400, 60, C.navy, { x: 200, y: 370 }), ...rep(9, i => box(30, 24, i === 4 ? C.yellow : C.navy2, { x: 40 + i * 40, y: 370, rx: 6, sy: t => (Math.floor(t * 40) % 9 === i && t > 0.08 && t < 0.56 ? 0.7 : 1) })),
    ];
  }),

  loop('textslam', 2.4, t => (t > 0.2 && t < 0.225 ? C.cream : C.pink), 0.24, () => {
    const s = k([0.1, 6], [0.2, 1, 'in'], [0.215, 1.12], [0.26, 0.97], [0.32, 1], [0.86, 1.05, 'lin'], [0.94, 0, 'in']);
    const sx = shake(0.2, 0.2, 16, 3), sy = shake(0.2, 0.2, 22, 5);
    return [g({ x: t => 200 + sx(t), y: t => 214 + sy(t) },
      g({ s: k([0.2, 0], [0.29, 1, 'out'], [0.86, 1.04, 'lin'], [0.93, 0, 'in']), r: -6 }, star(14, 226, 150, C.yellow)),
      g({ r: k([0.1, -18], [0.2, -6]), s, o: k([0.1, 0], [0.13, 1], [1, 1]) }, text('SLAM', 112, C.navy, { y: 40 }, -2))),
      ...rep(10, i => g({ x: 200, y: 200, r: i * 36 + 12, o: k([0.2, 0], [0.202, 1], [0.32, 0, 'lin']) }, g({ x: k([0.2, 120], [0.32, 290, 'out']) }, box(44, 11, C.navy, { rx: 5 }))))];
  }),

  loop('wavetext', 2.4, C.sky, 0.2, () => [
    g({ x: 200, y: 222 },
      spell('WAVE', 104, C.navy2, i => ({ y: t => Math.sin((t - i * 0.14) * Math.PI * 2) * 46 + 10, x: 5 })),
      spell('WAVE', 104, C.cream, i => ({ y: t => Math.sin((t - i * 0.14) * Math.PI * 2) * 46, r: t => Math.cos((t - i * 0.14) * Math.PI * 2) * 7 }))),
    line(t => 'M' + rep(18, i => `${i * 26 - 20} ${(338 + Math.sin((t * 1 - i / 6) * Math.PI * 2) * 14).toFixed(1)}`).join('L'), C.navy, 9),
  ]),

  loop('maskreveal', 3.4, C.navy, 0.22, () => {
    const row = (word: string, y: number, d: number, fill: string) => g({ clip: window_(20, y - 84, 360, 96) },
      g({ x: 200, y }, spell(word, 82, fill, i => ({ y: k([d + i * 0.018, 100], [d + 0.2 + i * 0.018, 0, 'out'], [0.76 + d * 0.5, 0], [0.88 + d * 0.5, -100, 'in']) }))));
    return [row('RISE', 180, 0.06, C.yellow), row('ABOVE', 290, 0.14, C.cream),
      ...[192, 302].map((y, i) => rect(50, y, 300, 5, C.pink, { rx: 2.5, o: k([0.02 + i * 0.08, 0], [0.07 + i * 0.08, 1], [0.92, 1], [0.99, 0]) }))];
  }),
];
const letter = (d: string) => path(d, C.navy);
