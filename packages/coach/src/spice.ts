/* "Spice it up": picks pairs of effects that suit the actions in a prompt, and writes the chosen ones into the
   sentence at the action they belong to. No AI calls. Data: packages/catalog/src/spice.ts. */
import type { Medium, Pattern, SpicePair, Term, Triggers } from '@motion-lingo/catalog';
import { spiceLimit, spiceMoods, spiceNegations, spiceStops } from '@motion-lingo/catalog';
import type { ProjectContext } from './context.ts';
import { detectMedia, namesTerm } from './find.ts';

export interface SpiceHit {
  pair: SpicePair;
  /** The writer's words the effects get tied to. New wording goes in at `end`. */
  start: number;
  end: number;
  phrase: string;
}
export interface SpicePick { pair: SpicePair; term: string }
export interface SpiceOptions { triggers?: Triggers; project?: ProjectContext | null }

const compiled = new Map<string, RegExp>();
const list = (src: Pattern[]): RegExp => {
  const key = src.join('|');
  let r = compiled.get(key);
  if (!r) { r = new RegExp('\\b(?:' + key + ')\\b', 'gi'); compiled.set(key, r); }
  r.lastIndex = 0;
  return r;
};
const has = (src: Pattern[] | undefined, s: string) => !!src?.length && list(src).test(s);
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
function bracketed(text: string, at: number): boolean {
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
      if (!m[0] || bracketed(text, start)) continue;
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

/** The picks that fit under the limit, in the order they were picked, and the ones that go over it. */
export function splitPicks(picks: SpicePick[], limit = spiceLimit): { free: SpicePick[]; extra: SpicePick[] } {
  if (limit.unit === 'effect') return { free: picks.slice(0, limit.count), extra: picks.slice(limit.count) };
  const allowed = new Set([...new Set(picks.map(p => p.pair.id))].slice(0, limit.count));
  return { free: picks.filter(p => allowed.has(p.pair.id)), extra: picks.filter(p => !allowed.has(p.pair.id)) };
}
/** More than the limit makes it a recipe. */
export const isMeal = (picks: SpicePick[], limit = spiceLimit) => splitPicks(picks, limit).extra.length > 0;

/** The prompt rewritten with each pick at the action it belongs to, plus where the new words are (for highlighting). */
export function applySpice(text: string, hits: SpiceHit[], picks: SpicePick[]): { text: string; added: [number, number][] } {
  const at = new Map<number, string[]>();
  for (const p of picks) {
    const hit = hits.find(h => h.pair.id === p.pair.id), eff = p.pair.effects.find(e => e.term === p.term);
    if (hit && eff) at.set(hit.end, [...(at.get(hit.end) || []), eff.with]);
  }
  let out = '', from = 0;
  const added: [number, number][] = [];
  for (const [end, parts] of [...at].sort((a, b) => a[0] - b[0])) {
    out += text.slice(from, end);
    from = end;
    // "lands with a thud" -> "lands with a dust puff and a thud": join the writer's own "with" instead of repeating it.
    const own = /^\s+with\b/i.exec(text.slice(end));
    if (own) from = end + own[0].length;
    const joined = own ? parts.join(', ') + ' and' : parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0]!;
    const s = out.length;
    out += ' with ' + joined;
    added.push([s + 1, out.length]);
  }
  return { text: out + text.slice(from), added };
}

/** Suggestions minus any that land on wording a spice-up added: that part is already in the right words. */
export function outsideSpice<T extends { start: number; end: number }>(text: string, hits: T[], pairs: SpicePair[]): T[] {
  const spans: [number, number][] = [];
  for (const p of pairs) for (const e of p.effects)
    for (let i = text.indexOf(e.with); i >= 0; i = text.indexOf(e.with, i + 1)) spans.push([i, i + e.with.length]);
  return spans.length ? hits.filter(h => !spans.some(([a, b]) => h.start < b && a < h.end)) : hits;
}

/** Whether this person may turn a spice-up into a recipe. The app supplies it; see apps/web/src/access.ts. */
export interface RecipeAccess { canBuildRecipe(): boolean; useRecipe(): void }
