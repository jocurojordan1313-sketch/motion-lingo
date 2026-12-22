// Sound effects, second set. Each picture is timed to scripts/sounds/sfx2.ts, second for second.
import { beats, heard, level, lips, mic, note, phones, pops, rings, says } from '../ear.ts';
import { fire, noise, smoke, tag } from '../fx.ts';
import { clamp, k, lerp, on, osc, random, rep, shake, TAU } from '../motion.ts';
import { C, mix } from '../palette.ts';
import { block, box, browser, circ, eyes, finger, g, ground, HEART, line, oval, path, person, phone, poly, rect, star, text, tick, tower, walker } from '../parts.ts';
import { burst, coin, foe, full, gun, hop, puff } from '../play.ts';
import { city, cuts, portrait, snow } from '../scenes.ts';
import { car } from '../shots.ts';

const RED = '#ff3b5c';
/** Pieces thrown from a point that fall and stay on the floor. */
const chunks = (x: number, y: number, at: number, n: number, floor: number, cols: string[], seed = 5, reach = 190, end = 0.95) => { const r = random(seed); return rep(n, i => { const a = r(), b = r(), c = r(), size = 7 + c * 13, fall = 0.1 + b * 0.2, tx = x + (a - 0.5) * 2 * reach, up = 40 + b * 110; return poly([[-size, -size * 0.5], [size * 0.3, -size], [size, size * 0.2], [-size * 0.2, size * 0.8]], cols[i % cols.length], { x: k([at, x], [at + fall, tx, 'out']), y: t => { const u = clamp((t - at) / fall); return lerp(y, floor - size * 0.4, u) - up * 4 * u * (1 - u); }, r: k([at, 0], [at + fall, 200 + a * 300, 'out']), o: on(at, end) }); }); };

