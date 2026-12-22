// Sound effects, first set. Each picture is timed to scripts/sounds/sfx.ts, second for second.
import { beats, bars, heard, level, lips, mic, note, phones, pops, rings, says, speaker } from '../ear.ts';
import { fire, smoke, tag } from '../fx.ts';
import { clamp, k, lerp, on, osc, rep, shake, TAU } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { arrow, block, box, circ, eyes, finger, g, ground, handset, HEART, house, lamp, line, oval, path, person, poly, rect, spell, star, stride, text, tick, tower, walker } from '../parts.ts';
import { burst, full, puff } from '../play.ts';
import { city, cuts, forest, portrait, room } from '../scenes.ts';

const show = (a: number, b: number) => on(a, b);

export default [
  heard('ambiencebed', 5, C.sky, 3, q => {
    const live = k([q(1), 0], [q(2), 1, 'io'], [q(4.5), 1], [q(4.95), 0, 'io']), sw = (i: number) => (t: number) => live(t) * 5 * Math.sin(t * TAU * 3 + i);
    const color = (c: string) => (t: number) => mix('#b4b8c8', c, 0.38 + 0.62 * live(t));
    return [full(color(C.sky)), circ(30, color(C.yellow), { x: 330, y: 62 }), path('M-60 230Q60 150 190 214T460 180V340H-60Z', color('#7fdccf')), rect(-60, 262, 520, 80, color(C.teal)),
      ...rep(4, i => g({ x: [44, 118, 300, 366][i], y: 276, s: [1.7, 1.2, 1.35, 1.8][i], r: sw(i) }, rect(-5, -40, 10, 40, color(C.navy2)), circ(34, color('#1f9f8e'), { y: -66 }), circ(22, color('#1f9f8e'), { x: -20, y: -46 }), circ(22, color('#1f9f8e'), { x: 22, y: -46 }))),
      ...rep(3, i => line('M0 0Q30 -14 60 0T120 0', C.white, 5, { x: t => -140 + (((t * 2 + i * 0.37) % 1) * 640), y: 60 + i * 52, o: t => live(t) * 0.8 })),
      g({ x: t => lerp(-40, 440, clamp((t - q(1.6)) / q(2.8))), y: osc(96, 12, 4) }, line(t => { const f = 10 * Math.sin(t * 90); return `M-18 ${(-f).toFixed(1)}L0 0L18 ${(-f).toFixed(1)}`; }, C.navy, 6)),
      box(104, 10, color(C.navy2), { x: 208, y: 252 }), rect(166, 252, 8, 26, color(C.navy2)), rect(242, 252, 8, 26, color(C.navy2)), person({ x: 208, y: 300, s: 0.95 }, { legL: -72, kneeL: 72, legR: -58, kneeR: 58, armL: -20, armR: 20 }, { top: color(C.pink), legs: color(C.navy), skin: color(C.skin), hair: color(C.navy) })];
  }, C.teal),

  heard('foley', 3.6, C.navy, 1.75, q => {
    const at = [0.3, 0.9, 1.5, 2.1, 2.7, 3.3], ph = (t: number) => (t * 3.6 - 0.3) / 1.2, hit = beats(at.map(q), q(0.35)), foot = (o: number) => (t: number) => { const u = (((t * 3.6 - 0.3) / 1.2 + o) % 1 + 1) % 1; return u < 0.06 ? 0 : -44 * Math.sin(Math.PI * clamp((u - 0.45) / 0.55)); };
    const shoe = (c: string) => g({}, path('M-34 0V-22Q-30 -34 -14 -34H-2Q6 -18 34 -14Q42 -10 40 0Z', c), rect(-34, -4, 74, 7, C.white, { rx: 3 }));
    return [rect(18, 16, 364, 146, C.sky, { rx: 14 }), g({ clip: rect(18, 16, 364, 146, '#fff') }, rect(0, 138, 400, 40, C.cream2), ...rep(4, i => tower(70, 60 + (i % 2) * 26, C.navy3, C.yellow, { x: 40 + i * 110, y: 138 })), walker({ x: 200, y: 150, s: 0.72 }, ph, {}, { top: C.pink })),
      rect(-60, 172, 520, 160, C.pink), path('M70 290L96 250H304L330 290V312H70Z', C.navy2), path('M80 288L102 256H298L320 288Z', C.cream2), ...rep(16, i => circ(4 + (i % 3), i % 2 ? C.orange : C.navy3, { x: 104 + (i * 47) % 200, y: 262 + (i * 13) % 22 })),
      ...[0, 0.5].map((o, i) => g({ x: 160 + i * 70, y: t => 276 + foot(o)(t) }, line('M-14 -30L-20 -84', i ? C.skin : C.skin, 20), shoe(i ? C.navy : C.navy))),
      g({ x: 352, y: 232, r: 40 }, mic({ s: 0.9 }, C.navy, C.yellow)), g({ o: hit }, line('M300 210L286 202M306 192L296 180M326 184L324 170', C.white, 6))];
  }, C.pink),

  heard('impacthit', 3.2, C.yellow, 1.1, q => {
    const h = q(0.8), sh = shake(h, q(0.5), 12, 4), lane = (y: number, c: string, name: string, a: number, len: number, tall: number) => g({ y }, box(120, 34, C.navy, { x: 76, rx: 10 }), text(name, 20, c, { x: 76, y: 7 }), line(rep(18, i => { const v = tall * Math.exp(-i / len); return `M${150 + i * 12.5} ${(-v).toFixed(1)}V${(v + 0.1).toFixed(1)}`; }).join(''), c, 7, { o: k([a, 0], [a + 0.01, 1], [0.93, 1], [0.98, 0]) }));
    return [g({ y: sh, x: t => sh(t) * 0.5 }, rect(-60, 172, 520, 160, C.navy2), rect(-60, 164, 520, 12, C.orange), g({ x: 200, y: k([q(0.45), -180], [h, 164, 'in'], [0.93, 164], [0.99, -180, 'in']), sy: k([h, 0.7], [h + 0.06, 1, 'back']) }, block(250, 96, C.pink, { rx: 14 }), text('SLAM', 62, C.white, { y: -27 })), puff(90, 162, h, -1, C.cream, 6), puff(310, 162, h, 1, C.cream, 6),
      lane(206, C.yellow, 'THUMP', h, 5, 15), lane(246, C.pink, 'CRACK', h, 1.1, 16), lane(286, C.sky, 'TAIL', h + q(0.12), 9, 9))];
  }),

  heard('reversecymbal', 3.2, C.navy, 2, q => {
    const c = q(2.35), u = (t: number) => clamp(t / c), up = (t: number) => u(t) ** 3;
    return cutsAt(c, [full(C.navy), ...rep(5, i => circ(t => { const v = (t / c * 2.2 + i / 5) % 1; return 210 - 170 * v; }, 'none', { x: 200, y: 150, stroke: C.yellow, 'stroke-width': t => 2 + 9 * up(t), o: t => 0.15 + 0.7 * up(t) * (((t / c) * 2.2 + i / 5) % 1) })),
      line('M200 150V330M160 330L200 270L240 330', C.navy3, 9), g({ x: 200, y: 150, r: t => Math.sin(t * 180) * (1 + 9 * up(t)) }, oval(112, 20, C.orange), oval(112, 20, C.yellow, { y: -5 }), oval(66, 10, 'none', { y: -6, stroke: C.orange, 'stroke-width': 3 }), oval(26, 13, C.orange, { y: -12 })),
      tag('PLAYED BACKWARDS', 200, 286, 1, 250, C.navy3, C.cream, 19)],
      [full(C.pink), ...rep(14, i => poly([[0, 0], [500, -34], [500, 34]], C.yellow, { x: 200, y: 160, r: i * 25.7, o: 0.5 })), star(12, 128, 98, C.white, { x: 200, y: 160, s: k([c, 0.7], [c + 0.05, 1, 'back']) }), text('TA-DA', 60, C.navy, { x: 200, y: 180, s: k([c, 0.6], [c + 0.05, 1, 'back']) })]);
  }),

  heard('roomtone', 6, C.sky, 4.4, q => {
    // Same line twice. First the gap is dead air, then a strip of room tone fills it.
    const say = [[0.2, 1], [1.7, 2.5], [3.2, 4], [4.7, 5.5]], m = (t: number) => say.reduce((s, [a, b]) => Math.max(s, lips('roomtone', q(a), q(b))(t)), 0), dead = show(q(1), q(1.7)), x = (t: number) => ((t * 2) % 1);
    return [g({ x: 0, y: -6, s: 0.98 }, room()), portrait({ x: 136, y: 236, s: 0.95 }, { mouth: m, top: C.yellow, look: 6 }), rect(-60, 236, 520, 90, C.navy),
      ...[[40, 104, C.pink], [262, 104, C.pink]].map(([a, w, c]) => rect(a as number, 252, w as number, 52, c as string, { rx: 8 })), box(110, 48, 'none', { x: 203, y: 278, rx: 8, stroke: C.navy3, 'stroke-width': 4, 'stroke-dasharray': '7 8' }),
      g({ x: 203, y: k([q(2.6), 190], [q(3), 278, 'back'], [0.97, 278], [1, 190]), o: k([q(2.6), 0], [q(2.7), 1], [0.97, 1], [1, 0]) }, box(112, 52, C.teal, { rx: 8 }), line(rep(13, i => `M${-42 + i * 7} ${-4 - (i % 3) * 2}V${4 + (i % 2) * 3}`).join(''), C.white, 4)),
      g({ o: dead }, box(112, 52, '#ff3b5c', { x: 203, y: 278, rx: 8 }), line('M190 265L216 291M216 265L190 291', C.white, 8)), rect(-3, 244, 6, 68, C.white, { x: t => 40 + x(t) * 326, rx: 3 })];
  }, C.teal),

  heard('duck', 4.4, C.pink, 2, q => {
    const d = k([q(1), 0], [q(1.2), 1, 'io'], [q(3), 1], [q(3.4), 0, 'io']), beat = (t: number) => Math.abs(Math.sin(t * 4.4 * TAU));
    return [ground(270, C.navy), g({ x: 122, y: 270, sy: t => (1 - 0.56 * d(t)) * (1 - 0.05 * beat(t)), sx: t => 1 + 0.12 * d(t) }, block(150, 200, C.yellow, { rx: 34 }), g({ y: -128 }, eyes(48, 9, C.navy), line('M-16 24Q0 36 16 24', C.navy, 6)), line('M-32 -36V-70L34 -78V-44', C.navy, 8), circ(11, C.navy, { x: -42, y: -34 }), circ(11, C.navy, { x: 24, y: -42 })),
      ...rep(3, i => note({ x: t => 60 + i * 60 + 8 * Math.sin(t * TAU * 2 + i), y: t => 46 - i % 2 * 16 + 150 * d(t), o: t => 1 - 0.8 * d(t), s: t => 1 - 0.4 * d(t) }, C.white)),
      portrait({ x: 306, y: 330, s: 0.9 }, { top: C.teal, look: -6, mouth: lips('duck', q(1.2), q(3)) }), says(208, 60, 'We open at nine', { x: 262, y: 142, s: pops(q(1.15), q(3.15), 0.04) }, C.white, C.navy, 25)];
  }, C.pink),

  heard('stinger', 3, C.sky, 1.35, q => {
    const h = q(1.1), z = (t: number) => (t < h ? 1 : t < h + q(0.22) ? 1.25 : t < h + q(0.44) ? 1.55 : 1.95), sh = shake(h, q(0.6), 6, 3);
    return [g({ x: 200, y: 172, s: t => (t < 0.97 ? z(t) : 1) }, g({ x: -200, y: t => (t >= h && t < 0.97 ? -184 : -172) }, full(t => (t >= h && t < 0.97 ? C.pink : C.sky)), rect(-60, 262, 520, 80, C.navy2), g({ y: sh }, path('M96 262H304L286 226H114Z', C.white), path('M120 226Q200 110 280 226Z', C.orange), path('M228 158Q252 150 262 172Q280 176 280 200Q292 214 281 226H232Q214 214 222 200Q208 188 222 176Q216 164 228 158Z', t => (t >= h && t < 0.97 ? C.pink : C.sky)), line('M150 200Q164 180 182 182M168 212Q184 196 200 200', C.navy, 6)))),
      // A lid hides the pie until the hit.
      g({ x: 200, y: k([h - 0.03, 232], [h, -160, 'in'], [0.93, -160], [0.99, 232, 'out']) }, path('M-116 0Q-110 -132 0 -132T116 0Z', C.navy3), circ(13, C.yellow, { y: -140 }), line('M-78 -50Q-62 -92 -26 -104', C.sky, 9))];
  }),

  heard('heartbeat', 4.4, C.night, 0.4, q => {
    const lub = [0.25, 1.25, 2.1, 2.8, 3.35, 3.8], hit = beats([...lub.map(q), ...lub.map((v, i) => q(v + 0.26 - i * 0.03))], q(0.24)), f = level('heartbeat');
    return [full(t => mix(C.night, '#5a1038', f(t) * 0.8)), path('M-20 330Q-10 214 120 196L160 180V130H240V180L280 196Q410 214 420 330Z', C.navy2), circ(66, C.navy2, { x: 200, y: 84 }), ...rings(222, 240, lub.map(q), C.pink, 150, q(0.55), 6, 40),
      path(HEART, C.pink, { x: 222, y: 246, s: t => 1.25 + 0.42 * hit(t) }), line('M196 224Q198 212 210 212', C.white, 6, { s: 1, o: 0.8 }),
      line('M0 0H400', C.pink2, 3, { y: 34, o: 0 })];
  }, C.pink),

  heard('dronetone', 6, C.night, 3.4, q => {
    const z = (t: number) => 1 + 0.5 * Math.sin((t * Math.PI)) ** 2;
    return [g({ x: 200, y: 150, s: z }, rect(-320, -260, 640, 520, C.night), ...rep(6, i => { const s = 2.1 * 0.7 ** i; return g({ s }, path('M-130 100V-90H130V100', 'none', { stroke: [C.navy3, C.navy2][i % 2], 'stroke-width': 26 })); }), rect(-22, -28, 44, 58, C.navy2), rect(-15, -22, 30, 52, t => mix('#e0312f', C.orange, 0.5 + 0.5 * Math.sin(t * TAU * 2))), circ(2.5, C.night, { x: 9, y: 4 }), path('M-15 30H15L62 118H-62Z', '#e0312f', { o: osc(0.35, 0.15, 2) }),
      ...[-1, 1].map(s => g({ x: s * 150, y: 0 }, rect(-10, -50, 20, 80, C.navy3))), person({ y: 122, s: 0.44 }, {}, { top: C.night, legs: C.night, hair: C.night, skin: C.night, face: false })),
      ...rep(4, i => line(t => 'M' + rep(21, j => `${j * 20} ${(272 + i * 13 + Math.sin(j * 0.55 + t * TAU * (i % 2 ? -2 : 1) + i) * (4 + i * 1.6)).toFixed(1)}`).join('L'), [C.pink2, C.pink, C.orange, C.navy3][i], 4, { o: 0.7 }))];
  }, '#e0312f'),

  heard('braam', 3.6, C.orange, 0.95, q => {
    const h = q(0.5), sh = shake(h, q(2.2), 9, 5), sw = k([h, 0], [h + 0.03, 1, 'out'], [q(2.6), 0.75], [q(3.4), 0, 'in']);
    return [g({ x: sh, y: t => sh(t) * 0.7 }, full(t => mix(C.navy2, C.orange, sw(t))), ...rep(12, i => poly([[0, 0], [420, -26], [420, 26]], C.yellow, { x: 200, y: 120, r: i * 30 + 15, o: t => 0.7 * sw(t) })),
      // The horn of a ship so big the city is a toy under it.
      g({ x: 200, y: t => 128 - 14 * sw(t), s: t => 0.9 + 0.22 * sw(t) }, path('M-190 -10Q-150 -76 0 -80T190 -10Q120 40 0 44T-190 -10Z', C.night), oval(96, 26, C.navy3, { y: 6 }), oval(74, 18, t => mix(C.navy2, C.white, sw(t)), { y: 8 }), ...rep(7, i => circ(5, C.pink, { x: -132 + i * 44, y: -26 - 12 * Math.cos((i - 3) * 0.5) }))),
      path('M136 140H264L340 322H60Z', C.white, { o: t => 0.35 * sw(t) }), ...rep(9, i => tower(44, 46 + ((i * 37) % 64), C.navy, C.yellow, { x: 10 + i * 47, y: 326 })))];
  }, C.orange),

  heard('futz', 5, C.teal, 3.4, q => {
    // One line, four ways: clear, then through a phone, a radio and a wall.
    const spans: [number, number][] = [[0.1, 1.2], [1.35, 2.45], [2.6, 3.7], [3.85, 4.95]], label = ['CLEAR', 'PHONE', 'RADIO', 'WALL'], talk = lips('futz', 0, 1), lit = (i: number) => show(q(spans[i][0] - 0.07), q(spans[i][1] + 0.08));
    const thing = [g({}, circ(60, C.yellow), circ(44, C.pink), circ(15, C.navy)), g({}, box(74, 138, C.navy, { rx: 16 }), box(58, 96, C.sky, { y: -6, rx: 5 }), box(26, 6, C.navy3, { y: -60, rx: 3 })), g({}, line('M34 -50L62 -96', C.navy, 6), box(150, 100, C.pink, { rx: 16 }), circ(32, C.navy, { x: -32 }), circ(22, C.navy3, { x: -32 }), box(46, 20, C.yellow, { x: 38, y: -20, rx: 4 }), circ(12, C.cream, { x: 38, y: 20 })), g({}, ...rep(5, r => g({ y: -64 + r * 32 }, ...rep(3, c => box(46, 27, (r + c) % 2 ? C.orange : '#e06a25', { x: -50 + c * 50 + (r % 2) * 14, rx: 3 }))))) ];
    return [portrait({ x: 92, y: 330, s: 1.12 }, { mouth: talk, look: 8, top: C.pink }), ...thing.map((n, i) => g({ x: 282, y: 164, o: lit(i), s: k([q(spans[i][0] - 0.07), 0.8], [q(spans[i][0] + 0.1), 1, 'back']) }, n)), ...label.map((s, i) => tag(s, 282, 276, lit(i), 130, C.navy, C.yellow, 24)),
      g({ x: 176, y: 196 }, ...rep(3, i => line(`M${i * 13} ${-12 - i * 8}Q${10 + i * 14} 0 ${i * 13} ${12 + i * 8}`, C.navy, 6, { o: t => clamp(talk(t) * 3 - i * 0.6) })))];
  }, C.teal),

  heard('lowpass', 4.8, C.navy, 2.4, q => {
    const c = k([q(0.8), 1], [q(2), 0.12, 'io'], [q(2.7), 0.12], [q(4), 1, 'in']), beat = (t: number) => 0.75 + 0.25 * Math.exp(-((t * 4.8) % 0.5) * 7), knob = (t: number) => -140 + 280 * c(t);
    const cutX = (t: number) => 26 + 250 * c(t);
    return [...rep(14, i => rect(28 + i * 18, 0, 13, 130, i < 4 ? C.orange : i < 9 ? C.yellow : C.sky, { y: 180, rx: 4, sy: t => -(0.35 + 0.5 * Math.abs(Math.sin(i * 1.7 + Math.floor(t * 19.2)))) * beat(t) * clamp((cutX(t) - 20 - i * 18) / 26 + 1, 0.03, 1) })),
      line(t => `M20 56H${cutX(t).toFixed(1)}Q${(cutX(t) + 26).toFixed(1)} 56 ${(cutX(t) + 40).toFixed(1)} 188`, C.white, 6), line('M20 190H290', C.navy3, 5),
      g({ x: 344, y: 104 }, circ(42, C.navy3), g({ r: knob }, circ(32, C.pink), rect(-4, -32, 8, 24, C.white, { rx: 3 })), ...rep(7, i => circ(3.4, C.cream, { x: 52 * Math.sin(((-140 + i * 46.6) * Math.PI) / 180), y: -52 * Math.cos(((-140 + i * 46.6) * Math.PI) / 180) }))),
      // Behind a closing door the party goes dull too.
      rect(20, 212, 360, 98, C.pink, { rx: 10 }), g({ clip: rect(20, 212, 360, 98, '#fff') }, g({ blur: t => 7 * (1 - c(t)) }, ...rep(5, i => person({ x: 60 + i * 70, y: t => 318 - 14 * Math.abs(Math.sin(t * 4.8 * TAU + i)), s: 0.58 }, { armL: -150, armR: 150 }, { top: [C.yellow, C.teal, C.orange, C.cream, C.sky][i] }))), rect(20, 212, t => 360 * (1 - c(t)), 98, C.navy2, { o: 0.72 }))];
  }),

  heard('tinnitus', 5, C.orange, 2.4, q => {
    const h = q(0.6), out = k([h, 0], [h + 0.02, 1, 'out'], [q(3.6), 1], [q(4.8), 0, 'io']), sw = (n: number) => (t: number) => out(t) * n * Math.sin(t * TAU * 3);
    const man = (o: number, x: (t: number) => number) => portrait({ x: t => 200 + x(t), y: 330, s: 1.25, o }, { top: C.teal, mouth: t => 0.4 * out(t), brow: t => 16 * out(t), open: t => 1 - 0.45 * out(t) });
    return [full(t => mix(C.sky, '#c9ccd6', out(t))), g({ blur: t => 5 * out(t) }, rect(-60, 250, 520, 90, C.navy2), ...rep(4, i => tower(76, 110 + (i % 2) * 44, C.navy3, C.yellow, { x: 38 + i * 108, y: 252 })), g({ x: 62, y: 250 }, circ(k([h, 0], [h + 0.04, 96, 'out'], [q(1.7), 70], [q(2.2), 0, 'in']), C.orange), circ(k([h, 0], [h + 0.03, 60, 'out'], [q(1.4), 0, 'in']), C.yellow))),
      man(1, sw(3)), man(0.35, sw(16)), man(0.25, t => -sw(16)(t)), full(C.white, { o: k([h, 0], [h + 0.005, 0.95], [q(1.3), 0, 'out']) }),
      line(t => 'M' + rep(81, i => `${i * 5} ${(34 + Math.sin(i * 1.9) * 12 * out(t)).toFixed(1)}`).join('L'), '#ff3b5c', 4, { o: out })];
  }, '#ff3b5c'),

  heard('subjectivesound', 5.4, C.pink, 2.9, q => {
    const f = k([q(1.2), 0], [q(2), 1, 'io'], [q(4.3), 1], [q(5.1), 0, 'io']), hb = beats([2.2, 2.48, 3.1, 3.38, 4, 4.28].map(q), q(0.2)), dim = (c: string) => (t: number) => mix(c, C.night, 0.72 * f(t));
    return [full(dim(C.pink)), rect(-60, 262, 520, 80, dim(C.navy2)), g({ blur: t => 4 * f(t) }, ...rep(6, i => g({ x: [34, 96, 158, 250, 316, 374][i], y: 306 }, person({ s: 1.05 }, {}, { top: dim([C.teal, C.orange, C.yellow, C.sky, C.cream, C.teal][i]), skin: dim(C.skin), legs: dim(C.navy), hair: dim(C.navy) }), says(56, 34, line('M-16 0Q-8 -10 0 0T16 0', C.navy, 4), { y: -168 - (i % 2) * 20, s: t => (0.8 + 0.25 * Math.sin(t * 50 + i * 2)) * (1 - 0.7 * f(t)), o: t => 1 - 0.75 * f(t) })))),
      circ(82, C.yellow, { x: 204, y: 204, o: t => 0.9 * f(t), s: t => 1 + 0.08 * hb(t) }), person({ x: 204, y: 306, s: 1.1 }, { armR: k([q(2.1), 8], [q(2.3), 150, 'back'], [q(3), 150], [q(3.3), 8]), elbowR: t => 20 * Math.sin(t * 60) }, { top: C.white }), says(150, 48, 'Over here!', { x: 214, y: 124, s: pops(q(2.3), q(4.2), 0.04) }, C.white, C.navy, 26),
      path(HEART, '#ff3b5c', { x: 44, y: 60, s: t => 0.7 + 0.25 * hb(t), o: f })];
  }),

  heard('prelap', 4.6, C.navy, 1.8, q => {
    const cut = q(2.3), a = q(1.3), talk = lips('prelap', a, q(3.3));
    const bed = g({}, full(C.navy), rect(236, 34, 110, 100, C.navy3, { rx: 6 }), circ(18, C.cream, { x: 300, y: 74 }), rect(-60, 210, 520, 120, C.navy2), box(330, 56, C.teal, { x: 190, y: 238, rx: 18 }), box(90, 40, C.white, { x: 82, y: 206, rx: 16 }), g({ x: 92, y: 192, r: -80 }, circ(33, C.skin), path('M-35 0a35 35 0 0 1 70 0q-16 -12 -35 -12t-35 12z', C.orange), eyes(26, 4.4, C.navy, { y: 6 }, t => (t > a + 0.03 ? 1 : 0.12))));
    const school = g({}, full(C.yellow), rect(24, 26, 230, 132, '#1f7a5c', { rx: 8, stroke: C.orange, 'stroke-width': 10 }), text('A B C', 46, C.white, { x: 138, y: 108 }), portrait({ x: 312, y: 262, s: 1.02 }, { mouth: talk, top: C.pink, look: -8 }), ...rep(4, i => g({ x: 40 + i * 74, y: 262 }, circ(24, C.navy, { y: -20 }), path('M-34 20Q-34 -4 0 -4T34 20Z', [C.teal, C.pink, C.sky, C.orange][i]))));
    return [cuts([[0, bed], [cut, school]]), says(190, 48, 'Good morning, class', { x: t => (t < cut ? 210 : 262), y: 82, o: show(a, q(3.35)) }, C.white, C.navy, 19),
      rect(-60, 258, 520, 70, C.night), ...[[C.navy3, C.yellow, 2.3], [C.navy2, C.pink, 1.3]].map(([p, n, at], i) => g({ y: 264 + i * 27 }, rect(20, 0, 360 * q(at as number) - 2, 23, p as string, { rx: 4 }), rect(20 + 360 * q(at as number), 0, 360 * (1 - q(at as number)), 23, n as string, { rx: 4 }))), text('PICTURE', 13, C.white, { x: 58, y: 280 }), text('SOUND', 13, C.white, { x: 52, y: 307 }), rect(-2, 260, 4, 60, C.white, { x: t => 20 + t * 360 })];
  }, C.pink),

  heard('walla', 4, C.orange, 1.6, () => {
    const crowd = (y: number, n: number, s: number, o: number) => rep(n, i => { const bob = osc(0, 3, 2 + (i % 3), i * 0.3); return g({ x: 20 + (i * 360) / (n - 1), y: t => y + bob(t), s }, path('M-40 70Q-40 24 0 24T40 70Z', [C.teal, C.pink, C.yellow, C.navy3, C.cream][(i + o) % 5]), circ(26, i % 3 ? C.skin : C.skin2), path('M-28 0a28 28 0 0 1 56 0q-14 -12 -28 -12t-28 12z', (i + o) % 4 ? C.navy : C.orange), eyes(17, 3, C.navy, { y: 4, x: i % 2 ? 5 : -5 }), oval(5, t => 1.5 + 4 * Math.abs(Math.sin(t * 40 + i * 2.1 + o)), C.navy, { y: 15, x: i % 2 ? 5 : -5 })); });
    return [full(C.orange), ...rep(9, i => says(70, 40, line('M-22 0Q-16 -11 -9 0T4 0T17 0T24 0', C.navy, 4), { x: 24 + i * 45, y: 104 + (i % 3) * 26, s: t => 0.55 + 0.45 * Math.sin(t * TAU * 2 + i * 2.3) ** 2, o: t => 0.35 + 0.65 * Math.sin(t * TAU * 2 + i * 2.3) ** 2 }, i % 2 ? C.white : C.cream)), ...crowd(168, 7, 0.9, 0), ...crowd(222, 6, 1.15, 2), ...crowd(284, 5, 1.4, 1)];
  }, C.orange),

  heard('adr', 4.6, C.navy, 3, q => {
    const talk = lips('adr', q(2.3), q(4)), b = [0.4, 1, 1.6].map(q);
    return [rect(56, 14, 288, 150, C.night, { rx: 10 }), g({ clip: rect(64, 22, 272, 134, '#fff', { rx: 6 }) }, full(C.sky), ...rep(4, i => tower(70, 70 + (i % 2) * 30, C.navy3, C.yellow, { x: 80 + i * 80, y: 160 })), ...rep(4, i => line('M0 0H44', C.white, 4, { x: t => 380 - ((t * 5 + i * 0.27) % 1) * 380, y: 42 + i * 26, o: 0.8 })), portrait({ x: 200, y: 186, s: 0.86 }, { mouth: talk, top: C.pink, hair: C.orange })),
      rect(0, 0, 8, 134, C.pink, { x: t => lerp(64, 330, clamp((t - q(0.4)) / q(1.9))), y: 22, o: show(q(0.4), q(2.3)) }), ...b.map((a, i) => circ(10, C.yellow, { x: 82 + i * 28, y: 180, o: t => (t >= a && t < q(2.3) ? 1 : 0.2) })), text('BEEP BEEP BEEP', 15, C.cream, { x: 256, y: 186, o: show(b[0], q(2.3)) }), text('SPEAK NOW', 15, C.yellow, { x: 256, y: 186, o: show(q(2.3), q(4)) }),
      rect(-60, 200, 520, 130, C.teal), ...rep(9, i => path('M0 0L22 18L0 36L-22 18Z', '#23b3a0', { x: 22 + i * 46, y: 204 })), g({ x: 150, y: 372, s: 0.95 }, portrait({}, { mouth: talk, top: C.cream, hair: C.orange, look: 8, up: -4 }), phones({ y: -130 }, C.pink)), g({ x: 272, y: 262, r: -12 }, mic({ s: 1.1 }, C.navy, C.yellow))];
  }, C.pink),

  heard('dialogueclean', 5, C.sky, 2.8, q => {
    const u = k([q(1.6), 0], [q(2.9), 1, 'io'], [0.95, 1], [0.995, 0, 'io']), x = (t: number) => -20 + 440 * u(t), hiss = rep(70, i => [(i * 97) % 400, 176 + ((i * 53) % 138)]);
    return [full(C.sky), portrait({ x: 200, y: 172, s: 0.86 }, { mouth: t => Math.max(lips('dialogueclean', q(0.2), q(1.9))(t), lips('dialogueclean', q(2.7), q(4.5))(t)), top: C.pink }), rect(-60, 172, 520, 160, C.navy), bars('dialogueclean', 360, 96, C.yellow, { x: 20, y: 246 }, 40, 0.54, 0.9),
      g({ clip: rect(-60, 170, 540, 160, '#fff', { x: x }) }, path(hiss.map(([a, b], i) => `M${a} ${b}l${4 + (i % 4) * 3} ${(i % 5) - 2}`).join(''), 'none', { stroke: '#c9ccd6', 'stroke-width': 5, 'stroke-linecap': 'round' }), line('M0 246' + rep(20, i => `q5 -${16 + (i % 3) * 5} 10 0t10 0`).join(''), '#ff3b5c', 4, { o: 0.85 })),
      g({ x, y: 246 }, rect(-10, -64, 20, 128, C.white, { rx: 6 }), rect(8, -64, 12, 128, C.teal, { rx: 4 }), line('M0 -64V-104', C.orange, 14))];
  }),

  heard('loudness', 5.2, C.teal, 4, q => {
    const go = k([q(2.3), 0], [q(2.8), 1, 'back'], [0.95, 1], [0.99, 0, 'io']), h0 = [34, 176, 84], X = [90, 200, 310], cols = [C.yellow, C.pink, C.orange], turn = [0.2, 0.85, 1.5, 3, 3.65, 4.3];
    return [full(C.teal), rect(-60, 264, 520, 60, C.navy), ...X.map((x, i) => { const hgt = (t: number) => lerp(h0[i], 112, go(t)), hop = beats([q(turn[i]), q(turn[i + 3])], q(0.5)); return g({ x, y: 264 }, rect(-38, 0, 76, hgt, cols[i], { rx: 16, y: t => -hgt(t) }), g({ y: t => -hgt(t) + 18 }, eyes(28, 5, C.navy), oval(8, t => 2 + 10 * hop(t), C.navy, { y: 15 })), g({ y: t => -hgt(t) - 26, o: hop }, note({ s: 0.7 }, C.white))); }),
      line('M30 148H370', C.white, 5, { 'stroke-dasharray': '14 11' }), tag('-14 LUFS', 334, 118, 1, 116, C.navy, C.yellow, 19)];
  }, C.yellow),

  heard('compression2', 5.6, C.navy, 4.2, q => {
    const amp = [1, 0.32, 0.75, 0.24, 0.92, 0.4, 0.6, 0.28], press = k([q(2.3), 0], [q(2.65), 1, 'in'], [0.96, 1], [0.995, 0, 'io']), X = (i: number) => 60 + i * 40, i0 = (t: number) => Math.floor(((t * 5.6) % 2.8) / 0.3 - 0.33);
    const hgt = (i: number) => (t: number) => { const a = amp[i] * 200, s = Math.min(a, 200 - 90 * press(t)); return lerp(s, 104, k([q(2.75), 0], [q(3), 1, 'back'], [0.96, 1], [0.995, 0, 'io'])(t)); };
    return [rect(-60, 288, 520, 60, C.navy3), ...amp.map((_, i) => rect(-14, 0, 28, hgt(i), t => (i0(t) === i ? C.white : i % 2 ? C.yellow : C.orange), { x: X(i), y: t => 288 - hgt(i)(t), rx: 8 })),
      g({ y: t => lerp(40, 172, press(t)) + (t > q(2.75) ? 8 * (1 - 0) * 0 : 0) }, rect(30, -22, 340, 22, C.pink, { rx: 6 }), rect(180, -240, 40, 222, C.pink2), text('THRESHOLD', 15, C.white, { x: 200, y: -6 }))];
  }, C.orange),

  heard('reverbtail', 4.6, C.navy2, 1.2, q => {
    const words = rep(7, i => ({ a: q(0.4 + i * 0.42), s: 1 - i * 0.11, x: 120 + i * 38, y: 176 - i * 15 }));
    return [full(C.navy2), ...rep(4, i => path('M-60 330V120Q-60 0 60 -20T180 120V330H150V130Q150 40 60 24T-30 130V330Z', mix(C.navy3, C.navy2, i / 5), { x: 200 - 60 * (1.5 - i * 0.28), y: 20 + i * 18, s: 1.5 - i * 0.28 })), rect(-60, 288, 520, 60, C.navy), circ(30, C.pink, { x: 200, y: 108 }), star(6, 30, 12, C.yellow, { x: 200, y: 108 }),
      ...words.map((w, i) => text('HELLO', 44, i ? C.sky : C.white, { x: w.x, y: w.y, s: w.s, blur: i * 0.5, o: t => (t < w.a ? 0 : 0.95 ** i * (1 - clamp((t - w.a) / q(1.3)))) })), person({ x: 62, y: 316, s: 0.94 }, { armL: -150, elbowL: 130, armR: 150, elbowR: -130 }, { top: C.yellow })];
  }, C.sky),

  heard('reversereverb', 3.8, C.night, 2.35, q => {
    const h = q(2.1), u = (t: number) => clamp(t / h) ** 2;
    return [full(C.night), circ(150, C.navy2, { x: 200, y: 160, s: t => 0.7 + 0.5 * u(t) }), ...rep(7, i => text('WAKE UP', 58, [C.sky, C.pink, C.white][i % 3], { x: t => 200 + (i - 3) * 60 * (1 - u(t)), y: t => 180 + Math.sin(i * 2) * 60 * (1 - u(t)), blur: t => 9 * (1 - u(t)) + 0.2, s: t => 1.7 - 0.7 * u(t), o: t => (t < h ? 0.05 + 0.5 * u(t) : 0) })),
      ...rep(4, i => circ(t => lerp(240, 60, ((t / h) * 2 + i / 4) % 1), 'none', { x: 200, y: 160, stroke: C.sky, 'stroke-width': 4, o: t => (t < h ? 0.6 * u(t) * (((t / h) * 2 + i / 4) % 1) : 0) })), g({ x: 200, y: 180, s: k([h, 0.9], [h + 0.05, 1.08, 'back'], [q(3.2), 1.08], [q(3.6), 1.2]), o: t => (t < h ? 0 : 1 - clamp((t - q(3.2)) / q(0.4))) }, text('WAKE UP', 58, C.yellow))];
  }, C.sky),

  heard('tapestop', 4.2, C.teal, 1, q => {
    // Turns run at full speed to 1.8 s, then brake to a dead stop at 3 s.
    const a = 1.8, b = 3, ang = (t: number) => { const s = t * 4.2; return s < a ? s * 300 : s < b ? a * 300 + 300 * ((s - a) - ((s - a) ** 2) / (2 * (b - a))) : a * 300 + 300 * (b - a) / 2; }, v = (t: number) => { const s = t * 4.2; return s < a ? 1 : s < b ? 1 - (s - a) / (b - a) : 0; }, sag = k([q(2), 0], [q(3), 1, 'io'], [q(3.85), 1], [q(4.15), 0]);
    const reel = (x: number, c: string) => g({ x, y: 142, r: ang }, circ(36, C.white), ...rep(3, i => rect(-5, -36, 10, 22, c, { r: i * 120, rx: 3 })), circ(11, c));
    return [full(C.teal), g({ x: 0, y: 6 }, box(264, 176, C.navy, { x: 140, y: 150, rx: 18 }), box(236, 72, C.pink, { x: 140, y: 142, rx: 12 }), text('MIX TAPE', 24, C.white, { x: 140, y: 92 }), box(104, 48, C.night, { x: 140, y: 142, rx: 6 }), reel(74, C.navy), reel(206, C.navy), path('M74 238L90 208H190L206 238Z', C.navy3)),
      g({ x: 326, y: 312 }, person({ s: 1.12, y: t => -16 * v(t) * Math.abs(Math.sin((ang(t) * Math.PI) / 150)) }, { armL: t => lerp(-140 + 30 * Math.sin(ang(t) / 25), -10, sag(t)), armR: t => lerp(140 + 30 * Math.sin(ang(t) / 25), 34, sag(t)), lean: t => 24 * sag(t), kneeL: t => -20 * sag(t), kneeR: t => -20 * sag(t) }, { top: C.yellow })), rect(-60, 312, 520, 20, C.navy)];
  }, C.pink),

  heard('recordscratch', 4, C.pink, 2.2, q => {
    const h = q(1.5), stop = show(h, 0.955), spin = (t: number) => (t < h ? t * 4 * 200 : t < h + q(0.3) ? h * 800 - 100 * Math.sin(((t - h) / q(0.3)) * TAU) : h * 800), dance = (i: number) => (t: number) => (t < h ? Math.abs(Math.sin(t * 4 * TAU + i)) : 0);
    return [full(t => (stop(t) ? C.sky : C.pink)), rect(-60, 128, 520, 30, C.navy2), ...rep(4, i => person({ x: 62 + i * 92, y: t => 150 - 16 * dance(i)(t), s: 0.82 }, { armL: t => (t < h ? -150 + 24 * Math.sin(t * 25 + i) : -118), armR: t => (t < h ? 150 + 24 * Math.sin(t * 25 + i) : 118 - i * 20), legL: -10, legR: 14 }, { top: [C.yellow, C.teal, C.orange, C.cream][i] })),
      rect(-60, 156, 520, 180, C.navy), g({ x: 160, y: 240, sy: 0.5 }, circ(136, C.night), g({ r: spin }, circ(118, 'none', { stroke: C.navy3, 'stroke-width': 3 }), circ(92, 'none', { stroke: C.navy3, 'stroke-width': 3 }), circ(48, C.yellow), circ(7, C.navy), path('M0 -130A130 130 0 0 1 60 -115L30 -58A66 66 0 0 0 0 -66Z', C.navy3), rect(8, -36, 9, 22, C.pink))),
      g({ x: 336, y: 182, r: k([h - 0.005, 24], [h + 0.03, 6, 'out'], [0.95, 6], [0.99, 24]) }, circ(17, C.white), line('M0 0L-30 74L-62 92', C.white, 9), box(24, 14, C.pink, { x: -64, y: 93, r: 30 })), line('M190 214L250 252L222 262L286 286', '#ff3b5c', 8, { o: t => (t >= h && t < h + q(0.9) ? 1 : 0) }), text('SKRRT', 40, C.yellow, { x: 96, y: 206, r: -12, s: pops(h, q(2.8), 0.03) })];
  }),

  heard('sounddesigntexture', 5, C.navy, 3.4, q => {
    const lay = [0.2, 1.4, 2.6], names = ['GRAIN', 'SCRAPE', 'CRACKLE'], cols = [C.orange, C.sky, C.pink];
    const tex = [g({}, ...rep(60, i => circ(2 + (i % 3), i % 2 ? C.cream : '#c96a22', { x: -160 + ((i * 71) % 320), y: -34 + ((i * 29) % 68) }))), g({}, ...rep(11, i => line(`M${-170 + (i % 4) * 26} ${-36 + i * 7}L${130 + (i % 3) * 20} ${-40 + i * 7.4}`, i % 2 ? C.white : C.navy3, 3))), g({}, line('M-168 0L-120 -14L-96 10L-52 -20L-20 8L18 -10L60 20L96 -8L166 6M-96 10L-110 36M-20 8L-30 -36M60 20L70 38M96 -8L112 -36', C.navy, 5))];
    return [...lay.map((a, i) => { const y = 62 + i * 98; return g({ y, x: k([q(a), -420], [q(a + 0.35), 200, 'out'], [0.94, 200], [1, 640, 'in']) }, box(360, 82, cols[i], { rx: 14 }), g({ clip: box(360, 82, '#fff', { rx: 14 }) }, g({ x: t => 5 * Math.sin(t * 90 + i) * level('sounddesigntexture')(t) }, tex[i])), box(112, 30, C.night, { x: -112, y: -22, rx: 10 }), text(names[i], 17, cols[i], { x: -112, y: -16 })); }),
      ...lay.map((a, i) => finger(t => 250 + 90 * Math.sin((t - q(a)) * 5 * 6), 72 + i * 98, () => 1, { o: show(q(a + 0.35), q(a + 1.15)) }))];
  }, C.orange),

  heard('uisounds', 4, C.cream, 1.7, q => {
    const T = [0.4, 1.2, 2, 2.8].map(q), press = beats(T, q(0.3)), tg = k([T[0], 0], [T[0] + 0.04, 1, 'back'], [0.95, 1], [0.99, 0]), like = k([T[1], 0], [T[1] + 0.05, 1, 'back'], [0.95, 1], [0.99, 0]), ok = k([T[2], 0], [T[2] + 0.05, 1, 'back'], [0.95, 1], [0.99, 0]);
    const wv = (i: number, x: number, y: number, c: string) => rings(x, y, [T[i]], c, 62, q(0.4), 7, 24);
    return [full(C.cream), g({ x: 90, y: 24 }, box(220, 380, C.navy, { x: 110, y: 176, rx: 30 }), box(200, 360, C.white, { x: 110, y: 178, rx: 20 })),
      rect(114, 98, 90, 12, C.navy3, { rx: 6 }), box(66, 36, t => mix('#c9ccd6', C.teal, tg(t)), { x: 256, y: 104, rx: 18 }), circ(14, C.white, { x: t => 241 + 30 * tg(t), y: 104 }), path(HEART, t => mix('#d5d8e4', C.pink, like(t)), { x: 146, y: 176, s: t => 0.7 + 0.2 * Math.sin(clamp(like(t)) * Math.PI) }), rect(182, 168, 104, 12, '#d5d8e4', { rx: 6 }),
      box(164, 50, t => mix(C.yellow, C.teal, ok(t)), { x: 200, y: 248, rx: 25, s: t => 1 - 0.08 * beats([T[2]], q(0.2))(t) }), text('SEND', 24, C.navy, { x: 200, y: 257, o: t => (ok(t) > 0.3 ? 0 : 1) }), tick(C.white, 8, { x: 200, y: 247, s: ok }),
      g({ x: 200, y: k([T[3] - 0.02, -20], [T[3] + 0.04, 62, 'back'], [0.93, 62], [0.98, -20]) }, box(184, 42, C.pink, { rx: 14 }), circ(11, C.white, { x: -68 }), rect(-46, -5, 104, 10, C.white, { rx: 5 })),
      ...wv(0, 256, 104, C.teal), ...wv(1, 146, 176, C.pink), ...wv(2, 200, 248, C.yellow), ...wv(3, 132, 62, C.orange), finger(k([0, 330], [T[0] - 0.02, 262, 'io'], [T[1] - 0.08, 262], [T[1] - 0.02, 150, 'io'], [T[2] - 0.08, 150], [T[2] - 0.02, 214, 'io'], [T[2] + 0.08, 214], [T[2] + 0.16, 340, 'io'], [1, 330]), k([0, 330], [T[0] - 0.02, 112, 'io'], [T[1] - 0.08, 112], [T[1] - 0.02, 186, 'io'], [T[2] - 0.08, 186], [T[2] - 0.02, 258, 'io'], [T[2] + 0.08, 258], [T[2] + 0.16, 350, 'io'], [1, 330]), press)];
  }, C.teal),

  heard('typingsfx', 4.4, C.orange, 2.4, q => {
    const word = 'DEAR YOU,', at = [0.3, 0.52, 0.7, 0.95, 1.2, 1.42, 1.6, 1.85, 2.1], ret = q(2.7), x = (t: number) => { const n = at.filter(a => t >= q(a)).length; return t < ret ? 92 - n * 21 : lerp(92 - 9 * 21, 92, clamp((t - ret) / q(0.5))); }, y = k([ret, 0], [ret + 0.05, -40, 'out'], [0.97, -40], [1, 0]);
    const ks = rep(24, i => [94 + (i % 8) * 30 + Math.floor(i / 8) * 8, 254 + Math.floor(i / 8) * 22]);
    return [full(C.orange), g({ x: t => 200 + x(t) }, g({ y }, rect(-130, 16, 260, 190, C.white), ...word.split('').map((c, i) => (c === ' ' ? null : text(c, 32, C.navy, { x: -92 + i * 21, y: 158, o: t => (t >= q(at[i]) && t < 0.985 ? 1 : 0) }, 0, 'mono')))), rect(-160, 168, 320, 20, C.navy3, { rx: 10 }), circ(15, C.navy, { x: -168, y: 178 }), circ(15, C.navy, { x: 168, y: 178 })),
      path('M70 190H330L372 330H28Z', C.teal), rect(120, 194, 160, 34, C.navy, { rx: 8 }), line('M200 222V170', C.white, 6, { o: beats(at.map(q), q(0.09)) }), ...ks.map(([a, b], i) => circ(11, C.cream, { x: a, y: t => b + 6 * beats(at.filter((_, j) => (j * 7 + 3) % 24 === i).map(q), q(0.14))(t), stroke: C.navy, 'stroke-width': 3 })),
      g({ x: 334, y: 60 }, path('M-26 14Q-24 -26 0 -28T26 14Z', C.yellow, { r: t => 14 * Math.sin(t * 200) * beats([ret], q(0.7))(t) }), circ(6, C.navy, { y: 18 }), g({ o: beats([ret], q(0.8)) }, line('M36 -30L50 -42M42 -6H60M-36 -30L-50 -42', C.white, 6)))];
  }, C.orange),

  heard('popsfx', 3.4, C.sky, 1.9, q => {
    const T = [0.3, 0.7, 1.05, 1.35, 1.6], pos: [number, number][] = [[92, 92], [292, 78], [200, 176], [84, 246], [318, 242]], end = q(2.9);
    const art = [star(5, 50, 23, C.yellow, { stroke: C.white, 'stroke-width': 9, 'stroke-linejoin': 'round' }), g({}, box(118, 66, C.pink, { rx: 33, stroke: C.white, 'stroke-width': 8 }), text('WOW', 34, C.white, { y: 12 })), g({}, circ(50, C.yellow, { stroke: C.white, 'stroke-width': 8 }), eyes(34, 7, C.navy, { y: -8 }), path('M-24 10Q0 46 24 10Z', C.navy)), path(HEART, C.pink, { s: 1.25, stroke: C.white, 'stroke-width': 8 }), g({}, circ(42, C.teal, { stroke: C.white, 'stroke-width': 8 }), tick(C.white, 12))];
    return [full(C.sky), ...T.map((a, i) => g({ x: pos[i][0], y: pos[i][1] }, ...rings(0, 0, [q(a)], C.white, 88, q(0.32), 9, 30), burst(0, 0, q(a), [C.pink, C.yellow, C.teal][i % 3], 8, 82, q(0.35)), g({ s: k([q(a), 0], [q(a + 0.08), 1.25, 'out'], [q(a + 0.2), 1, 'io'], [end + i * 0.012, 1], [end + i * 0.012 + 0.03, 0, 'in']), r: [-8, 6, 0, -10, 8][i] }, art[i])))];
  }, C.pink),
];

/** Two shots with a hard cut at c. */
function cutsAt(c: number, a: (ReturnType<typeof g> | ReturnType<typeof rings>)[], b: (ReturnType<typeof g> | ReturnType<typeof rings>)[]) { return [cuts([[0, g({}, ...a)], [c, g({}, ...b)]])]; }
