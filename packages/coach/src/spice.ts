/* "Spice it up": effects that would lift a phrase the writer already described, best matches first, and the wording
   that ties the chosen ones to that phrase. No AI calls. Data: packages/catalog/src/spice.ts. */
import type { Guide, Medium, Pattern, Recipe, SpicePair, Term, Triggers } from '@motion-lingo/catalog';
import { spiceLimit, spiceMoods, spiceNegations, spiceStops } from '@motion-lingo/catalog';
import type { ProjectContext } from './context.ts';
import { detectMedia, namesTerm } from './find.ts';

export interface SpiceHit {
  pair: SpicePair;
  /** The writer's words the pair suits. */
  start: number;
  end: number;
  phrase: string;
}
export interface SpiceOptions {
  triggers?: Triggers;
  project?: ProjectContext | null;
  /** Only look for actions that start inside this stretch of the text. */
  within?: [number, number];
}

const compiled = new Map<string, RegExp>();
const list = (src: Pattern[]): RegExp => {
  const key = src.join('|');
  let r = compiled.get(key);
  if (!r) { r = new RegExp('\\b(?:' + key + ')\\b', 'gi'); compiled.set(key, r); }
  r.lastIndex = 0;
  return r;
};
export const has = (src: Pattern[] | undefined, s: string) => !!src?.length && list(src).test(s);
const stops = new Set(spiceStops);

