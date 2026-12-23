// Turns a scene written as functions of time into a self-contained looping SVG.
//
// A loop is a tree of nodes. Any number, color or path in it may be a function of t (0 to 1 across
// the loop). The compiler samples each function, drops the samples a straight line already covers,
// and writes the rest as SMIL keyframes, so the file plays anywhere an <img> does, with no script.

export type Num = number | ((t: number) => number);
export type Str = string | ((t: number) => string);
export interface Props {
  /** Transform, applied as move, rotate, skew, then scale around the node's own 0,0. */
  x?: Num; y?: Num; r?: Num; kx?: Num; s?: Num; sx?: Num; sy?: Num;
  /** Opacity. */
  o?: Num;
  /** Gaussian blur: one radius, or [horizontal, vertical]. */
  blur?: Num | [Num, Num];
  /** Show only what falls inside this shape. */
  clip?: Node;
  /** A circle's radius, since `r` already means rotation. */
  radius?: Num;
  [attr: string]: Num | Str | [Num, Num] | Node | undefined;
}
export interface Node { tag: string; props: Props; kids: Kid[] }
export type Kid = Node | null | false | undefined | Kid[];
export interface Loop {
  id: string;
  /** Seconds. */
  dur: number;
  bg: Str;
  draw: () => Kid[];
  /** The most telling moment (0 to 1), used for the still. */
  still: number;
}

export const h = (tag: string, props: Props, ...kids: Kid[]): Node => ({ tag, props, kids });

const TRANSFORM = new Set(['x', 'y', 'r', 'kx', 's', 'sx', 'sy', 'o', 'blur', 'clip']);
const FPS = 30;

type Value = number | string;
/** Splits "M0 1.5L2 3" or "#ff0000" into its numbers and the text around them. */
function parse(v: Value): { nums: number[]; text: string[] } {
  if (typeof v === 'number') return { nums: [v], text: ['', ''] };
  const hex = /^#([0-9a-f]{6})$/i.exec(v);
  if (hex) v = `rgb(${[0, 2, 4].map(i => parseInt(hex[1].slice(i, i + 2), 16)).join(',')})`;
  const nums: number[] = [], text: string[] = [];
  let last = 0;
  for (const m of v.matchAll(/-?\d*\.?\d+(?:e-?\d+)?/gi)) {
    text.push(v.slice(last, m.index)); nums.push(+m[0]); last = m.index + m[0].length;
  }
  text.push(v.slice(last));
  return { nums, text };
}
const fmt = (n: number, dp: number) => { const s = n.toFixed(dp); return dp ? s.replace(/\.?0+$/, '').replace(/^-0$/, '0') || '0' : s; };
const join = (nums: number[], text: string[], dp: number) => text.map((s, i) => s + (i < nums.length ? fmt(nums[i], dp) : '')).join('');

interface Key { t: number; nums: number[] }

