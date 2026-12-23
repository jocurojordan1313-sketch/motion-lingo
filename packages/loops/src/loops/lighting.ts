import { loop } from '../engine.ts';
import { k, lerp, random, rep } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { bust, circ, dashed, g, lamp, line, oval, path, person, rect, tree } from '../parts.ts';

const SKIN = C.skin, DARK = '#8A4B52';
const figure = 'M-118 190V96Q-118 42 -62 34H-24V-3Q-60 -14 -60 -58V-72Q-74 -160 0 -160T60 -72V-58Q60 -14 24 -3V34H62Q118 42 118 96V190Z';

export default [
  loop('threepoint', 6, C.night, 0.7, () => {
    const key = k([0.08, 0], [0.14, 1, 'out'], [0.9, 1], [0.97, 0]), fill = k([0.3, 0], [0.38, 1, 'out'], [0.9, 1], [0.97, 0]), back = k([0.52, 0], [0.58, 1, 'out'], [0.9, 1], [0.97, 0]);
    const on = (f: (t: number) => number) => (t: number) => mix(C.navy3, C.yellow, f(t));
    // Seen from above: where each lamp stands.
    const plan = (x: number, y: number, r: number, f: (t: number) => number) => g({ x, y, r }, lamp(on(f), { s: 0.62 }, t => f(t) * 0.55));
    return [g({ x: 170, y: 216, s: 1.12 },
      g({ o: back }, path(figure, 'none', { stroke: C.sky, 'stroke-width': 13, 'stroke-linejoin': 'round' })),
      path(figure, '#1C1B3F'), g({ o: t => 0.16 + 0.44 * fill(t) }, bust({}, { skin: DARK, top: C.orange })),
      // Key: strong from the left. Fill: softly lifts what the key leaves dark.
      g({ o: key, clip: g({}, path('M-130 200V-170H-6Q24 -100 2 -40Q26 20 8 200Z', '#fff')) }, bust({}, { skin: SKIN, top: C.yellow }))),
      g({ x: 326, y: 92 }, rect(-62, -70, 124, 150, C.navy, { rx: 14 }), circ(14, C.cream), path('M-8 12H8L0 24Z', C.cream), plan(-38, 44, -48, key), plan(42, 40, -135, fill), plan(24, -48, 118, back)),
      ...([['1', key], ['2', fill], ['3', back]] as const).map(([, f], i) => circ(8, on(f), { x: 302 + i * 24, y: 196 }))];
  }),

  loop('rembrandt', 5, '#1B1230', 0.62, () => {
    const u = k([0.1, 0], [0.44, 1, 'sine'], [0.86, 1], [0.98, 0, 'sine']);
    const shade = '#5A2C40';
    return [g({ x: 206, y: 236, s: 1.28 },
      bust({}, { skin: SKIN, top: C.pink }),
      // Shadow closes over the far side as the lamp swings round.
      g({ clip: g({}, path(figure, '#fff')) }, path(t => { const x = lerp(64, 2, u(t)); return `M${(x - 8).toFixed(1)} -190Q${(x + 10).toFixed(1)} -110 ${(x - 1).toFixed(1)} -76Q${(x + 11).toFixed(1)} -46 ${(x + 2).toFixed(1)} -30Q${(x + 8).toFixed(1)} -8 ${(x - 6).toFixed(1)} 30L${(x + 24).toFixed(1)} 200H140V-190Z`; }, shade),
        g({ x: 24, y: -66 }, oval(6.5, 8, '#1B1230')),
        // The triangle of light on the far cheek.
        path('M8 -48Q26 -56 43 -48Q36 -28 24 -12Q12 -26 8 -48Z', SKIN, { s: 1, o: k([0.3, 0], [0.46, 1], [0.84, 1], [0.92, 0]) }))),
      g({ x: 206, y: 236, s: 1.28, o: k([0.5, 0], [0.56, 1], [0.8, 1], [0.86, 0]) }, dashed('M8 -48Q26 -56 43 -48Q36 -28 24 -12Q12 -26 8 -48Z', C.yellow, 3.6, '1 6', { s: 1.0 })),
      g({ x: t => lerp(196, 62, u(t)), y: t => lerp(34, 70, u(t)), r: t => lerp(88, 42, u(t)) }, lamp(C.cream, { s: 1.15 }, 0.6))];
  }),

  loop('goldenhour', 5, C.sky, 0.55, () => {
    const u = k([0.05, 0], [0.5, 1, 'sine'], [0.72, 1], [0.98, 0, 'sine']);
    const m = (a: string, b: string) => (t: number) => mix(a, b, u(t));
    const shadow = (x: number, w: number, len: number) => path(t => { const L = lerp(14, len, u(t)); return `M${x - w} 296H${x + w}L${(x + w + L).toFixed(1)} ${(296 + L * 0.26).toFixed(1)}H${(x - w + L).toFixed(1)}Z`; }, m('#2E9A66', '#8A4A1E'), { o: 0.8 });
    return [rect(0, 0, 400, 300, m(C.sky, '#FFB03B')), rect(0, 170, 400, 130, m('#9FDFF7', '#FFD66E')),
      circ(t => lerp(28, 52, u(t)), m(C.white, '#FFF1B8'), { x: t => lerp(120, 62, u(t)), y: t => lerp(52, 244, u(t)) }), circ(t => lerp(40, 108, u(t)), C.yellow, { x: t => lerp(120, 62, u(t)), y: t => lerp(52, 244, u(t)), o: 0.28 }),
      path('M0 300V262Q90 224 190 258T400 240V300Z', m('#3DAE7B', '#C9702B')), rect(0, 290, 400, 120, m(C.teal, '#E89A35')),
      shadow(208, 14, 210), shadow(318, 9, 200),
      g({ x: 318, y: 298, s: 1.35 }, tree({}, C.navy2), path('M-34 -62A34 34 0 0 1 0 -94', 'none', { stroke: C.yellow, 'stroke-width': 7, 'stroke-linecap': 'round', o: u })),
      g({ x: 208, y: 300 }, person({ s: 1.25 }, {}, { top: m(C.pink, '#FF7A3A'), skin: m(SKIN, '#FFB27A') }), line('M-24 -112Q-32 -140 -18 -156', '#FFF1B8', 6, { o: u }), line('M-28 -88V-30', '#FFF1B8', 6, { o: u }))];
  }),

  loop('godrays', 5, C.night, 0.4, () => {
    const r = random(8), beam = (x: number, w: number, ph: number) => path(`M${x} 58H${x + w}L${x + w + 196} 372H${x + 130}Z`, C.yellow, { o: t => 0.3 + 0.2 * Math.sin((t + ph) * Math.PI * 2) });
    const win = (x: number) => g({}, path(`M${x} 166V86Q${x + 27} 44 ${x + 54} 86V166Z`, C.cream), line(`M${x + 27} 64V166M${x} 116H${x + 54}`, C.night, 5));
    return [rect(0, 340, 400, 60, C.navy2), ...[-10, 74, 158].map(win), beam(-4, 42, 0), beam(80, 42, 0.33), beam(164, 42, 0.66),
      // Dust makes the light visible.
      ...rep(26, () => { const x = 60 + r() * 290, y = 110 + r() * 230, p = r(), s = 1.5 + r() * 2.6, dx = 14 + r() * 16; return circ(+s.toFixed(1), C.cream, { x: t => x + Math.sin((t + p) * Math.PI * 2) * dx, y: t => y + Math.cos((t + p) * Math.PI * 2) * 12, o: t => 0.35 + 0.55 * Math.max(0, Math.sin((t * 2 + p) * Math.PI * 2)) }); }),
      person({ x: 238, y: 360, s: 1.05 }, {}, { top: C.pink, legs: C.navy3, hair: C.orange })];
  }),
];