/** Where the phrase that starts at `start` ends: at punctuation or a joining word, never before `from`. */
function phraseEnd(text: string, from: number): number {
  let end = from;
  const word = /([ \t]+)([^\s.,;:!?()[\]"“”\n—–]+)/y;
  for (;;) {
    word.lastIndex = end;
    const m = word.exec(text);
    if (!m || stops.has(m[2]!.toLowerCase())) return end;
    end += m[0].length;
  }
}
function sentence(text: string, start: number, end: number): [number, number] {
  let a = start, b = end;
  while (a > 0 && !/[.!?\n]/.test(text[a - 1]!)) a--;
  while (b < text.length && !/[.!?\n]/.test(text[b]!)) b++;
  return [a, b];
}
/** Inside round brackets: wording an earlier pick added, not something the writer described. */
export function bracketed(text: string, at: number): boolean {
  const open = text.lastIndexOf('(', at);
  return open >= 0 && !text.slice(open, at).includes(')');
}

/** Every pair that suits the prompt, best first. Pairs are spread over the prompt's different actions. */
export function findSpice(text: string, pairs: SpicePair[], terms: Term[], o: SpiceOptions = {}): SpiceHit[] {
  const byId = new Map(terms.map(t => [t.id, t]));
  let media: Medium[] = o.triggers ? detectMedia(text, o.triggers.media) : [];
  if (!media.length && o.project) media = o.project.medium;
  const avoid = new Set(o.project?.avoid || []);
  const found: { hit: SpiceHit; order: number }[] = [];
  pairs.forEach((pair, order) => {
    if (pair.medium && media.length && !pair.medium.some(m => media.includes(m))) return;
    // Interface pairs need a prompt that is clearly about an interface; words like "press" are too common elsewhere.
    if (pair.medium?.length === 1 && pair.medium[0] === 'ui' && !media.includes('ui')) return;
    // Skip a pair when the prompt already asks for either effect, or the brief says to avoid it.
    if (pair.effects.some(e => { const t = byId.get(e.term); return !t || avoid.has(e.term) || namesTerm(t, text); })) return;
    for (const m of pair.cues.flatMap(c => [...text.matchAll(list([c]))])) {
      const start = m.index!, cueEnd = start + m[0].length;
      if (!m[0] || bracketed(text, start) || (o.within && (start < o.within[0] || start >= o.within[1]))) continue;
      const [a, b] = sentence(text, start, cueEnd), around = text.slice(a, b);
      if (has(pair.not, around)) continue;
      if (has(spiceNegations, text.slice(a, start).split(/[,;:]/).pop()!.split(/\s+/).slice(-5).join(' '))) continue;
      const calm = has(spiceMoods.calm, around), loud = has(spiceMoods.loud, around);
      if (pair.mood === 'loud' && calm && !loud) continue;
      if (pair.mood === 'soft' && loud) continue;
      const end = phraseEnd(text, cueEnd);
      found.push({ hit: { pair, start, end, phrase: text.slice(start, end) }, order });
      break;
    }
  });
  // Round-robin over the places in the prompt, so the first few cover different moments; no effect twice.
  const places = new Map<number, typeof found>();
  for (const f of found) places.set(f.hit.end, [...(places.get(f.hit.end) || []), f]);
  const rows = [...places.values()].sort((x, y) => x[0]!.order - y[0]!.order);
  const out: SpiceHit[] = [], used = new Set<string>();
  for (let i = 0; rows.some(r => i < r.length); i++) for (const row of rows) {
    const f = row[i];
    if (!f || f.hit.pair.effects.some(e => used.has(e.term))) continue;
    f.hit.pair.effects.forEach(e => used.add(e.term));
    out.push(f.hit);
  }
  return out;
}

/** The phrase being spiced, and the term chosen for it. */
export interface SpiceTarget { start: number; end: number; term: Term; /** Other terms the phrase could mean. */ also?: Term[] }
export interface ShopItem {
  term: Term;
  /** What reads after "plus" in the prompt. */
  with: string;
  /** 1: goes well with the term. 2: a step further out. */
  tier: 1 | 2;
}
export interface Shop {
  /** Pairs made for this action: the best matches. */
  pairs: SpiceHit[];
  /** Everything else, closest first. */
  items: ShopItem[];
}
export interface ShopOptions extends SpiceOptions { recipes?: Recipe[]; guides?: Guide[]; max?: number }

const bare = (t: Term) => t.name.replace(/\s*\(.*\)$/, '').toLowerCase();
/** A term as an extra: "with a shimmer sweep" -> "a shimmer sweep", otherwise its name. */
export const extraWording = (t: Term) => (t.add && /^with /i.test(t.add) ? t.add.slice(5) : bare(t));

const degree = new WeakMap<Term[], Map<string, number>>();
/** How many links each term has. Terms linked to everything ("negative space") say less about any one of them. */
function links(terms: Term[], o: ShopOptions): Map<string, number> {
  let d = degree.get(terms);
  if (!d) {
    d = new Map();
    const add = (id: string | null, n: number) => { if (id) d!.set(id, (d!.get(id) || 0) + n); };
    for (const t of terms) for (const id of t.related || []) { add(id, 1); add(t.id, 1); }
    for (const r of o.recipes || []) for (const p of r.phases) for (const [id] of p.items) add(id, 4);
    for (const g of o.guides || []) for (const x of g.options) for (const id of x.terms) add(id, 4);
    degree.set(terms, d);
  }
  return d;
}
/** How closely each term is connected to `t`: its own links, links back, and steps it shares a recipe or guide with. */
function neighbors(t: Term, terms: Term[], o: ShopOptions): Map<string, number> {
  const out = new Map<string, number>(), d = links(terms, o);
  const add = (id: string | null | undefined, n: number) => { if (id && id !== t.id) out.set(id, (out.get(id) || 0) + n); };
  (t.related || []).forEach(id => add(id, 10));
  for (const x of terms) if (x.related?.includes(t.id)) add(x.id, 8);
  for (const r of o.recipes || []) {
    const phase = r.phases.find(p => p.items.some(i => i[0] === t.id));
    if (phase) for (const p of r.phases) for (const [id] of p.items) add(id, p === phase ? 10 : 6);
  }
  for (const g of o.guides || []) for (const x of g.options) if (x.terms.includes(t.id)) x.terms.forEach(id => add(id, 5));
  for (const [id, n] of out) out.set(id, n / Math.log2(2 + (d.get(id) || 0) / 4));
  return out;
}
/** The part of the sentence around a phrase, between commas, "and" and "then". */
function clause(text: string, start: number, end: number): [number, number] {
  const [a, b] = sentence(text, start, end), cut = /[,;:()]|\b(?:then|and)\b/gi;
  let from = a, to = b, m: RegExpExecArray | null;
  cut.lastIndex = a;
  while ((m = cut.exec(text)) && m.index < b) { if (m.index + m[0].length <= start) from = m.index + m[0].length; else if (m.index >= end) { to = m.index; break; } }
  return [from, to];
}

/** What to offer for one phrase, best matches first and getting further away: pairs made for the action, then terms
    connected to the chosen one, then their connections and the rest of its category. Leaves out anything the prompt
    already names, the brief avoids, or that belongs to another medium. */
export function spiceShop(text: string, target: SpiceTarget, pairs: SpicePair[], terms: Term[], o: ShopOptions = {}): Shop {
  const byId = new Map(terms.map(t => [t.id, t])), T = o.triggers;
  const { term: base, start, end } = target;
  // "low angle shot" on top of "low-angle hero shot" adds nothing.
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), own = [bare(base), base.add || '', ...base.aliases].map(norm).join(' ').split(' ');
  const same = (t: Term) => norm(bare(t)).split(' ').every(w => own.includes(w)) || (' ' + norm(bare(t)) + ' ').includes(' ' + norm(bare(base)) + ' ');
  const touches = (h: SpiceHit) => h.start < end && start < h.end, [ca, cb] = clause(text, start, end);
  const best = findSpice(text, pairs, terms, { ...o, within: sentence(text, start, end) })
    .filter(h => (touches(h) || (h.start >= ca && h.start < cb)) && !h.pair.effects.some(e => same(byId.get(e.term)!))).sort((a, b) => +touches(b) - +touches(a)).slice(0, 3);

  const score = new Map<string, number>();
  const add = (id: string, n: number) => score.set(id, (score.get(id) || 0) + n);
  const near = neighbors(base, terms, o);
  for (const p of pairs) if (p.effects.some(e => e.term === base.id)) for (const e of p.effects) if (e.term !== base.id) near.set(e.term, (near.get(e.term) || 0) + 9);
  for (const [id, n] of near) add(id, n >= 3 ? 100 + n : n);
  for (const t of target.also || []) if (t.id !== base.id) add(t.id, (score.get(t.id) || 0) >= 100 ? 5 : 105);
  // One step further: what the best matches and the closest terms connect to.
  const hubs = [...best.flatMap(h => h.pair.effects.map(e => e.term)), ...[...near].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id)];
  for (const id of new Set(hubs)) { const t = byId.get(id); if (t) for (const [x, n] of neighbors(t, terms, o)) add(x, n / 3); }
  for (const t of terms) if (t.cat === base.cat) add(t.id, 1.5);

  let media: Medium[] = T ? detectMedia(text, T.media) : [];
  if (!media.length && o.project) media = o.project.medium;
  const avoid = new Set(o.project?.avoid || []), taken = new Set([base.id, ...best.flatMap(h => h.pair.effects.map(e => e.term))]);
  const [a, b] = sentence(text, start, end), around = text.slice(a, b);
  const items = [...score].flatMap(([id, n]) => {
    const t = byId.get(id);
    if (!t || same(t) || taken.has(id) || avoid.has(id) || namesTerm(t, text)) return [];
    const tr = T?.terms[id], fits = tr?.medium || T?.catMedium[t.cat];
    if (fits && media.length && !fits.some(m => media.includes(m))) return [];
    if (has(tr?.not, around)) return [];
    return [{ t, n: n + (tr?.ctx?.filter(c => has([c], text)).length || 0) * 2 }];
  }).sort((x, y) => y.n - x.n);
  return { pairs: best, items: items.slice(0, o.max ?? 48).map(({ t, n }) => ({ term: t, with: extraWording(t), tier: n >= 100 ? 1 : 2 })) };
}

/** The wording for a phrase: the chosen term (as `lead`, with any details) and its extras, tied together in brackets.
    "squishes when it lands (squash and stretch, plus a dust puff at the base and a deep impact hit)" */
export function spiced(lead: string, extras: string[]): string {
  const list = extras.length > 1 ? extras.slice(0, -1).join(', ') + ' and ' + extras.at(-1) : extras[0];
  return ' (' + lead + (list ? ', plus ' + list : '') + ')';
}
/** What the chosen term reads as at the front of the brackets. */
export const leadWording = (t: Term, goal = false) => (goal && t.add ? t.add : bare(t));

/** More than the limit makes it a recipe. */
export const isMeal = (picks: unknown[], limit = spiceLimit) => picks.length > limit;

/** Whether this person may turn a spice-up into a recipe. The app supplies it; see apps/web/src/access.ts. */
export interface RecipeAccess { canBuildRecipe(): boolean; useRecipe(): void }
