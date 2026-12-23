import { loop } from '../engine.ts';
import { k, lerp, rep, spring } from '../motion.ts';
import { C } from '../palette.ts';
import { block, box, buddy, circ, dashed, g, ground, line, oval, path, person, rect } from '../parts.ts';

export default [
  loop('squash', 1.3, C.cream, 0.5, () => {
    const u = (t: number) => (t < 0.42 ? t / 0.42 : t > 0.58 ? (1 - t) / 0.42 : 1);
    const y = (t: number) => 104 + 216 * u(t) ** 2;
    const sy = k([0, 1], [0.3, 1.2], [0.42, 1.34, 'lin'], [0.5, 0.5, 'out'], [0.58, 1.34, 'in'], [0.72, 1.14, 'lin'], [1, 1]);
    return [ground(320, C.navy), oval(t => 26 + 52 * u(t) ** 2, 7, C.navy2, { x: 200, y: 334 }),
      g({ x: 200, y, sx: t => 1 / sy(t), sy }, circ(50, C.pink, { y: -50 }), path('M-32 -70A40 40 0 0 1 -8 -90', 'none', { stroke: C.cream, 'stroke-width': 8, 'stroke-linecap': 'round' }))];
  }),

  loop('anticipation', 2.6, C.yellow, 0.33, () => {
    const x = k([0.12, 200], [0.36, 146, 'out'], [0.42, 146], [0.54, 520, 'in'], [0.5401, -120, 'hold'], [0.78, 214, 'out'], [0.88, 200]);
    const lean = k([0.12, 0], [0.36, -24, 'out'], [0.42, -24], [0.46, 26, 'out'], [0.7, 26], [0.82, -8], [0.92, 0]);
    const sy = k([0.12, 1], [0.36, 0.72, 'out'], [0.42, 0.72], [0.47, 1.08], [0.8, 1.05], [0.9, 1]);
    const go = k([0.42, 0], [0.45, 1], [0.54, 1], [0.62, 0]);
    return [ground(292, C.orange),
      ...rep(3, i => line(`M${70 - i * 14} ${206 + i * 28}H${150 - i * 22}`, C.cream, 9, { o: go })),
      g({ x: 118, y: 286, o: go }, circ(16, C.cream, { x: k([0.42, 0], [0.62, -46, 'out']), s: k([0.42, 0.4], [0.62, 1.2]) }), circ(11, C.cream, { x: k([0.42, 0], [0.62, -18, 'out']), y: k([0.42, 0], [0.62, -24, 'out']) })),
      g({ x, y: 292, kx: t => -lean(t), sy, sx: t => 1 + (1 - sy(t)) * 0.7 }, buddy(C.pink, { s: 1.35 }))];
  }),

  loop('followthrough', 3, C.sky, 0.3, () => {
    const x = k([0.05, 105], [0.25, 295], [0.55, 295], [0.75, 105]);
    const speed = (t: number) => { const w = (v: number) => (v + 1) % 1; return (x(w(t + 0.004)) - x(w(t - 0.004))) / 0.008 / 30; };
    // Each joint of the ponytail chases the one before it.
    const a: ((t: number) => number)[] = [];
    rep(4, i => a.push(spring(i ? a[i - 1] : speed, 3, 190 - i * 28, 8)));
    const tail = (t: number) => {
      let px = 0, py = 0, d = 'M0 0';
      for (const f of a) { const an = (f(t) * Math.PI) / 180; px -= Math.sin(an) * 34; py += Math.cos(an) * 34; d += `L${px.toFixed(1)} ${py.toFixed(1)}`; }
      return d;
    };
    const ant = spring(speed, 3, 260, 5);
    return [ground(318, C.navy),
      g({ x, y: 318 }, line(tail, C.navy2, 22, { x: -50, y: -108 }), circ(12, C.yellow, { x: -50, y: -106 }),
        g({ y: -128, r: t => -ant(t) * 0.8 }, line('M0 0V-44', C.navy2, 6), circ(13, C.yellow, { y: -52 })),
        g({ s: 1.45, kx: t => speed(t) * -0.12 }, buddy(C.pink)))];
  }),

  loop('arcs', 2.6, C.cream, 0.3, () => {
    const there = k([0.06, 0], [0.44, 1, 'sine'], [0.56, 1], [0.94, 0, 'sine']);
    const at = (u: number): [number, number] => [lerp(84, 316, u), 264 - Math.sin(Math.PI * u) * 170];
    return [ground(300, C.yellow),
      dashed('M84 264H316', C.cream2, 5, '1 14'),
      ...rep(11, i => { const [x, y] = at(i / 10); return circ(9, C.navy3, { x, y, s: t => 1.25 - Math.min(0.8, Math.abs(there(t) - i / 10) * 2.4), o: 0.55 }); }),
      ...[84, 316].map(x => block(54, 24, C.navy, { x, y: 312, rx: 8 })),
      g({ x: t => at(there(t))[0], y: t => at(there(t))[1], r: t => there(t) * 360 }, circ(27, C.pink), path('M-27 0Q0 -14 27 0M0 -27Q14 0 0 27', 'none', { stroke: C.navy, 'stroke-width': 4 }))];
  }),

  loop('secondaryaction', 2.4, C.navy, 0.2, () => {
    // Main action: walking. Secondary: the whistle, the hat tip, the bag swing that say how they feel.
    const step = (ph: number) => (t: number) => Math.sin(Math.PI * 2 * (t * 2 + ph));
    const note = (d: number) => g({ x: t => 262 + ((t + d) % 1) * 66 + Math.sin((t + d) * 12) * 6, y: t => 142 - ((t + d) % 1) * 74, o: t => { const u = (t + d) % 1; return u < 0.12 ? u / 0.12 : 1 - u; } }, circ(9, C.yellow), line('M7 0V-28L20 -23', C.yellow, 5));
    return [ground(320, C.navy2), ...rep(4, i => rect(0, 344, 70, 9, C.navy3, { rx: 4.5, x: t => i * 133 - t * 266 })),
      g({ x: 192, y: t => 318 - Math.abs(step(0)(t)) * 7, s: 1.45 },
        person({}, { legL: t => step(0)(t) * 26, legR: t => step(0.5)(t) * 26, kneeL: t => -28 * Math.max(0, step(0.25)(t)), kneeR: t => -28 * Math.max(0, step(0.75)(t)), armL: t => step(0.5)(t) * 24, armR: 26, elbowR: 118, turn: 6 }, { top: C.pink, legs: C.cream }),
        g({ x: 36, y: -104, r: t => step(0.1)(t) * 24 }, line('M0 0V12', C.yellow, 4), box(28, 24, C.yellow, { y: 24, rx: 6 })),
        g({ y: -150, x: 2, r: k([0, 0], [0.35, 0], [0.45, -16, 'out'], [0.6, -16], [0.72, 0]) }, block(36, 22, C.yellow, { rx: 7, y: -4 }), box(58, 7, C.yellow, { rx: 3.5, y: -4 }))),
      note(0), note(0.5)];
  }),
];
