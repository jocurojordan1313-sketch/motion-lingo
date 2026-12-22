import { loop } from '../engine.ts';
import { clamp, k, lerp, rep } from '../motion.ts';
import { C } from '../palette.ts';
import { bust, circ, dashed, g, line, path, person, rect, tree, window_ } from '../parts.ts';

const frame = (stroke = C.navy) => rect(30, 50, 340, 300, 'none', { rx: 14, stroke, 'stroke-width': 7 });
const inside = (...kids: Parameters<typeof g>[1][]) => g({ clip: window_(30, 50, 340, 300, 14) }, ...kids);

export default [
  loop('thirds', 4.4, C.cream, 0.6, () => {
    const u = k([0.24, 0], [0.44, 1], [0.88, 1], [0.99, 0]), gx = [143.3, 256.7], gy = [150, 250];
    return [inside(rect(30, 50, 340, 300, C.sky), circ(26, C.cream, { x: t => lerp(300, 128, u(t)), y: 112 }), path('M30 350V262Q120 226 220 258T370 246V350Z', C.teal),
      person({ x: t => lerp(200, 256.7, u(t)), y: 330, s: 1.3 }, {}, { top: C.pink }),
      ...gx.map((x, i) => line(`M${x} 50V350`, C.white, 4, { o: k([0.08 + i * 0.03, 0], [0.16 + i * 0.03, 1], [0.92, 1], [0.98, 0]) })), ...gy.map((y, i) => line(`M30 ${y}H370`, C.white, 4, { o: k([0.11 + i * 0.03, 0], [0.19 + i * 0.03, 1], [0.92, 1], [0.98, 0]) })),
      ...gx.flatMap((x, i) => gy.map((y, j) => circ(9, 'none', { stroke: i === 1 ? C.yellow : C.white, 'stroke-width': 5, x, y, s: i === 1 ? k([0.42, 0.6], [0.5, 1.9, 'back'], [0.88, 1.5], [0.96, 0]) : k([0.15, 0], [0.22, 0.8], [0.9, 0.8], [0.96, 0]) })))), frame()];
  }),

  loop('leading', 3.2, C.yellow, 0.5, () => {
    // Everything drawn runs to one point, and that is where the subject stands.
    const vx = 200, vy = 172, to = (x: number, y: number, a: number, b: number) => `M${lerp(vx, x, a).toFixed(1)} ${lerp(vy, y, a).toFixed(1)}L${lerp(vx, x, b).toFixed(1)} ${lerp(vy, y, b).toFixed(1)}`;
    const z = (u: number) => u * u, rays: [number, number][] = [[-40, 400], [440, 400], [-60, 268], [460, 268], [-60, 20], [460, 20]];
    return [circ(74, C.cream, { x: 200, y: 150 }), rect(0, 172, 400, 230, C.teal), path('M200 172L-40 400H440Z', C.navy),
      ...rep(5, i => path(t => { const a = z((i + t) / 5), b = z((i + t + 0.42) / 5); return `M${200 - 11 * a} ${172 + 260 * a}L${200 - 11 * b} ${172 + 260 * b}H${200 + 11 * b}L${200 + 11 * a} ${172 + 260 * a}Z`; }, C.cream)),
      ...rep(5, i => [-1, 1].map(s => g({ x: t => 200 + s * 330 * z((i + t) / 5), y: t => 172 + 104 * z((i + t) / 5), s: t => 0.06 + 2.3 * z((i + t) / 5) }, line('M0 0V-92', C.navy2, 8), line(`M0 -88H${-s * 24}`, C.navy2, 6)))),
      ...rays.map(([x, y]) => line(t => { const u = (t * 2) % 1; return to(x, y, clamp(1 - u * 1.25, 0.1, 1), clamp(1.32 - u * 1.25, 0.1, 1)); }, C.pink, 7)),
      person({ x: 200, y: 206, s: 0.52 }, {}, { top: C.pink, legs: C.cream })];
  }),

  loop('headroom', 6, C.cream, 0.88, () => {
    const y = k([0.26, 368], [0.34, 176], [0.58, 176], [0.66, 252], [0.96, 252], [1, 368]);
    const good = (t: number) => (t > 0.62 && t < 0.97 ? 1 : 0), top = (t: number) => y(t) - 160 * 0.95;
    const col = (t: number) => (good(t) ? C.teal : C.pink);
    return [inside(rect(30, 50, 340, 300, C.sky), rect(30, 50, 66, 300, C.navy3, { o: 0.4 }), bust({ x: 214, y, s: 0.95 }, { top: C.yellow })),
      frame(),
      // The gap between hair and frame edge, measured.
      line(t => { const b = Math.max(64, top(t)); return `M86 58V${b.toFixed(1)}M72 58H100M72 ${b.toFixed(1)}H100`; }, col, 8), dashed(t => `M112 ${Math.max(64, top(t)).toFixed(1)}H330`, C.white, 4, '2 11'),
      g({ x: 342, y: 78 }, circ(25, col), line('M-10 0L-3 8L11 -8', C.white, 7, { o: good }), line('M-8 -8L8 8M8 -8L-8 8', C.white, 7, { o: t => 1 - good(t) }))];
  }),

  loop('symmetry', 4, C.navy, 0.5, () => {
    const u = k([0.06, 0], [0.32, 1, 'out'], [0.82, 1], [0.96, 0, 'in']), sway = (t: number) => Math.sin(t * Math.PI * 4) * 4;
    const side = (s: number) => g({ x: 200, sx: s }, g({ x: t => (1 - u(t)) * 210 },
      path('M44 330V120Q74 92 104 120V330Z', C.pink), path('M58 330V140Q74 124 90 140V330Z', C.navy2), rect(118, 96, 24, 234, C.cream), rect(112, 84, 36, 14, C.yellow), rect(112, 318, 36, 14, C.yellow),
      g({ x: 172, y: 332, r: sway }, tree({ s: 1 }, C.teal, C.cream)), line('M74 40V70', C.yellow, 5), circ(12, C.yellow, { x: 74, y: 80 })));
    return [rect(0, 0, 400, 330, C.navy2), path('M160 330H240L340 400H60Z', C.yellow), side(1), side(-1),
      g({ x: 200, y: 330, s: k([0.24, 0], [0.38, 1, 'back'], [0.82, 1], [0.92, 0]) }, path('M-34 0V-110Q0 -146 34 -110V0Z', C.sky), person({ y: 14, s: 0.9 }, { armL: -14, armR: 14 }, { top: C.yellow, legs: C.navy })),
      dashed('M200 14V386', C.white, 4, '10 12', { o: k([0.34, 0], [0.42, 1], [0.76, 1], [0.84, 0]) })];
  }),
];