/** Samples fn into the fewest keyframes that stay within tol of it. Sudden jumps stay sudden. */
function keyframes(fn: (t: number) => Value, dur: number, tol: number): { keys: Key[]; text: string[] } {
  const n = Math.max(2, Math.ceil(dur * FPS));
  const at = (t: number) => parse(fn(t));
  const text = at(0).text;
  const gap = (a: number[], b: number[]) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);
  const keys: Key[] = [];
  let prev: Key = { t: 0, nums: at(0).nums };
  keys.push(prev);
  for (let i = 1; i <= n; i++) {
    const t = i === n ? 1 - 1e-7 : i / n;
    const cur: Key = { t: i === n ? 1 : t, nums: at(t).nums };
    if (cur.nums.length !== prev.nums.length) throw new Error('animated value changes shape');
    const whole = gap(prev.nums, cur.nums);
    if (whole > tol * 4) {
      // Halve the interval around the biggest change. A smooth curve flattens out; a cut does not.
      let a = prev.t, b = t, an = prev.nums, bn = cur.nums;
      for (let k = 0; k < 16; k++) {
        const m = (a + b) / 2, mn = at(m).nums;
        if (gap(an, mn) > gap(mn, bn)) { b = m; bn = mn; } else { a = m; an = mn; }
      }
      if (gap(an, bn) > whole * 0.3) {
        const cut = Math.min(b, 1 - 0.0004);
        keys.push({ t: Math.max(prev.t, cut - 0.0002), nums: an }, { t: cut, nums: bn });
      }
    }
    keys.push(cur);
    prev = cur;
  }
  // Ramer-Douglas-Peucker over time.
  const keep = new Uint8Array(keys.length); keep[0] = keep[keys.length - 1] = 1;
  const stack: [number, number][] = [[0, keys.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const A = keys[a], B = keys[b], span = B.t - A.t || 1;
    let worst = tol, at = -1;
    for (let i = a + 1; i < b; i++) {
      const f = (keys[i].t - A.t) / span;
      for (let c = 0; c < A.nums.length; c++) {
        const d = Math.abs(keys[i].nums[c] - (A.nums[c] + (B.nums[c] - A.nums[c]) * f));
        if (d > worst) { worst = d; at = i; }
      }
    }
    if (at >= 0) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return { keys: keys.filter((_, i) => keep[i]), text };
}

const TOL: Record<string, [tol: number, dp: number]> = {
  translate: [0.3, 1], rotate: [0.25, 1], skewX: [0.25, 1], scale: [0.004, 3], opacity: [0.012, 2],
  fill: [2, 0], stroke: [2, 0], 'stop-color': [2, 0], 'stroke-dashoffset': [0.5, 1], stdDeviation: [0.15, 1],
};
const isFn = (v: unknown): v is (t: number) => Value => typeof v === 'function';

class Compiler {
  private defs: string[] = [];
  private seen = new Map<string, string>();
  private n = 0;
  private loop: Loop;
  /** Draw one frozen moment instead of the animation. */
  private frozen: number | null;
  constructor(loop: Loop, frozen: number | null) { this.loop = loop; this.frozen = frozen; }

  private def(make: (id: string) => string): string {
    const key = make('@');
    const had = this.seen.get(key);
    if (had) return had;
    const id = `${this.loop.id}-${(this.n++).toString(36)}`;
    this.seen.set(key, id);
    this.defs.push(make(id));
    return id;
  }

  /** An attribute's value now, plus the animation element if it moves. */
  private value(name: string, v: Value | ((t: number) => Value), type?: string): { now: string; anim: string } {
    const [tol, dp] = TOL[type || name] || [0.3, 1];
    const show = (x: Value) => { if (typeof x === 'string' && !isFn(v)) return x; const p = parse(x); return join(p.nums, p.text, dp); };
    if (!isFn(v)) return { now: show(v), anim: '' };
    if (this.frozen !== null) return { now: show(v(this.frozen)), anim: '' };
    const { keys, text } = keyframes(v, this.loop.dur, tol);
    const vals = keys.map(k => join(k.nums, text, dp));
    if (vals.every(x => x === vals[0])) return { now: vals[0], anim: '' };
    const times = keys.map((k, i) => (i === 0 ? '0' : i === keys.length - 1 ? '1' : fmt(k.t, 4))).join(';');
    const common = `dur="${this.loop.dur}s" repeatCount="indefinite" values="${vals.join(';')}" keyTimes="${times}"`;
    return {
      now: vals[0],
      anim: type ? `<animateTransform attributeName="transform" type="${type}" ${common}/>` : `<animate attributeName="${name}" ${common}/>`,
    };
  }

  /** Wraps `inner` in one group per moving part of the transform, and one for what stays put. */
  private transform(p: Props, inner: string): string {
    const pair = (a: Num, b: Num): Str => (isFn(a) || isFn(b)) ? (t: number) => `${isFn(a) ? a(t) : a} ${isFn(b) ? b(t) : b}` : `${a} ${b}`;
    const steps: [string, Value | ((t: number) => Value)][] = [];
    if (p.x !== undefined || p.y !== undefined) steps.push(['translate', pair(p.x ?? 0, p.y ?? 0)]);
    if (p.r !== undefined) steps.push(['rotate', p.r]);
    if (p.kx !== undefined) steps.push(['skewX', p.kx]);
    if (p.s !== undefined) steps.push(['scale', p.s]);
    if (p.sx !== undefined || p.sy !== undefined) steps.push(['scale', pair(p.sx ?? 1, p.sy ?? 1)]);
    let still = '';
    const flush = () => { if (still) inner = `<g transform="${still.trim()}">${inner}</g>`; still = ''; };
    for (const [type, v] of steps.reverse()) {
      const { now, anim } = this.value('transform', v, type);
      if (anim) { flush(); inner = `<g transform="${type}(${now})">${anim}${inner}</g>`; }
      else still = `${type}(${now}) ${still}`;
    }
    flush();
    return inner;
  }

  node(k: Kid): string {
    if (!k) return '';
    if (Array.isArray(k)) return k.map(x => this.node(x)).join('');
    const { tag, props: p, kids } = k;
    let attrs = '', inner = '';
    for (const [name, v] of Object.entries(p)) {
      if (TRANSFORM.has(name) || v === undefined) continue;
      const { now, anim } = this.value(name === 'radius' ? 'r' : name, v as Value);
      attrs += ` ${name === 'radius' ? 'r' : name}="${now}"`; inner += anim;
    }
    inner += kids.map(x => this.node(x)).join('');
    let out = tag === 'g' && !attrs ? inner : inner ? `<${tag}${attrs}>${inner}</${tag}>` : `<${tag}${attrs}/>`;
    if (p.clip) {
      const shape = this.node({ ...p.clip, props: { ...p.clip.props, fill: '#fff' } });
      out = `<g mask="url(#${this.def(id => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1200" height="1200">${shape}</mask>`)})">${out}</g>`;
    }
    if (p.blur !== undefined) {
      const [bx, by] = Array.isArray(p.blur) ? p.blur : [p.blur, p.blur];
      const sd = isFn(bx) || isFn(by) ? (t: number) => `${isFn(bx) ? bx(t) : bx} ${isFn(by) ? by(t) : by}` : `${bx} ${by}`;
      const { now, anim } = this.value('stdDeviation', sd);
      const id = this.def(i => `<filter id="${i}" filterUnits="userSpaceOnUse" x="-500" y="-500" width="1400" height="1400"><feGaussianBlur stdDeviation="${now}">${anim}</feGaussianBlur></filter>`);
      out = `<g filter="url(#${id})">${out}</g>`;
    }
    out = this.transform(p, out);
    if (p.o !== undefined) {
      const { now, anim } = this.value('opacity', p.o as Num);
      out = `<g opacity="${now}">${anim}${out}</g>`;
    }
    return out;
  }

  run(): string {
    const { bg, draw } = this.loop;
    const body = this.node([h('rect', { width: 400, height: 400, fill: bg }), ...draw()]);
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${defs}${body}</svg>\n`;
  }
}

/** The looping SVG. */
export const compile = (loop: Loop): string => new Compiler(loop, null).run();
/** One still frame, for posters and for people who turn motion off. */
export const still = (loop: Loop, t = loop.still): string => new Compiler(loop, t).run();
export const loop = (id: string, dur: number, bg: Str, still: number, draw: () => Kid[]): Loop => ({ id, dur, bg, still, draw });