export default [
  heard('dingsfx', 3, C.teal, 1.3, q => {
    const h = q(0.9), up = k([h, 0], [h + 0.06, 1, 'back'], [0.94, 1], [0.985, 0]);
    return [full(t => (t >= h && t < 0.96 ? C.yellow : C.teal)), ...rep(12, i => poly([[0, 0], [420, -26], [420, 26]], C.white, { x: 200, y: 150, r: i * 30, o: t => 0.45 * up(t) })), box(300, 92, C.navy, { x: 200, y: 74, rx: 18 }), text('2 + 2 = ', 46, C.white, { x: 172, y: 90 }), text('?', 46, C.pink, { x: 306, y: 90, o: t => (t >= h && t < 0.96 ? 0 : 1) }), text('4', 48, C.yellow, { x: 306, y: 91, s: up }), ...rings(200, 222, [h], C.pink, 170, q(0.7), 12, 50),
      g({ x: 200, y: 222, r: t => 16 * Math.sin((t - h) * 90) * Math.exp(-(t - h) * 9) * (t > h ? 1 : 0) }, path('M-66 40Q-56 24 -52 -10Q-46 -62 0 -64T52 -10Q56 24 66 40Z', C.orange), circ(11, C.orange, { y: -68 }), line('M-34 -4Q-30 -38 -10 -44', C.cream, 8), circ(13, C.navy, { y: 48 })), g({ x: 318, y: 214, s: up }, circ(34, C.pink), tick(C.white, 10))];
  }, C.orange),

  heard('cartoonsfx', 5, C.sky, 1, q => {
    // Boing, slide whistle, bonk, birds.
    const y = k([0, 0], [q(0.4), 34, 'io'], [q(1.3), -230, 'out'], [q(2.6), 0, 'in'], [1, 0]), hit = q(2.6), air = (t: number) => t > q(0.45) && t < hit, coil = (t: number) => (t < q(0.4) ? y(t) : t < q(1.4) ? -70 * Math.exp(-(t - q(0.4)) * 14) * Math.cos((t - q(0.4)) * 110) : 0), dizzy = on(hit, 0.96);
    return [full(C.sky), ground(286, C.teal), g({ x: 120 }, line(t => 'M-34 286' + rep(6, i => `L${i % 2 ? -34 : 34} ${(286 - (i + 1) * (12 - coil(t) * 0.16)).toFixed(1)}`).join(''), C.navy, 8)),
      rect(80, 0, 80, 12, C.pink, { rx: 5, y: t => 206 + coil(t) }), g({ x: k([0, 120], [q(0.4), 120], [q(1.3), 200, 'lin'], [hit, 280, 'lin'], [0.96, 280], [0.961, 120]), y: t => (t < q(0.4) ? 206 + y(t) : t < 0.96 ? Math.min(206 + y(t) * (t < hit ? 1 : 0) + (t < q(1.3) ? 0 : 80 * clamp((t - q(1.3)) / q(1.3)) ** 3), 286) : 206) }, foe({ sx: k([hit, 1], [hit + 0.012, 1.5], [hit + 0.08, 1, 'elastic']), sy: k([q(0.05), 1], [q(0.4), 0.7], [q(0.5), 1.3], [q(1.3), 1], [hit, 1.25], [hit + 0.012, 0.45], [hit + 0.08, 1, 'elastic']) }, 1, C.yellow, 'M-9 22Q0 14 9 22')),
      text('BOING', 38, C.pink, { x: 226, y: 254, r: -8, s: pops(q(0.42), q(1.3), 0.03) }), line(t => `M320 ${(40 + 120 * clamp((t - q(1.3)) / q(1.25))).toFixed(1)}q14 -12 0 -24t0 -24`, C.white, 7, { o: t => (t > q(1.35) && air(t) ? 1 : 0) }), text('BONK', 46, C.pink, { x: 112, y: 116, r: -10, s: pops(hit, q(3.5), 0.02) }),
      ...rep(3, i => star(5, 13, 6, C.orange, { x: t => 280 + 52 * Math.cos(t * 5 * 5 + i * 2.1), y: t => 178 + 13 * Math.sin(t * 5 * 5 + i * 2.1), o: dizzy }))];
  }, C.pink),

  heard('memesfx', 5, C.navy, 1.4, q => {
    const h = q(0.9), z = k([h, 1], [h + 0.02, 1.5, 'out'], [q(2.1), 1.72, 'lin'], [q(2.15), 1]), boomed = on(h, q(2.1)), sad = on(q(2.1), 0.98), wah = beats([2.3, 2.75, 3.2].map(q), q(0.4));
    return [full(t => (boomed(t) ? C.pink : sad(t) ? C.sky : C.yellow)), g({ y: shake(h, q(0.5), 9, 3) }, g({ x: 200, y: 190, s: z }, g({ y: 130 }, portrait({ s: 1.06 }, { top: C.teal, mouth: t => (boomed(t) ? 0.05 : 0), smile: t => (boomed(t) ? 0 : sad(t) ? -0.7 : 0.8), brow: t => (boomed(t) ? -4 : sad(t) ? 16 : 0) }))),
      ...rep(3, i => circ(t => 60 + 240 * clamp((t - h - i * 0.02) / q(0.7)), 'none', { x: 200, y: 160, stroke: C.white, 'stroke-width': 7, o: t => (t > h + i * 0.02 ? 0.8 * (1 - clamp((t - h - i * 0.02) / q(0.7))) : 0) }))),
      g({ x: 200, y: 58, o: boomed }, text('BRO WHAT', 44, C.white, { stroke: C.navy, y: 6 }, 0)), g({ x: 214, y: k([q(2.1), 420], [q(2.3), 282, 'out'], [0.95, 282], [0.99, 420]), r: t => -8 - 5 * wah(t) }, line('M70 14H-30', C.navy, 9), line(t => `M20 -16H${(-60 - 60 * clamp((t - q(2.3)) / q(1.8))).toFixed(1)}V14H-10`, C.orange, 10), path('M10 -21H84Q110 -24 138 -50V26Q110 0 84 -5H10Z', C.orange, { s: t => 1 + 0.1 * wah(t) }), box(14, 24, C.yellow, { x: 26, y: 0, rx: 4 })),
      text('WAH WAH', 34, C.navy, { x: 116, y: 60, r: -7, o: sad })];
  }, C.pink),

  heard('glitchsfx', 3.6, C.night, 0.95, q => {
    const T: [number, number][] = [[0.5, 0.85], [1.3, 1.45], [2, 2.55]], bad = (t: number) => T.some(([a, b]) => t >= q(a) && t < q(b)), step = (t: number, i: number) => { const v = Math.sin(Math.floor(t * 3.6 * 12) * 12.9 + i * 78.2) * 43758.5; return v - Math.floor(v); };
    const face = g({}, full(C.navy2), circ(130, C.pink, { x: 200, y: 150 }), portrait({ x: 200, y: 330, s: 1.38 }, { top: C.yellow }));
    return [face, ...rep(7, i => g({ clip: rect(0, i * 46, 400, 46, '#fff'), o: t => (bad(t) && step(t, i + 20) > 0.25 ? 1 : 0) }, g({ x: t => (bad(t) ? (step(t, i) - 0.5) * 110 : 0) }, face))), ...rep(8, i => rect(0, 0, 40 + ((i * 53) % 110), 7 + (i % 3) * 7, [C.sky, RED, C.white, C.teal][i % 4], { x: t => (bad(t) ? step(t, i + 40) * 330 : 0), y: t => (bad(t) ? step(t, i + 60) * 300 : 0), o: t => (bad(t) ? 0.9 : 0) }))];
  }, C.teal),

  heard('static', 4, C.orange, 1.5, q => {
    const seen: [number, number][] = [[1.7, 2.3], [3.2, 3.9]], clear = (t: number) => (seen.some(([a, b]) => t >= q(a) && t < q(b)) ? 1 : 0), r = random(4), grains = rep(5, () => rep(150, () => `M${Math.round(r() * 230)} ${Math.round(r() * 160)}h${3 + Math.round(r() * 9)}`).join(''));
    const fi = (t: number) => Math.floor(t * 4 * 12) % 5;
    return [full(C.orange), rect(-60, 274, 520, 60, C.navy2), line('M170 40L120 -20M210 40L270 -26', C.navy, 7), box(330, 236, C.navy, { x: 200, y: 156, rx: 26 }), g({ clip: g({}, box(236, 170, '#fff', { x: 168, y: 152, rx: 24 })) }, rect(50, 60, 240, 190, '#3a3f55'), g({ o: clear }, rect(50, 60, 240, 190, C.sky), portrait({ x: 168, y: 240, s: 0.86 }, { top: C.pink, mouth: 0.6 })), g({ o: t => 1 - 0.72 * clear(t) }, ...grains.map((d, i) => line(d, i % 2 ? C.white : '#c9ccd6', 4, { x: 52, y: 70, o: t => (fi(t) === i || fi(t) === (i + 2) % 5 ? 1 : 0), 'stroke-linecap': 'butt' }))), rect(50, 0, 240, 26, C.white, { y: t => 60 + ((t * 5) % 1) * 200, o: 0.25 })),
      circ(18, C.yellow, { x: 326, y: 96 }), rect(-3, -16, 6, 14, C.navy, { x: 326, y: 96, r: t => 120 * clear(t) + 200 * t }), circ(18, C.yellow, { x: 326, y: 150 }), line('M308 192H344M308 206H344M308 220H344', C.navy3, 5), rect(98, 272, 30, 20, C.navy), rect(272, 272, 30, 20, C.navy)];
  }, C.white),

  heard('asmr', 5, C.pink, 1.2, q => {
    const taps = [0.3, 0.55, 0.8, 1.2, 1.45, 1.7], hit = beats(taps.map(q), q(0.16)), a = on(0, q(2.1)), b = on(q(2.1), q(3.6)), c = on(q(3.6), 1.1);
    const tingle = (t: number) => 0.5 + 0.5 * level('asmr')(t);
    return [full(C.pink), circ(150, C.pink2, { x: 200, y: 160, o: 0.5, s: osc(1, 0.05, 2) }), g({ x: 200, y: 156 }, path('M0 -100C-80 -110 -100 -30 -76 20C-62 52 -56 100 -10 102C30 104 24 60 50 34C92 -10 80 -90 0 -100Z', C.skin), line('M34 -34C24 -76 -46 -78 -54 -20C-56 4 -40 18 -30 34M8 -22C-14 -40 -34 -14 -18 8C-8 22 -14 36 -20 44', C.skin2, 11)),
      ...[-1, 1].map(s => line(rep(4, i => `M${200 + s * (106 + i * 22)} ${116 + (i % 2) * 34}q${s * 12} 14 0 28t0 28`).join(''), C.white, 6, { o: tingle })),
      g({ o: a, x: 302, y: t => 190 + 0 * t }, box(92, 54, C.orange, { rx: 8, y: 52 }), line('M-34 44Q0 54 34 42M-32 62Q4 54 36 64', '#c96a22', 4), g({ y: t => -30 + 46 * hit(t), r: 18 }, line('M0 -60V-4', C.skin2, 24), box(15, 18, C.white, { y: 0, rx: 7 }))),
      g({ o: b, x: 306, y: 200 }, path(t => { const w = 8 * Math.sin(t * 160); return `M${(-50 + w).toFixed(1)} -40L-10 ${(-52 - w).toFixed(1)}L${(34 + w).toFixed(1)} -38L${(52 - w).toFixed(1)} 6L${(30 + w).toFixed(1)} 44L-14 ${(50 + w).toFixed(1)}L${(-52 - w).toFixed(1)} 20Z`; }, C.yellow), line('M-40 -30L-8 -4L30 -30M-8 -4L-34 26M-8 -4L34 30', C.orange, 5)),
      g({ o: c, x: t => 290 + 26 * Math.sin((t - q(3.6)) * 5 * 6), y: 176, r: 24 }, rect(-7, 10, 14, 96, C.navy, { rx: 6 }), path('M-26 14Q-34 -40 0 -58Q34 -40 26 14Z', C.cream), line('M-12 6V-30M0 6V-42M12 6V-30', C.orange, 3))];
  }, C.white),

  heard('spatial', 4, C.navy, 0.9, () => {
    const a = (t: number) => -Math.PI / 2 + t * TAU, X = (t: number) => 200 + 142 * Math.cos(a(t)), Y = (t: number) => 162 + 112 * Math.sin(a(t)), side = (s: number) => (t: number) => clamp(0.15 + 0.85 * (0.5 + 0.5 * s * Math.cos(a(t))));
    return [full(C.navy), oval(142, 112, 'none', { x: 200, y: 162, stroke: C.navy3, 'stroke-width': 5, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' }), ...[-1, 1].flatMap(s => rep(3, i => line(`M${200 + s * (72 + i * 17)} ${142 - i * 7}Q${200 + s * (86 + i * 19)} 162 ${200 + s * (72 + i * 17)} ${182 + i * 7}`, s < 0 ? C.pink : C.teal, 7, { o: t => clamp(side(s)(t) * 3.4 - i * 0.9) }))),
      oval(52, 60, C.orange, { x: 200, y: 162 }), oval(46, 50, C.navy2, { x: 200, y: 170 }), path('M188 104Q200 84 212 104Z', C.skin), box(20, 46, C.pink, { x: 146, y: 162, rx: 9 }), box(20, 46, C.teal, { x: 254, y: 162, rx: 9 }), line('M146 140Q200 70 254 140', C.white, 8), text('L', 28, C.pink, { x: 30, y: 300 }), text('R', 28, C.teal, { x: 370, y: 300 }),
      g({ x: X, y: Y, r: t => (a(t) * 180) / Math.PI + 90 }, oval(11, 17, C.white, { x: -4, y: -17, r: 14, sy: t => 0.7 + 0.3 * Math.sin(t * 260), o: 0.85 }), oval(11, 17, C.white, { x: 9, y: -17, r: 34, sy: t => 0.7 + 0.3 * Math.cos(t * 260), o: 0.85 }), oval(21, 14, C.yellow), line('M-6 -12V12M5 -12V12', C.navy, 6), circ(9, C.navy, { x: 19 }))];
  }, C.yellow),

  heard('breath', 5, C.navy2, 3, q => {
    const air = k([q(0.3), 0], [q(1.9), 1, 'sine'], [q(2.4), 1], [q(4.4), 0, 'sine']), out = on(q(2.4), q(4.5));
    return [full(C.navy2), ...rep(6, i => circ(3, C.white, { x: 40 + i * 66, y: t => ((t + i * 0.31) % 1) * 330 })), g({ x: 150, y: 330 }, g({ sx: t => 1 + 0.1 * air(t), sy: t => 1 + 0.07 * air(t) }, path('M-120 20Q-128 -86 -46 -98H40Q118 -86 112 20Z', C.pink), g({ y: -36, s: t => 0.7 + 0.5 * air(t) }, oval(17, 32, C.pink2, { x: -22, r: 10 }), oval(17, 32, C.pink2, { x: 22, r: -10 }))),
      g({ y: t => -8 * air(t), r: t => -4 * air(t) }, rect(-20, -128, 38, 40, C.skin2, { rx: 10 }), path('M-60 -178C-60 -250 52 -254 56 -190L74 -162Q76 -154 62 -152V-138Q62 -112 22 -112Q-52 -112 -60 -178Z', C.skin), path('M-68 -160C-82 -268 62 -274 60 -200Q22 -216 -4 -200Q-8 -160 -32 -134Q-62 -134 -68 -160Z', C.navy), line('M22 -178H38', C.navy, 5), oval(8, t => 3 + 5 * (out(t) ? 1 : 0), C.navy, { x: 56, y: -134 }))),
      ...rep(7, i => { const a = 2.45 + i * 0.22, u = (t: number) => clamp((t - q(a)) / q(1.3)); return circ(t => 9 + 34 * u(t), C.white, { x: t => 218 + 150 * u(t), y: t => 186 + (i % 3 - 1) * 18 * u(t) - 20 * u(t), o: t => (t > q(a) ? 0.6 * (1 - u(t)) : 0) }); }),
      ...rep(3, i => line('M0 0H-34', C.sky, 6, { x: t => lerp(360, 236, ((t * 5 - 0.3) / 0.8 + i / 3) % 1), y: 178 + i * 20, o: t => (t > q(0.3) && t < q(1.8) ? 0.8 : 0) }))];
  }, C.sky),

  heard('silencecut', 4, C.pink, 1.9, q => {
    const cut = q(1.7), beat = (t: number) => Math.exp(-((t * 4) % 0.425) * 8);
    const club = g({}, full(C.pink), ...rep(4, i => poly([[0, 0], [-70, 420], [70, 420]], [C.yellow, C.teal, C.orange, C.sky][i], { x: 50 + i * 100, y: -20, r: t => 24 * Math.sin(t * 24 + i * 2), o: 0.55 })), ...rep(6, i => person({ x: 20 + i * 74, y: t => 330 - 24 * beat(t + i * 0.01), s: 1.08 }, { armL: t => -140 + 26 * Math.sin(t * 60 + i), armR: t => 140 + 26 * Math.sin(t * 60 + i) }, { top: C.navy, legs: C.navy, skin: C.navy2, hair: C.navy, face: false })), text('LOUD', 78, C.white, { x: 200, y: 122, s: t => 1 + 0.16 * beat(t) }));
    return [cuts([[0, club], [cut, g({}, full('#e9f4fb'), path('M-60 214Q120 196 240 212T460 206V340H-60Z', C.white), person({ x: 252, y: 236, s: 0.36 }, {}, { top: C.pink }), path('M252 238L330 262', 'none', { stroke: '#cfdcea', 'stroke-width': 7 }), ...rep(8, i => circ(2.4, '#c3d2e2', { x: 26 + i * 52, y: t => ((t * 1.4 + i * 0.37) % 1) * 200 })))]])];
  }, C.pink),

  heard('voiceover', 5, C.teal, 2.6, q => {
    const talk = lips('voiceover', q(0.4), q(4.3)), grow = (i: number) => k([q(0.5 + i * 0.35), 0], [q(1 + i * 0.35), 1, 'back'], [q(3.6 + i * 0.07), 1], [q(3.8 + i * 0.07), 0, 'in'], [1, 0]);
    return [rect(12, 12, 376, 214, C.sky, { rx: 14 }), g({ clip: rect(12, 12, 376, 214, '#fff', { rx: 14 }) }, circ(26, C.yellow, { x: 330, y: 54 }), rect(0, 170, 400, 80, '#8ed08f'), ...rep(6, i => g({ x: 46 + i * 62, y: 184 + (i % 2) * 14, s: grow(i) }, block(12, 46, C.navy2), poly([[0, -120], [32, -36], [-32, -36]], '#1f7a5c'))), ...rep(6, i => tower(50, 84 + ((i * 31) % 50), C.navy3, C.yellow, { x: 44 + i * 63, y: 206, sy: k([q(3.7 + i * 0.07), 0], [q(4 + i * 0.07), 1, 'back'], [0.97, 1], [1, 0]) }))),
      box(300, 32, C.navy, { x: 200, y: 200, rx: 8, o: on(q(0.4), q(4.4)) }), text('All of this was once a forest.', 18, C.white, { x: 200, y: 206, o: on(q(0.4), q(4.4)) }, 0, 'body'), rect(-60, 238, 520, 90, C.pink), g({ x: 116, y: 344, s: 0.62 }, portrait({}, { mouth: talk, top: C.cream, look: 8 }), phones({ y: -130 }, C.navy)), g({ x: 196, y: 288, s: 0.62 }, mic({}, C.navy, C.yellow)), ...rep(3, i => line(`M${230 + i * 16} ${272 - i * 7}Q${242 + i * 18} 282 ${230 + i * 16} ${292 + i * 7}`, C.white, 6, { o: t => clamp(talk(t) * 3 - i * 0.6) }))];
  }, C.yellow),

  heard('aivoice', 4.6, C.sky, 2.6, q => {
    const go = q(1.4), f = level('aivoice'), txt = 'Hello, I am typed.';
    return [full(C.sky), box(330, 82, C.white, { x: 200, y: 62, rx: 16, stroke: C.navy, 'stroke-width': 5 }), ...[0, 1, 2, 3, 4, 5].map(i => text(txt.slice(0, [3, 6, 9, 12, 15, 18][i]), 30, C.navy, { x: 200, y: 73, o: on(q(0.15 + i * 0.17), i === 5 ? 0.97 : q(0.32 + i * 0.17)) }, 0, 'body')),
      line('M200 106V140', C.navy, 6, { 'stroke-dasharray': '3 11' }), g({ x: 200, y: 222 }, ...rep(4, i => line(`M${-93} ${-42 + i * 28}H-66M66 ${-42 + i * 28}H93M${-42 + i * 28} -93V-66M${-42 + i * 28} 66V93`, C.navy, 7)), box(140, 140, C.navy, { rx: 22 }), circ(t => 34 + 14 * (t > go ? f(t) : 0), C.pink), ...rep(5, i => rect(-4, -20, 8, 40, C.white, { x: -26 + i * 13, rx: 4, sy: t => (t > go && t < q(4) ? 0.2 + 1.1 * f(clamp(t - i * 0.004)) * (0.6 + 0.4 * Math.sin(i * 2 + t * 70)) : 0.2) }))),
      ...[-1, 1].flatMap(s => rep(3, i => line(`M${200 + s * (116 + i * 22)} ${196 - i * 10}Q${200 + s * (134 + i * 24)} 222 ${200 + s * (116 + i * 22)} ${248 + i * 10}`, C.pink, 8, { o: t => (t > go ? clamp(f(t) * 3 - i * 0.6) : 0) })))];
  }, C.pink),

  heard('robotvoice', 4.6, C.yellow, 3, q => {
    const a = lips('robotvoice', q(0.2), q(1.7)), b = lips('robotvoice', q(2.1), q(4.2)), sw = k([q(1.8), 0], [q(2), 1, 'io'], [0.95, 1], [0.995, 0, 'io']);
    return [full(C.yellow), g({ clip: rect(-60, -60, t => 480 * (1 - sw(t)) + 0.1, 400, '#fff') }, full(C.pink), portrait({ x: 200, y: 330, s: 1.46 }, { mouth: a, top: C.teal })), g({ clip: rect(0, -60, 480, 400, '#fff', { x: t => 420 - 480 * sw(t) }) }, full(C.teal), path('M66 330Q66 262 128 254H272Q334 262 334 330Z', C.navy3), rect(172, 222, 56, 40, C.navy), line('M200 60V24', C.navy, 8), circ(11, C.pink, { x: 200, y: 20, s: t => 1 + 0.5 * b(t) }), box(176, 168, C.navy3, { x: 200, y: 146, rx: 26 }), box(20, 52, C.navy, { x: 104, y: 146, rx: 8 }), box(20, 52, C.navy, { x: 296, y: 146, rx: 8 }), box(138, 52, C.night, { x: 200, y: 118, rx: 18 }), circ(15, C.yellow, { x: 166, y: 118 }), circ(15, C.yellow, { x: 234, y: 118 }), box(116, 38, C.night, { x: 200, y: 190, rx: 8 }), ...rep(8, i => rect(-5, -14, 10, 28, C.pink, { x: 151 + i * 14, y: 190, rx: 2, sy: t => 0.12 + Math.round(clamp(b(t) * (0.6 + 0.5 * Math.sin(i * 2.6 + Math.floor(t * 60)))) * 4) / 4 }))),
      rect(-4, -60, 8, 400, C.white, { x: t => 420 - 480 * sw(t) })];
  }, C.pink),

  heard('swish', 3, C.pink, 0.75, q => {
    const T = [0.55, 1.35, 2.15].map(q), cols = [C.yellow, C.teal, C.orange, C.yellow];
    return [full(C.pink), ...rep(4, i => { const inn = i ? T[i - 1] : -1, out = T[i] ?? 2; return g({ x: k([inn, i ? 560 : 200], [inn + q(0.22), 200, 'out'], [out - 0.01, 200], [out + q(0.2), -180, 'in']), y: 164, r: k([inn, i ? 16 : 0], [inn + q(0.25), 0, 'back'], [out - 0.01, 0], [out + q(0.2), -18]) }, box(170, 214, C.white, { rx: 18 }), box(142, 132, cols[i], { y: -28, rx: 10 }), [star(5, 42, 20, C.white, { y: -26 }), path(HEART, C.white, { y: -30 }), circ(36, C.white, { y: -28 }), star(5, 42, 20, C.white, { y: -26 })][i], rect(-66, 56, 100, 12, C.navy, { rx: 6 }), rect(-66, 78, 66, 10, '#c9ccd6', { rx: 5 })); }),
      ...T.flatMap(a => rep(3, i => line('M0 0H110', C.white, 6, { x: k([a, 330], [a + q(0.3), -120, 'out']), y: 96 + i * 66, o: t => (t > a && t < a + q(0.3) ? 0.8 : 0) }))), finger(t => { let x = 262; for (const a of T) x = Math.min(x, k([a - 0.02, 262], [a + 0.05, 130, 'out'], [a + 0.12, 262, 'io'])(t)); return x; }, 246, beats(T.map(a => a - 0.02), 0.12))];
  }, C.white, C.navy),

  heard('swoosh', 3.2, C.sky, 1.55, q => {
    const x = k([q(0.7), -360], [q(1.6), 200, 'in'], [q(2.4), 800, 'out']), near = (t: number) => Math.exp(-(((t - q(1.6)) / q(0.42)) ** 2)), sh = (t: number) => near(t) * 9 * Math.sin(t * 160);
    return [full(C.sky), g({ y: sh }, path('M-60 260Q80 220 200 252T460 236V340H-60Z', C.teal), ...rep(5, i => g({ x: 30 + i * 86, y: 272, r: t => 26 * near(t) }, rect(-4, -34, 8, 40, C.navy2), circ(26, '#1f9f8e', { y: -52 }))), person({ x: 200, y: 316, s: 0.62, r: t => 18 * near(t) }, { armL: t => -10 - 120 * near(t), armR: t => 10 + 120 * near(t) }, { top: C.pink })),
      // A whale-sized airship, over in a second.
      g({ x, y: 128, s: t => 1 + 0.25 * near(t) }, ...rep(5, i => line('M0 0H-190', C.white, 9, { x: -170 - i * 14, y: -60 + i * 32, o: 0.85 })), path('M-220 0L-286 -66H-226L-176 -30ZM-220 0L-286 66H-226L-176 30Z', C.navy), oval(212, 84, C.pink), oval(212, 40, C.pink2, { y: 0 }), rect(-60, 76, 130, 34, C.navy, { rx: 12 }), ...rep(4, i => circ(8, C.yellow, { x: -38 + i * 30, y: 92 })))];
  }, C.pink),

  heard('transitionsfx', 3.6, C.yellow, 1.55, q => {
    const a = q(1.1), b = q(1.75), u = k([a, 0], [b, 1, 'io']), blur = (t: number): number => 22 * Math.sin(clamp((t - a) / (b - a)) * Math.PI), hit = beats([b - 0.02], q(0.35));
    const at = (o: number) => ({ x: (t: number) => o - 520 * u(t) * (t < 0.985 ? 1 : 0), blur: [blur, 0] as [typeof blur, number] });
    return [g({}, g(at(0), full(C.yellow), rect(-60, 248, 520, 90, C.teal), g({ x: 130, y: 254, s: 1.3 }, block(92, 66, C.cream), path('M-58 -62L0 -112L58 -62Z', C.pink)), person({ x: 292, y: 294, s: 0.95 }, { armR: 150 }, { top: C.pink })), g(at(520), full(C.navy), ...rep(5, i => tower(66, 120 + ((i * 53) % 90), i % 2 ? C.navy2 : C.navy3, C.yellow, { x: 36 + i * 82, y: 270 })), rect(-60, 262, 520, 80, C.pink), car({ x: 206, y: 312, s: t => 1 + 0.16 * hit(t) }, C.orange))),
      ...rep(6, i => line('M0 0H220', C.white, 6, { x: k([a, 420], [b, -300]), y: 34 + i * 48, o: t => (t > a && t < b ? 0.9 : 0) })), tag('WHOOSH + HIT', 200, 40, t => (t > a && t < q(2.9) ? 1 : 0), 200, C.night, C.yellow, 20)];
  }, C.yellow),

  heard('textsfx', 4, C.orange, 3, q => {
    const T = [0.4, 1.1, 1.8, 2.5].map(q), end = [0.93, 0.98] as const, off = (v: Num1) => v;
    return [full(C.orange), g({ x: 116, y: 92, s: k([T[0], 0], [T[0] + 0.03, 1.3, 'out'], [T[0] + 0.07, 1, 'io'], [end[0], 1], [end[1], 0]) }, text('POP', 66, C.white)), ...rings(116, 70, [T[0]], C.yellow, 110, q(0.35), 9, 40),
      g({ x: k([T[1], 640], [T[1] + 0.07, 276, 'out'], [end[0], 276], [end[1], 640]), y: 158, kx: k([T[1], -26], [T[1] + 0.05, -20], [T[1] + 0.1, 0, 'back']) }, text('SWIPE', 58, C.navy)), ...rep(3, i => line('M0 0H90', C.white, 6, { x: k([T[1], 420], [T[1] + 0.09, 40, 'out']), y: 118 + i * 20, o: on(T[1], T[1] + 0.09) })),
      ...'CLICK'.split('').map((c, i) => text(c, 46, C.navy, { x: 56 + i * 34, y: 226, o: on(T[2] + q(i * 0.1), 0.955) }, 0, 'mono')), rect(0, 192, 5, 40, C.white, { x: t => 40 + 34 * clamp(Math.floor((t - T[2]) / q(0.1)) + 1, 0, 5), o: on(T[2], q(2.5)) }),
      g({ x: 268, y: k([T[3], -80], [T[3] + 0.04, 288, 'in'], [end[0], 288], [end[1], -80]), sy: k([T[3] + 0.04, 0.6], [T[3] + 0.12, 1, 'elastic']) }, text(off('THUD!'), 66, C.pink, { stroke: C.navy }))];
  }, C.yellow),

  heard('logosting', 3.6, C.navy, 1.7, q => {
    const h = q(1.2), u = k([q(0.3), 0], [h, 1, 'in']), done = k([h, 0], [h + 0.05, 1, 'back'], [0.93, 1], [0.98, 0, 'in']);
    return [full(C.navy), ...rep(8, i => { const a = (i / 8) * TAU; return line('M0 0H70', [C.yellow, C.pink, C.teal, C.orange][i % 4], 12, { x: t => 200 + Math.cos(a + 3 * (1 - u(t))) * 260 * (1 - u(t)), y: t => 160 + Math.sin(a + 3 * (1 - u(t))) * 260 * (1 - u(t)), r: t => ((a + 3 * (1 - u(t))) * 180) / Math.PI + 70, o: t => (t > q(0.3) && t < h ? 1 : 0) }); }),
      ...rings(200, 150, [h], C.white, 260, q(0.6), 16, 60), g({ x: 200, y: 140, s: done }, circ(78, C.yellow), path('M-34 34L0 -44L34 34L0 14Z', C.navy)), g({ clip: rect(60, 230, t => 280 * k([h + 0.06, 0], [h + 0.18, 1, 'out'], [0.93, 1], [0.97, 0])(t), 70, '#fff') }, text('NORTHBIRD', 40, C.white, { x: 200, y: 274 })),
      ...rep(12, i => star(4, 11, 3, C.cream, { x: 200 + Math.cos(i * 2.4) * (100 + (i % 4) * 22), y: 144 + Math.sin(i * 2.4) * (84 + (i % 3) * 20), s: k([h + 0.04 + i * 0.02, 0], [h + 0.08 + i * 0.02, 1, 'out'], [h + 0.17 + i * 0.02, 0, 'in']) }))];
  }, C.yellow),

  heard('punchsfx', 3, C.yellow, 1.03, q => {
    const h = q(0.95), s = shake(h, q(0.5), 13, 2), fly = k([h, 0], [h + 0.1, 1, 'out'], [q(2), 1], [q(2.5), 0, 'io']);
    return [g({ x: s, y: t => s(t) * 0.4 }, full(C.yellow), rect(-60, 270, 520, 60, C.orange), person({ x: t => 272 + 30 * fly(t), y: 292, s: 1.42, r: t => 20 * fly(t) }, { armL: t => -30 - 60 * fly(t), armR: t => 30 + 60 * fly(t), legR: t => 14 + 20 * fly(t), turn: -6 }, { top: C.teal }),
      person({ x: k([0, 96], [q(0.7), 74, 'io'], [h, 136, 'in'], [q(1.6), 136], [q(2.4), 96]), y: 292, s: 1.42 }, { armR: k([0, 40], [q(0.7), -40, 'io'], [h, 92, 'in'], [q(1.5), 92], [q(2.2), 40]), elbowR: k([0, 90], [q(0.7), 120], [h, 0, 'in'], [q(1.5), 0], [q(2.2), 90]), armL: 30, elbowL: 100, legL: -22, legR: 22, turn: 8 }, { top: C.pink }), star(9, 74, 34, C.white, { x: 246, y: 118, s: k([h, 0], [h + 0.02, 1.2, 'out'], [h + 0.1, 0, 'in']), r: 12 }), burst(246, 118, h, C.pink, 10, 120, q(0.4))),
      ...['THUD', 'SLAP', 'CRUNCH'].map((w, i) => tag(w, 76 + i * 118, 30, k([h + i * 0.015, 0], [h + i * 0.015 + 0.02, 1], [q(2.4), 1], [q(2.6), 0]), 108, C.navy, [C.yellow, C.pink, C.sky][i], 20))];
  }, C.pink),

  heard('bodyfall', 3.4, C.sky, 1.1, q => {
    const h = q(1.15), h2 = q(1.32), y = shake(h, q(0.4), 7, 8);
    return [full(C.sky), g({ y }, rect(-60, 0, 520, 24, C.navy3), box(110, 130, C.navy2, { x: 330, y: 110, rx: 6 }), box(90, 110, C.yellow, { x: 330, y: 110, rx: 3 }), rect(-60, 262, 520, 80, C.orange), ...rep(4, i => line(`M${-20 + i * 120} 262L${-60 + i * 130} 330`, '#d96a24', 5)), g({ x: k([0, 130], [q(0.85), 130], [h, 118]), y: k([0, 272], [q(0.9), 272], [h, 282, 'in'], [q(2.8), 282], [q(3.2), 272]), r: k([0, 0], [q(0.5), 0], [h, 84, 'in'], [h + 0.03, 78, 'out'], [h2, 86, 'in'], [q(2.7), 86], [q(3.2), 0, 'io']) }, person({ s: 1.35 }, { armL: k([q(0.5), -8], [q(0.8), -120], [h, -150], [h2, -110], [q(2.7), -110], [q(3.2), -8]), armR: k([q(0.5), 8], [q(0.8), 110], [h, 130], [h2, 60], [q(2.7), 60], [q(3.2), 8]), legL: k([h, 0], [h + 0.03, -26], [h2, 0]), legR: k([h, 0], [h + 0.03, 20], [h2, 0]) }, { top: C.pink })), puff(150, 280, h, -1, C.cream, 7), puff(300, 280, h, 1, C.cream, 7)), text('THUMP', 46, C.navy, { x: 134, y: 82, r: -5, s: pops(h, q(2.3), 0.03) })];
  }, C.orange),

  heard('glassbreak', 3.4, C.orange, 1.2, q => {
    const h = q(0.8), r = random(9), pts: [number, number][] = []; for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU; pts.push([Math.cos(a), Math.sin(a)]); }
    const edge = (x: number, y: number): [number, number] => { const m = Math.min(130 / Math.abs(x || 1e-3), 116 / Math.abs(y || 1e-3)); return [x * m, y * m]; };
    const shards = pts.flatMap((p, i) => { const n = pts[(i + 1) % 15], a = edge(...p), b = edge(...n), f = 0.4 + r() * 0.15, m1: [number, number] = [a[0] * f, a[1] * f], m2: [number, number] = [b[0] * f, b[1] * f]; return [[[0, 0], m1, m2], [m1, a, b, m2]] as [number, number][][]; });
    return [full(C.orange), rect(-60, 296, 520, 40, C.navy2), box(296, 268, C.white, { x: 200, y: 152, rx: 10 }), box(264, 236, '#5b7fd6', { x: 200, y: 152 }), circ(24, C.yellow, { x: 280, y: 92 }), g({ x: 200, y: 152, o: t => (t < h || t > 0.97 ? 1 : 0) }, box(264, 236, C.sky, { o: 0.75 }), line('M-90 40L-10 -80M-60 70L40 -80', C.white, 9, { o: 0.8 })),
      ...shards.map((s, i) => { const cx = s.reduce((v, p) => v + p[0], 0) / s.length, cy = s.reduce((v, p) => v + p[1], 0) / s.length, d = i % 2 ? 0.03 : 0, spin = (r() - 0.5) * 500; return g({ x: t => 200 + cx * (1 + 0.9 * clamp((t - h - d) / 0.3)), y: t => { const u = Math.max(0, t - h - d); return Math.min(152 + cy + 60 * u + 1700 * u * u, 372); }, r: t => spin * Math.max(0, t - h - d), o: on(h, 0.97) }, poly(s.map(([a, b]) => [(a - cx) * 0.95, (b - cy) * 0.95]), i % 3 ? C.sky : C.white, { o: 0.9 })); }),
      g({ x: k([0, 120], [h, 200, 'lin'], [q(1.6), 290, 'lin']), y: k([0, 470], [h, 152, 'out'], [q(1.5), 330, 'in']), s: k([0, 1.7], [h, 1, 'lin'], [q(1.5), 0.7]), r: t => t * 900, o: on(0, q(1.6)) }, circ(27, C.pink), line('M-26 -6Q0 10 26 -6M-20 -18Q0 -4 20 -18', C.white, 4)), star(11, 70, 28, C.white, { x: 200, y: 152, s: k([h - 0.005, 0], [h + 0.01, 1.2], [h + 0.06, 0]) })];
  }, C.sky),

  heard('debrissfx', 4.4, C.yellow, 1.6, q => {
    const h = q(0.5), sh = shake(h, q(0.5), 9, 5);
    return [full(C.yellow), g({ y: sh }, rect(-60, 270, 520, 70, C.navy2), rect(236, 60, 200, 212, C.pink), ...rep(6, i => line(`M236 ${82 + i * 34}H436M${264 + (i % 2) * 34} ${48 + i * 34}V${82 + i * 34}M${332 + (i % 2) * 34} ${48 + i * 34}V${82 + i * 34}`, C.pink2, 4)), path('M190 60L262 60L246 96L274 130L240 166L270 204L250 236L262 272H190Z', C.yellow), rect(60, 60, 176, 212, C.pink, { o: t => (t < h || t > 0.965 ? 1 : 0) }), g({ o: t => (t < h || t > 0.965 ? 1 : 0) }, ...rep(6, i => line(`M60 ${82 + i * 34}H236M${100 + (i % 2) * 34} ${48 + i * 34}V${82 + i * 34}M${168 + (i % 2) * 34} ${48 + i * 34}V${82 + i * 34}`, C.pink2, 4))),
      ...rep(7, i => { const u = (t: number) => clamp((t - h) / q(2.2)); return circ(t => 40 + 60 * u(t), C.cream, { x: t => 150 + (i - 3) * 50 * (0.5 + u(t)), y: t => 200 - (i % 3) * 40 - 40 * u(t), o: t => (t > h ? 0.9 * (1 - u(t)) : 0) }); }), ...chunks(150, 170, h, 26, 276, [C.pink, C.pink2, C.navy3, C.orange], 12, 170), ...rep(12, i => circ(3 + (i % 3), [C.pink, C.navy3, C.orange][i % 3], { x: k([q(1.2 + i * 0.2), 246 - (i % 4) * 6], [q(1.8 + i * 0.2), 190 - ((i * 37) % 120), 'out']), y: k([q(1.2 + i * 0.2), 96], [q(1.5 + i * 0.2), 268, 'in'], [q(1.6 + i * 0.2), 250, 'out'], [q(1.7 + i * 0.2), 268, 'in']), o: on(q(1.2 + i * 0.2), 0.96) })))];
  }, C.yellow),

  heard('explosionsfx', 4.6, C.sky, 1.1, q => {
    const h = q(0.6), sh = shake(h, q(1.2), 14, 3), st: [number, string, number][] = [[0.6, 'CRACK', 0.95], [0.95, 'BOOM', 1.7], [1.7, 'FIRE', 2.9], [2.9, 'DEBRIS', 4.3]];
    return [g({ x: sh, y: t => sh(t) * 0.7 }, full(t => mix(C.sky, C.navy2, k([h, 0], [h + 0.02, 1], [0.93, 1], [1, 0])(t))), rect(-60, 262, 520, 80, C.navy), g({ o: t => (t < h || t > 0.97 ? 1 : 0) }, box(74, 90, RED, { x: 200, y: 218, rx: 10 }), rect(163, 196, 74, 12, C.white), rect(163, 226, 74, 12, C.white), line('M200 172Q206 150 224 152', C.navy, 6), star(6, 15, 6, C.yellow, { x: 226, y: 150, r: t => t * 900, s: t => 1 + 0.3 * Math.sin(t * 200) })),
      ...rep(9, i => { const a = (i / 9) * TAU, u = k([h, 0], [h + 0.09, 1, 'out']); return g({ x: t => 200 + Math.cos(a) * 88 * u(t), y: t => 176 + Math.sin(a) * 62 * u(t) - 60 * clamp((t - h - 0.1) / 0.5) }, circ(k([h, 0], [h + 0.09, 74, 'out'], [q(4), 88]), t => mix(C.orange, C.navy3, clamp((t - q(1.7)) / q(1))), { o: k([q(2.8), 1], [q(4), 0]) })); }), circ(k([h, 0], [h + 0.07, 104, 'out'], [q(1.9), 70], [q(2.7), 0, 'in']), C.yellow, { x: 200, y: 182 }), circ(k([h, 0], [h + 0.05, 74, 'out'], [q(1.5), 0, 'in']), C.white, { x: 200, y: 186 }), g({ o: k([q(1.3), 0], [q(1.7), 1], [q(3), 1], [q(3.8), 0]) }, fire(220, 110, { x: 200, y: 268 }, 12)), ...chunks(200, 190, h, 18, 276, [C.navy3, C.orange, RED], 7, 200)),
      ...st.map(([a, w, b]) => tag(w, 200, 34, on(q(a), q(b)), 150, C.night, C.yellow, 26))];
  }, C.orange),

  heard('gunshotsfx', 4.4, C.navy2, 2.6, q => {
    // The same shot in two places. In the small room it stops short; in the canyon it comes back.
    const A = q(0.5), B = q(2.2), cut = q(1.7), shot = (h: number) => k([h - 0.01, 0], [h, -26], [h + 0.07, 0, 'back']), flash = (h: number, x: number, y: number) => star(8, 46, 18, C.yellow, { x, y, s: k([h - 0.004, 0], [h, 1.3], [h + 0.03, 0]) }), can = (x: number, y: number, h: number) => g({ x: k([h, x], [h + 0.2, x + 90, 'lin']), y: t => y + hop(h, h + 0.14, 60)(t) + 0, r: t => 700 * clamp((t - h) / 0.2) }, box(26, 40, C.pink, { rx: 4 }), rect(-13, -6, 26, 10, C.white));
    const small = g({}, full(C.orange), path('M0 0L70 50V250L0 322ZM400 0L330 50V250L400 322Z', '#d96a24'), rect(70, 50, 260, 200, '#ffa468'), path('M0 322L70 250H330L400 322Z', C.navy2), rect(240, 210, 96, 14, C.navy), can(286, 190, A), flash(A, 172, 170), g({ x: shot(A) }, gun({ x: 104, y: 186, s: 0.9 }, C.navy)), ...rings(180, 170, [A], C.white, 90, q(0.3), 8, 20), tag('SMALL ROOM', 200, 288, 1, 180, C.night, C.yellow, 20));
    const wide = g({}, full(C.sky), circ(28, C.yellow, { x: 200, y: 56 }), path('M-60 40L60 60L84 130L50 180L110 330H-60ZM460 30L330 54L312 126L352 180L296 330H460Z', C.orange), path('M-60 120L30 140L64 220L70 330H-60ZM460 110L372 140L340 230L330 330H460Z', '#d96a24'), rect(-60, 286, 520, 50, C.navy2), rect(232, 236, 80, 12, C.navy), can(272, 216, B), flash(B, 168, 196), g({ x: shot(B) }, gun({ x: 104, y: 212, s: 0.8 }, C.navy)), ...rep(4, i => circ(t => 20 + 250 * clamp((t - B - q(0.42 * i)) / q(0.7)), 'none', { x: i % 2 ? 60 : i ? 340 : 170, y: i ? 110 : 190, stroke: C.white, 'stroke-width': 8 - i * 1.4, o: t => (t > B + q(0.42 * i) ? 1 - clamp((t - B - q(0.42 * i)) / q(0.7)) : 0) })), tag('CANYON', 200, 290, 1, 130, C.night, C.yellow, 20));
    return [cuts([[0, small], [cut, wide]])];
  }, C.yellow),

  heard('swordsfx', 3.8, C.teal, 1.5, q => {
    const draw = k([q(0.3), 0], [q(0.8), 1, 'out'], [0.95, 1], [1, 0]), T = [1.45, 2.1, 2.9].map(q), a = k([q(0.3), 60], [q(0.8), 20, 'out'], [q(1.2), -40, 'io'], [T[0], 58, 'in'], [q(1.8), -30, 'io'], [T[1], 50, 'in'], [q(2.6), -46, 'io'], [T[2], 60, 'in'], [q(3.4), 60], [1, 60]), sl = k([T[2], 0], [q(3.4), 1, 'io']);
    const blade = (c: string) => g({}, path('M-9 0L-9 -150L0 -174L9 -150V0Z', C.white), path('M0 0V-174L9 -150V0Z', '#c9d5e6'), rect(-28, -4, 56, 12, c, { rx: 5 }), rect(-6, 6, 12, 38, C.navy, { rx: 4 }), circ(9, c, { y: 48 }));
    return [full(C.teal), circ(130, C.sky, { x: 200, y: 150 }), g({ x: 96, y: 262, r: a }, blade(C.pink)), g({ x: 304, y: 262, r: t => -a(t) + 4 * sl(t) }, blade(C.orange)), ...T.map((h, i) => g({ x: 200, y: 172 - i * 12 }, star(10, 58, 16, C.yellow, { s: k([h - 0.005, 0], [h + 0.01, 1.2], [h + 0.07, 0]) }), burst(0, 0, h, C.white, 12, 110, q(0.4)))),
      ...rep(8, i => circ(4, C.yellow, { x: t => 200 + ((i * 29) % 60) - 30 + (i - 4) * 90 * clamp((t - T[2]) / 0.16), y: t => 150 + 500 * clamp((t - T[2]) / 0.16) ** 2 * 0.3, o: on(T[2], T[2] + 0.16) })), line('M60 110Q200 -10 340 110', C.white, 8, { o: beats([q(1.3), q(1.95), q(2.75)], q(0.2)) }), text('CLANG', 44, C.navy, { x: 200, y: 46, s: pops(T[0], q(3.5), 0.03), o: draw })];
  }, C.white),

  heard('magicsfx', 4.2, C.navy, 2.2, q => {
    const h = q(1.7), a = (t: number) => -40 + 60 * k([q(0.2), 0], [h, 1, 'io'], [0.94, 1], [1, 0])(t), tip = (t: number): [number, number] => [110 + 120 * Math.sin((a(t) * Math.PI) / 180), 292 - 120 * Math.cos((a(t) * Math.PI) / 180)], P = rep(22, i => { const b = q(0.35) + (i / 22) * (h - q(0.35)); return [b, ...tip(b)] as [number, number, number]; }), open = k([h, 0], [h + 0.07, 1, 'back'], [0.93, 1], [0.98, 0]);
    return [full(C.navy), circ(120, C.navy2, { x: 282, y: 150, s: t => 1 + 0.16 * open(t) }), ...P.map(([b, x, y], i) => star(4, 12 + (i % 3) * 4, 4, [C.yellow, C.pink, C.sky][i % 3], { x: t => x + (i % 5 - 2) * 14 * clamp((t - b) / 0.3), y: t => y + 50 * clamp((t - b) / 0.3), s: k([b, 0], [b + 0.03, 1, 'out'], [b + 0.28, 0, 'in']) })), g({ x: 110, y: 292, r: a }, rect(-7, -120, 14, 150, C.orange, { rx: 6 }), rect(-7, -120, 14, 22, C.white, { rx: 6 }), star(5, 25, 11, C.yellow, { y: -128, s: t => 1 + 0.4 * level('magicsfx')(t) })),
      // A pumpkin becomes a carriage-sized flower.
      ...rings(282, 176, [h], C.yellow, 190, q(0.6), 12, 30), g({ x: 282, y: 200, s: t => 1 - open(t) }, oval(46, 36, C.orange), oval(20, 36, '#e06a25'), line('M0 -36Q2 -52 14 -54', C.teal, 9)), g({ x: 282, y: 250, s: open }, line('M0 0V-80', C.teal, 10), ...rep(8, i => oval(17, 36, i % 2 ? C.pink : C.pink2, { x: Math.sin((i * Math.PI) / 4) * 36, y: -100 - Math.cos((i * Math.PI) / 4) * 36, r: i * 45 })), circ(22, C.yellow, { y: -100 })), ...rep(10, i => star(4, 11, 3, C.cream, { x: 282 + Math.cos(i * 2.4) * (70 + (i % 3) * 20), y: 150 + Math.sin(i * 2.4) * (70 + (i % 4) * 14), s: k([h + 0.05 + i * 0.03, 0], [h + 0.09 + i * 0.03, 1, 'out'], [h + 0.17 + i * 0.03, 0, 'in']) }))];
  }, C.pink),

  heard('scifisfx', 4.6, C.night, 3.1, q => {
    const bl = [0.3, 0.5, 0.7, 0.95].map(q), dr = k([q(1.4), 0], [q(2.1), 1, 'io'], [0.95, 1], [1, 0, 'io']), L = [2.6, 2.95, 3.3].map(q);
    return [full(C.navy2), g({ clip: rect(82, 20, 236, 250, '#fff', { rx: 20 }) }, full(C.night), ...rep(16, i => circ(1.6 + (i % 3), C.cream, { x: 90 + ((i * 83) % 230), y: 26 + ((i * 47) % 220) })), circ(54, C.pink, { x: 236, y: 110 }), oval(84, 15, 'none', { x: 236, y: 110, r: -14, stroke: C.yellow, 'stroke-width': 6 }), ...L.map((a, i) => line('M0 0L34 -17', [C.teal, RED, C.teal][i], 9, { x: k([a, 80], [a + 0.09, 330, 'lin']), y: k([a, 262 - i * 20], [a + 0.09, 137 - i * 20, 'lin']), o: on(a, a + 0.09) })),
      ...[-1, 1].map(s => g({ x: t => 200 + s * 118 * dr(t) }, rect(s < 0 ? -122 : 0, 10, 122, 270, C.navy3), path(s < 0 ? 'M0 90L-40 146L0 202Z' : 'M0 90L40 146L0 202Z', C.yellow), line(s < 0 ? 'M-100 40H-50M-100 240H-50' : 'M100 40H50M100 240H50', C.navy, 7)))), box(236, 250, 'none', { x: 200, y: 145, rx: 20, stroke: C.white, 'stroke-width': 9 }),
      ...rep(6, i => box(26, 18, t => (bl.some((b, j) => (j * 5 + 1) % 6 === i && t >= b && t < b + 0.05) || (dr(t) > 0.9 && i % 2) ? C.yellow : C.navy3), { x: i % 2 ? 360 : 40, y: 66 + Math.floor(i / 2) * 38, rx: 5 })), rect(-60, 278, 520, 50, C.navy), line(t => 'M' + rep(41, i => `${i * 10} ${(300 + Math.sin(i * 0.7 + t * 60) * 12 * level('scifisfx')(t)).toFixed(1)}`).join('L'), C.teal, 4)];
  }, C.teal),

  heard('powerup', 3.6, C.sky, 1.8, q => {
    const T = [0.9, 1.05, 1.2, 1.35, 1.5, 1.65].map(q), s = (t: number) => { const n = T.filter(a => t >= a).length; return t > 0.95 ? lerp(1.62, 0.9, (t - 0.95) / 0.05) : [0.9, 1.1, 0.98, 1.25, 1.15, 1.42, 1.62][n]; }, on6 = (t: number) => t >= T[5] && t < 0.95;
    return [full(C.sky), ...rep(8, i => poly([[0, 0], [420, -40], [420, 40]], C.yellow, { x: 200, y: 200, r: i * 45 + 22, o: t => (on6(t) ? 0.7 : 0) })), ground(276, C.teal), ...rep(8, i => line('M0 0V-34', C.white, 8, { x: 84 + i * 33, y: k([T[0] + (i % 3) * 0.03, 290], [T[5] + 0.12 + (i % 3) * 0.03, 40, 'lin']), o: t => (t > T[0] + (i % 3) * 0.03 && t < T[5] + 0.12 + (i % 3) * 0.03 ? 0.9 : 0) })),
      foe({ x: 200, y: 280, s, r: k([0, 0]) }, 1, C.pink, 'M-10 15Q0 30 10 15'), star(5, 28, 13, C.yellow, { x: k([0, 340], [T[0], 200, 'io']), y: t => 232 - 60 * Math.sin(clamp(t / T[0]) * Math.PI), r: t => t * 700, o: t => (t < T[0] ? 1 : 0), stroke: C.orange, 'stroke-width': 5 }), ...rings(200, 210, [T[5]], C.white, 230, q(0.6), 14, 60), g({ x: 200, y: 76, s: pops(T[5], 0.94, 0.04) }, text('POWER UP!', 48, C.navy))];
  }, C.pink),

  heard('chiptune', 4, C.sky, 1.2, q => {
    const P = 10, sn = (v: number) => Math.round(v / P) * P, J = [0.5, 1.5, 2.5], y = (t: number) => sn(J.reduce((s, a, i) => s + hop(q(a), q(a + 0.7), i === 1 ? 110 : 90)(t), 0)), got = q(1.85), sx = (t: number) => sn((t * 800) % 400);
    const px = (rows: string[], map: Record<string, string>) => Object.entries(map).map(([ch, c]) => path(rows.flatMap((r, j) => r.split('').map((v, i) => (v === ch ? `M${i * P} ${j * P}h${P}v${P}h${-P}z` : ''))).join(''), c));
    const hero = ['..pppp..', '.pppppp.', '.pnppnp.', '.pppppp.', 'wppppppw', '..pppp..', '..n..n..', '.nn..nn.'], hero2 = ['..pppp..', '.pppppp.', '.pnppnp.', 'wppppppw', '.pppppp.', '..pppp..', '.nn..nn.', '........'];
    return [full('#7fd6f0'), ...[0, 400].map(o => g({ x: t => o - sn(((t * 200) % 400)) }, ...px(['..wwww....', 'wwwwwwww..', 'wwwwwwwwww'], { w: C.white }).map(n => g({ x: 60, y: 40 }, n)), ...px(['...ww...', '.wwwwww.'], { w: C.white }).map(n => g({ x: 260, y: 90 }, n)))), ...[0, 400].map(o => g({ x: t => o - sx(t), y: 260 }, ...rep(10, i => g({ x: i * 40 }, rect(0, 0, 40, 70, i % 2 ? C.orange : '#e06a25'), rect(0, 0, 40, 10, C.teal))))), ...J.map((a, i) => (i === 1 ? null : g({ x: t => sn(130 + (q(a + 0.35) - t) * 800), y: 220 }, ...px(['.nn.', 'nyyn', 'nyyn', 'nnnn'], { n: C.navy, y: RED })))),
      g({ x: t => sn(130 + (got - t) * 800), y: t => (t > got ? -200 : 90) }, ...px(['.yy.', 'yooy', 'yooy', '.yy.'], { y: C.yellow, o: C.orange })), g({ x: 90, y: t => 180 + y(t), o: t => (Math.floor(t * 4 * 8) % 2 || y(t) < 0 ? 0 : 1) }, ...px(hero, { p: C.pink, n: C.navy, w: C.white })), g({ x: 90, y: t => 180 + y(t), o: t => (Math.floor(t * 4 * 8) % 2 || y(t) < 0 ? 1 : 0) }, ...px(hero2, { p: C.pink, n: C.navy, w: C.white })), text('+100', 26, C.white, { x: 150, y: k([got, 90], [got + 0.15, 40, 'lin']), o: on(got, got + 0.17) }, 0, 'mono')];
  }, C.yellow),

  heard('servo', 5, C.yellow, 2.4, q => {
    // Three moves, each one a whirr that stops with a click.
    const base = k([q(0.3), -34], [q(1.1), 26, 'io'], [q(2.2), 26], [q(3), -34, 'io']), elbow = k([q(0.3), 60], [q(1.1), 98, 'io'], [q(2.2), 98], [q(3), 60, 'io']), grip = k([q(1.35), 1], [q(1.55), 0, 'io'], [q(3.4), 0], [q(3.6), 1, 'io']), held = (t: number) => t > q(1.5) && t < q(3.45), rad = Math.PI / 180;
    const hand = (t: number): [number, number] => { const a = base(t) * rad, b = (base(t) + elbow(t)) * rad; return [200 + Math.sin(a) * 126 + Math.sin(b) * 104, 252 - Math.cos(a) * 126 - Math.cos(b) * 104]; }, [x1, y1] = hand(q(1.3)), [x2, y2] = hand(q(3.2)), cog = (r: number, c: string, sp: (t: number) => number) => g({ r: sp }, ...rep(8, i => rect(-6, -r - 7, 12, 14, c, { r: i * 45, rx: 2 })), circ(r, c), circ(r * 0.42, C.navy));
    return [full(C.yellow), rect(-60, 288, 520, 40, C.orange), box(100, 14, C.navy, { x: x1, y: y1 + 60, rx: 4 }), box(100, 14, C.navy, { x: x2, y: y2 + 60, rx: 4 }), box(118, 40, C.navy, { x: 200, y: 280, rx: 8 }), g({ x: t => (held(t) ? hand(t)[0] : t >= q(3.45) ? x2 : x1), y: t => (held(t) ? hand(t)[1] : t >= q(3.45) ? y2 : y1) + 32, o: t => clamp((0.99 - t) / 0.03) }, box(44, 40, C.pink, { rx: 5 }), line('M-22 0H22', C.white, 5)),
      g({ x: 200, y: 252, r: base }, box(32, 140, C.navy2, { y: -63, rx: 12 }), line('M0 -20V-106', C.navy3, 7), g({ y: -126, r: elbow }, box(26, 118, C.teal, { y: -52, rx: 10 }), line('M0 -16V-88', C.white, 5), g({ y: -104, r: t => -(base(t) + elbow(t)) + 180 }, ...[-1, 1].map(s => line(t => `M0 0L${(s * (22 + 9 * grip(t))).toFixed(1)} -14L${(s * (20 + 11 * grip(t))).toFixed(1)} -42`, C.navy, 9))), circ(14, C.navy, { y: -104 })), g({ y: -126 }, cog(20, C.pink, t => elbow(t) * 5))), g({ x: 200, y: 252 }, cog(26, C.pink, t => base(t) * -4)),
      ...[1.1, 1.55, 3, 3.6].map((a, i) => text('CLICK', 24, C.navy, { x: [320, 320, 70, 70][i], y: 40, o: on(q(a), q(a + 0.28)) }))];
  }, C.orange),
];
type Num1 = string;
