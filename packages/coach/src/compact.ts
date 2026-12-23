/* Compact format: every effect attached to the subject it applies to, for handing a prompt to another AI agent.
     title(ease-in-out > mask-reveal: up)  ball(squash-and-stretch)  hit(anticipation + smear-frame > hit-stop)@strong
   ":" adds a detail, "+" means at the same time, ">" means then, "@" sets the intensity.
   The writer's own prompt stays above the formulas, so nothing they wrote is lost. */
import type { Recipe, Term } from '@motion-lingo/catalog';
import type { Hit, RecipeChoice } from './find.ts';
import { INTENSITY } from './find.ts';
import { glossary } from './glossary.ts';

export const COMPACT_KEY = 'Key: subject(term: detail + term > term) · ":" adds a detail · "+" at the same time · ">" then · "@" intensity. Apply each term to its subject.';

/** One effect as the compact format writes it: lowercase, words joined by hyphens, no brackets. */
export const slugName = (name: string) => name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/[’']/g, '').toLowerCase().trim().replace(/\s*\/\s*/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const DETERMINERS = new Set(['the', 'a', 'an', 'my', 'our', 'your', 'this', 'that', 'these', 'those', 'his', 'her', 'their', 'its']);
const PRONOUNS = new Set(['it', 'them', 'they', 'he', 'she', 'him', 'which', 'who', 'that']);
// Words that sit between a determiner and its noun, or are never the thing being animated.
const SKIP = new Set(['very', 'really', 'quite', 'little', 'bit', 'same', 'whole', 'next', 'last', 'first', 'second', 'final', 'main', 'big', 'small', 'tiny', 'huge', 'new', 'old', 'other', 'red', 'blue', 'green', 'yellow', 'pink', 'white', 'black', 'dark', 'bright', 'one', 'way', 'moment', 'time', 'end', 'start', 'beginning', 'middle']);
const FUNCTION = /^(?:is|are|was|were|be|been|should|will|can|could|would|must|to|of|and|or|but|then|when|so|with|by|for|from|at|on|in|into)$/i;
const WORD = /[a-z][a-z'-]*/gi;
const BOUNDARY = /[.!?\n;]/;
const CLAUSE = /,|\b(?:and|but|then|while|when|so|which|who)\b/gi;

interface Np { word: string; start: number; end: number }

/** "the/a/my ... noun" groups in text, as one-word subjects ("the big red ball" -> ball). */
function nounsIn(text: string, offset: number): Np[] {
  const words = [...text.matchAll(WORD)].map(m => ({ w: m[0]!.toLowerCase(), i: m.index! + offset, e: m.index! + offset + m[0]!.length }));
  const out: Np[] = [];
  for (let k = 0; k < words.length; k++) {
    const w = words[k]!;
    if (PRONOUNS.has(w.w) && w.w !== 'that') { out.push({ word: '@' + w.w, start: w.i, end: w.e }); continue; }
    if (!DETERMINERS.has(w.w)) continue;
    let j = k + 1;
    while (j < words.length - 1 && j - k <= 3 && (SKIP.has(words[j]!.w) || (/ing$/.test(words[j]!.w) && !FUNCTION.test(words[j + 1]!.w)))) j++;
    const n = words[j];
    if (n && j - k <= 3 && !FUNCTION.test(n.w) && !DETERMINERS.has(n.w)) out.push({ word: n.w, start: n.i, end: n.e });
  }
  return out;
}

/** A first guess at what a phrase applies to, without AI: the noun of its own clause ("the title slides up" -> title),
    then the nearest noun before it in the sentence, then one after it ("show how huge the city is" -> city).
    A pronoun ("them", "it", "which") points back to the noun before it, across sentences if needed. Writers can
    change the guess. */
export function guessSubject(text: string, hit: Pick<Hit, 'start' | 'end' | 'phrase'>): string {
  let from = hit.start;
  while (from > 0 && !BOUNDARY.test(text[from - 1]!)) from--;
  let to = hit.end;
  while (to < text.length && !BOUNDARY.test(text[to]!)) to++;
  // The phrase's own words are never its subject ("a little dreamy" is not about a "dreamy").
  const all = nounsIn(text.slice(0, to), 0).filter(n => n.end <= hit.start || n.start >= hit.end || (n.start === hit.start && n.end < hit.end));
  const sentenceOf = (pos: number) => { let f = pos; while (f > 0 && !BOUNDARY.test(text[f - 1]!)) f--; return f; };
  const real = (n: Np) => !n.word.startsWith('@');
  const resolve = (n: Np): string => {
    const earlier = all.filter(m => m.end <= n.start && real(m));
    if (!earlier.length) return 'shot';
    // "which/who" point at the noun just before; "it/them/they" at the subject: the first noun of that sentence.
    if (/^@(?:which|who)$/.test(n.word)) return earlier[earlier.length - 1]!.word;
    const last = earlier[earlier.length - 1]!;
    const s0 = sentenceOf(last.start);
    return earlier.find(m => m.start >= s0)!.word;
  };
  const word = (n: Np) => (real(n) ? n.word : resolve(n));
  let clause = from;
  for (const m of text.slice(from, hit.start).matchAll(CLAUSE)) clause = from + m.index! + (/^(?:which|who)$/i.test(m[0]!) ? 0 : m[0]!.length);
  let clauseEnd = to;
  const rest = text.slice(hit.end, to);
  const cm = new RegExp(CLAUSE.source, 'i').exec(rest);
  if (cm) clauseEnd = hit.end + cm.index;
  const own = all.filter(n => n.start >= clause && n.start <= hit.start).pop();
  if (own) return word(own);
  const ahead = all.find(n => n.start >= hit.end && n.start < clauseEnd);
  if (ahead) return word(ahead);
  const prev = all.filter(n => n.start >= from && n.end <= hit.start).pop();
  if (prev) return word(prev);
  const later = all.find(n => n.start >= hit.end && n.start < to);
  if (later) return word(later);
  return /\bcamera\b/i.test(text.slice(from, to)) ? 'camera' : 'shot';
}

const DIRECTION = /\b(up|down|left|right|in|out|away|forward|backward|back|around|across|toward(?:s)?|closer|sideways|from the (?:left|right|top|bottom|side))\b/i;
// Phrasal verbs whose particle is not a direction.
const PHRASAL = /\b(?:slow(?:s|ing)?|calm(?:s|ing)?|speed(?:s|ing)?|show(?:s|ing)?|pick(?:s|ing)?|wind(?:s|ing)?|cool(?:s|ing)?|tone(?:s|ing)?|settle(?:s|ing)?|line(?:s|ing)?|stand(?:s|ing)?|fade(?:s|ing)?|zoom(?:s|ing)?|warm(?:s|ing)?|build(?:s|ing)?|break(?:s|ing)?|punch(?:es|ing)?|stick(?:s|ing)?|give(?:s|ing)?|wash(?:es|ed|ing)?|burn(?:s|ed|ing)?|black(?:s|ed|ing)?|blow(?:s|n|ing)?) (?:up|down|out|in)\b/gi;

/** A detail taken from the writer's words, such as a direction: "slides up" -> "up", "pops in from the left" ->
    "from the left". Pass the whole prompt to also read the few words right after the phrase. */
export function guessDetail(hit: Pick<Hit, 'phrase' | 'end'>, text?: string, term?: Pick<Term, 'name'>): string | undefined {
  const after = text ? text.slice(hit.end, hit.end + 24) : '';
  const from = /^\s+(from the (?:left|right|top|bottom|side|center|centre))\b/i.exec(after);
  if (from) return from[1]!.toLowerCase();
  const m = DIRECTION.exec(hit.phrase.replace(PHRASAL, ' '));
  if (!m) return undefined;
  const d = m[1]!.toLowerCase();
  // "pop in: in" says nothing new
  return term && new RegExp('\\b' + d + '\\b', 'i').test(term.name) ? undefined : d;
}

export interface CompactPick {
  hit: Hit;
  /** The term picked for a term, goal or loose-match phrase. */
  term?: Term;
  /** For a recipe phrase: which steps, extras and intensity. */
  recipe?: RecipeChoice;
  /** What the effect applies to. Default: guessSubject. */
  subject?: string;
  /** Optional detail for the term, such as "up" or "circle to star". Default: guessDetail. */
  detail?: string;
}

/** The effects for one subject, in prompt order: "+" between effects in one stretch of action, ">" across a "then". */
function joinSteps(text: string, steps: { start: number; end: number; body: string }[]): string {
  return steps.map((s, i) => {
    if (!i) return s.body;
    const between = text.slice(steps[i - 1]!.end, s.start);
    return (/\b(?:then|after(?:wards)?|next|before|followed by|until|finally)\b|[.;]/i.test(between) ? ' > ' : ' + ') + s.body;
  }).join('');
}

function recipeBody(recipe: Recipe, terms: Map<string, Term>, o: RecipeChoice): string {
  const skip = new Set(o.skip || []);
  const phases = recipe.phases.map(ph => ph.items.flatMap(([id]) => (id && terms.has(id) && !skip.has(id) ? [slugName(terms.get(id)!.name)] : [])).join(' + ')).filter(Boolean);
  const extra = (o.extra || []).filter(id => terms.has(id) && !skip.has(id)).map(id => slugName(terms.get(id)!.name));
  if (extra.length) phases.push(extra.join(' + '));
  return phases.join(' > ');
}

/** Build the compact prompt: the key, the writer's prompt, then one formula per subject. */
/** The terms a compact prompt names, in order: each pick's term, and each recipe's kept steps. */
export function compactTerms(picks: CompactPick[], allTerms: Term[]): Term[] {
  const byId = new Map(allTerms.map(t => [t.id, t]));
  return [...picks].sort((a, b) => a.hit.start - b.hit.start).flatMap(p => {
    if (p.hit.kind === 'recipe' && p.hit.recipe) {
      const skip = new Set(p.recipe?.skip || []);
      return [...p.hit.recipe.phases.flatMap(ph => ph.items.map(([id]) => id)), ...(p.recipe?.extra || [])].flatMap(id => (id && byId.has(id) && !skip.has(id) ? [byId.get(id)!] : []));
    }
    return p.term ? [p.term] : [];
  });
}

/** Build the compact prompt: the key, the writer's prompt, one formula per subject, and (with explain) each
    term's one-line meaning for models that may not know it. */
export function compact(text: string, picks: CompactPick[], allTerms: Term[], opts: { key?: boolean; explain?: boolean } = {}): string {
  const byId = new Map(allTerms.map(t => [t.id, t]));
  const groups = new Map<string, { label: string; steps: { start: number; end: number; body: string }[]; intensity?: number }>();
  for (const p of [...picks].sort((a, b) => a.hit.start - b.hit.start)) {
    const subject = (p.subject ?? guessSubject(text, p.hit)).trim() || 'shot';
    const k = subject.toLowerCase();
    const g = groups.get(k) || { label: subject, steps: [] };
    if (p.hit.kind === 'recipe' && p.hit.recipe) {
      g.steps.push({ start: p.hit.start, end: p.hit.end, body: recipeBody(p.hit.recipe, byId, p.recipe || {}) });
      if (p.recipe?.intensity) g.intensity = Math.max(g.intensity || 0, p.recipe.intensity);
    } else if (p.term) {
      const detail = p.detail ?? guessDetail(p.hit, text, p.term);
      g.steps.push({ start: p.hit.start, end: p.hit.end, body: slugName(p.term.name) + (detail ? ': ' + detail : '') });
    } else continue;
    groups.set(k, g);
  }
  const lines = [...groups.values()].filter(g => g.steps.length).map(g =>
    g.label.replace(/\s+/g, '-') + '(' + joinSteps(text, g.steps) + ')' + (g.intensity ? '@' + INTENSITY[Math.min(5, Math.max(1, Math.round(g.intensity))) - 1] : ''));
  const out = [opts.key === false ? null : COMPACT_KEY, text.trim(), ...lines].filter(Boolean).join('\n');
  const g = opts.explain ? glossary(compactTerms(picks, allTerms)) : '';
  return g ? out + '\n\n' + g : out;
}
