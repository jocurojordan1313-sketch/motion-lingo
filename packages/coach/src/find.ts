/* The prompt coach's matcher.
   Kinds of suggestion:
   - 'term':   an exact vague phrase ("squishes when it lands") -> swap in the term.
   - 'goal':   what the person wants it to feel like ("look powerful") -> add a shot, lens or technique.
   - 'pair':   two loose ideas near each other ("the ball ... lands") -> add the term after the phrase.
   - 'guide':  a too-simple word ("make it bold") -> a step-by-step guide (see guide.ts).
   - 'recipe': a feeling with a full recipe of techniques ("make the hit feel hard").
   Every candidate is scored from several signals: the phrase itself, context words anywhere in the prompt,
   what the prompt is about (game, video, UI, illustration), the project brief, and words that rule it out.
   The level sets how sure the coach must be before it speaks. */
import { questions as allQuestions } from '@motion-lingo/catalog';
import type { FollowUp, Guide, Medium, Recipe, Term, TermTriggers, Triggers } from '@motion-lingo/catalog';
import type { ProjectContext, ProjectPick } from './context.ts';
import { byMeaning, meaningIndex, type MeaningHit } from './meaning.ts';
import { closeDetails, detailRe } from './followups.ts';

export type Level = 'light' | 'balanced' | 'eager';
export type HitKind = 'recipe' | 'term' | 'goal' | 'guide' | 'pair';

export const LEVELS: Record<Level, { min: number; max: number; label: string }> = {
  light: { min: 4, max: 1, label: 'Light: only when it is sure' },
  balanced: { min: 3, max: 2, label: 'Balanced' },
  eager: { min: 2, max: 3, label: 'Eager: every idea it has' }
};
const BASE: Record<HitKind, number> = { recipe: 4, term: 3, goal: 3, guide: 3, pair: 2 };
const RANK: Record<HitKind, number> = { recipe: 0, term: 1, goal: 2, guide: 3, pair: 4 };
const MEDIUM_LABEL: Record<Medium, string> = { ui: 'UI', game: 'game', video: 'video', illustration: 'illustration' };

export interface Hit {
  start: number;
  end: number;
  phrase: string;
  kind: HitKind;
  score: number;
  /** Suggested terms, best first (empty for recipes and guides). */
  terms: Term[];
  /** One list of reasons per suggested term (or one for a recipe or guide). */
  why: string[][];
  recipe?: Recipe;
  guide?: Guide;
}

export interface FindOptions {
  level?: Level;
  triggers?: Triggers;
  recipes?: Recipe[];
  guides?: Guide[];
  project?: ProjectContext | null;
  projectPicks?: ProjectPick[];
  /** Most terms to offer per phrase (default: the level's own limit). */
  max?: number;
  /** Also match by meaning (shared rare words with a term's explanation), as loose matches. Default true. */
  meaning?: boolean;
}

interface Cand { term?: Term; recipe?: Recipe; guide?: Guide; score: number; why: string[] }
interface Span { start: number; end: number; phrase: string; kind: HitKind; cands: Cand[]; meaning?: boolean }
interface Prepared { term: RegExp[]; goal: RegExp[]; pairs: [RegExp, RegExp][]; ctx: RegExp[]; not: RegExp | null; medium?: Medium[]; known: RegExp | null }

const re = (src: string) => new RegExp('\\b(?:' + src + ')\\b', 'gi');
const compile = (list?: string[]) => (list || []).map(re);
const anyRe = (list?: string[]) => (list && list.length ? re(list.join('|')) : null);
function firstMatch(r: RegExp | null, s: string): string | null {
  if (!r) return null;
  r.lastIndex = 0;
  const m = r.exec(s);
  return m ? m[0].toLowerCase() : null;
}
function scan(text: string, r: RegExp, cb: (start: number, end: number, phrase: string) => void) {
  r.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = r.exec(text))) {
    if (!m[0]) { r.lastIndex++; continue; }
    cb(m.index, m.index + m[0].length, m[0]);
  }
}

const prepared = new WeakMap<object, Prepared>();
const compiled = new WeakMap<object, RegExp[]>();
function prep(term: Term, trig: TermTriggers = {}): Prepared {
  let p = prepared.get(term);
  if (!p) {
    p = {
      term: compile(term.cues), goal: compile(term.goals),
      pairs: (trig.pairs || []).map(([a, b]) => [re(a.join('|')), re(b.join('|'))] as [RegExp, RegExp]),
      ctx: (trig.ctx || []).map(re), not: anyRe(trig.not), medium: trig.medium,
      known: knownRe(term)
    };
    prepared.set(term, p);
  }
  return p;
}
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The term's own name and synonyms: if the writer already used one, there is nothing to suggest. */
function knownRe(term: Term): RegExp | null {
  const words = [term.name.replace(/\s*\(.*\)$/, ''), ...term.aliases].map(w => w.trim().toLowerCase()).filter(w => w.length >= 4);
  return words.length ? new RegExp('\\b(?:' + words.map(escRe).join('|') + ')\\b', 'gi') : null;
}
/** Whether the text already names this term, by its name or a synonym. */
export function namesTerm(term: Term, text: string): boolean {
  let r = knownOnly.get(term);
  if (r === undefined) { r = knownRe(term); knownOnly.set(term, r); }
  return !!r?.test(text);
}
const knownOnly = new WeakMap<Term, RegExp | null>();
function cues(obj: { cues: string[] }): RegExp[] {
  let c = compiled.get(obj);
  if (!c) { c = compile(obj.cues); compiled.set(obj, c); }
  return c;
}

/** Compile every pattern up front (e.g. at server start-up) so the first prompt is as fast as the rest. */
export function warm(terms: Term[], opts: { triggers?: Triggers; recipes?: Recipe[]; guides?: Guide[] } = {}): void {
  // V8 compiles a RegExp on first use (and to native code on a later use). One run each keeps start-up
  // well under Cloudflare's 1 s budget; the native step then happens over the first request or two.
  const T = opts.triggers || EMPTY_TRIGGERS;
  const all: (RegExp | null)[] = [];
  for (const t of terms) {
    const p = prep(t, T.terms[t.id]);
    all.push(...p.term, ...p.goal, ...p.ctx, ...p.pairs.flat(), p.not, p.known);
  }
  for (const o of [...(opts.recipes || []), ...(opts.guides || [])]) all.push(...cues(o));
  for (const r of all) if (r) { r.lastIndex = 0; r.exec('warm up'); }
}

/** Which media the text is about. */
export function detectMedia(text: string, media: Triggers['media']): Medium[] {
  return (Object.entries(media) as [Medium, string[]][]).filter(([, words]) => firstMatch(anyRe(words), text)).map(([k]) => k);
}

/** The sentence around a span, so "not" words only count nearby. */
function sentenceAt(text: string, start: number, end: number): string {
  const a = Math.max(...['.', '!', '?', '\n'].map(c => text.lastIndexOf(c, start - 1))) + 1;
  const rest = text.slice(end).search(/[.!?\n]/);
  return text.slice(a, rest < 0 ? text.length : end + rest);
}

const wording = new WeakMap<Term[], { names: [string, Term][]; adds: string[] }>();
/** Stretches of the prompt the coach already wrote (", using shape morph from a circle to a star", "(low-angle hero shot)").
    They, and the phrase right in front of them, are dealt with and get no new suggestions. */
export function placedRanges(text: string, terms: Term[], questions: Record<string, FollowUp> = allQuestions, extra: string[] = []): [number, number][] {
  const out: [number, number][] = [], low = text.toLowerCase();
  if (!low.includes(', using ') && !low.includes(' (')) return out;
  let w = wording.get(terms);
  if (!w) {
    const names = terms.map(t => [t.name.replace(/\s*\(.*\)$/, '').toLowerCase(), t] as [string, Term]).sort((a, b) => b[0].length - a[0].length);
    w = { names, adds: [...names.map(n => n[0]), ...terms.flatMap(t => (t.add ? [t.add.toLowerCase()] : []))] };
    wording.set(terms, w);
  }
  for (let at = low.indexOf(', using '); at >= 0; at = low.indexOf(', using ', at + 1)) {
    const from = at + 8, n = w.names.find(([name]) => low.startsWith(name, from) && !/[a-z0-9]/.test(low[from + name.length] || ''));
    if (!n) continue;
    let end = from + n[0].length;
    for (const id of n[1].asks || []) { const q = questions[id], m = q && detailRe(q).exec(text.slice(end)); if (m) end += m[0].length; }
    out.push([at, end]);
  }
  for (let at = low.indexOf(' ('); at >= 0; at = low.indexOf(' (', at + 1)) {
    const close = low.indexOf(')', at), body = low.slice(at + 2, close);
    if (close > 0 && (/^(?:subtle|light|clear|strong|extreme) intensity\b/.test(body) || [...w.adds, ...extra].some(a => body.startsWith(a.toLowerCase())))) out.push([at, close + 1]);
  }
  return out;
}

const EMPTY_TRIGGERS = { media: {}, catMedium: {}, terms: {} } as unknown as Triggers;

export function find(text: string, terms: Term[], opts: FindOptions = {}): Hit[] {
  const T = opts.triggers || EMPTY_TRIGGERS;
  const level = LEVELS[opts.level || 'balanced'];
  const project = opts.project || null;
  let media = detectMedia(text, T.media), fromProject = false;
  if (!media.length && project && project.medium.length) { media = project.medium; fromProject = true; }
  const projPick = new Map((opts.projectPicks || []).map(p => [p.term.id, p.why]));
  const avoid = new Set(project ? project.avoid : []);
  const spans = new Map<string, Span>();
  const placed = placedRanges(text, terms, allQuestions, (opts.guides || []).flatMap(g => g.options.map(o => o.phrase)));
  const add = (start: number, end: number, phrase: string, kind: HitKind, cand: Cand, byMeaningOnly = false) => {
    if (placed.some(([a, b]) => end === a || (start < b && a < end))) return;
    const key = start + ':' + end + ':' + kind + (byMeaningOnly ? ':m' : '');
    const span = spans.get(key) || { start, end, phrase, kind, cands: [], meaning: byMeaningOnly };
    if (!span.cands.some(c => c.term === cand.term && c.recipe === cand.recipe && c.guide === cand.guide)) span.cands.push(cand);
    spans.set(key, span);
  };

  for (const r of opts.recipes || []) for (const rx of cues(r))
    scan(text, rx, (s, e, ph) => { if (!negated(text, s)) add(s, e, ph, 'recipe', { recipe: r, score: BASE.recipe, why: ['the phrase “' + ph + '”'] }); });

  for (const g of opts.guides || []) for (const rx of cues(g))
    scan(text, rx, (s, e, ph) => { if (!negated(text, s)) add(s, e, ph, 'guide', { guide: g, score: BASE.guide, why: ['“' + ph + '” could mean several things'] }); });

  const byTerm = new Map<string, MeaningHit[]>();
  if (opts.meaning !== false) for (const m of byMeaning(text, meaningIndex(terms))) { const l = byTerm.get(m.term.id) || []; l.push(m); byTerm.set(m.term.id, l); }

  for (const term of terms) {
    const p = prep(term, T.terms[term.id]);
    // Context and medium only matter once a phrase matched, so they are worked out lazily (most terms never match).
    let ctxHits: string[] | null = null, medBonus = 0, medWhy: string | null = null;
    const context = () => {
      if (ctxHits) return;
      ctxHits = p.ctx.map(r => firstMatch(r, text)).filter((w): w is string => !!w).slice(0, 2);
      const tm = p.medium || T.catMedium[term.cat] || null;
      if (tm && media.length) {
        const shared = tm.filter(m => media.includes(m));
        if (shared.length) { medBonus = 1; medWhy = 'fits a ' + MEDIUM_LABEL[shared[0]] + (fromProject ? ' project' : ' prompt'); }
        else medBonus = -1;
      }
    };
    const score = (kind: HitKind, s: number, e: number, ph: string): Cand => {
      context();
      const ctx = ctxHits!;
      let sc = BASE[kind] + ctx.length + medBonus;
      const why = [kind === 'pair' ? '“' + ph + '” reads like it' : 'the phrase “' + ph + '”'];
      if (ctx.length) why.push('context: ' + ctx.join(', '));
      if (medWhy) why.push(medWhy);
      const pw = projPick.get(term.id);
      if (pw) { sc += 1; why.push('your brief: ' + pw.slice(0, 2).join(', ')); }
      if (avoid.has(term.id)) { sc -= 5; why.push('your brief says to avoid it'); }
      const nw = firstMatch(p.not, sentenceAt(text, s, e));
      if (nw) { sc -= 3; why.push('but “' + nw + '” suggests something else'); }
      if (negated(text, s)) { sc -= 4; why.push('you said not to'); }
      return { term, score: sc, why };
    };
    /** The match contains, or is part of, the term's own name ("morph" in "shape morph"). */
    const already = (s: number, e: number) => {
      if (!p.known) return false;
      const from = Math.max(0, s - 40), near = text.slice(from, e + 40);
      p.known.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = p.known.exec(near))) if (from + m.index < e && s < from + m.index + m[0].length) return true;
      return false;
    };
    for (const kind of ['term', 'goal'] as const) for (const rx of p[kind]) scan(text, rx, (s, e, ph) => { if (!already(s, e)) add(s, e, ph, kind, score(kind, s, e, ph)); });
    // Pairs: one word from each group, either order, same sentence, close together.
    for (const [ra, rb] of p.pairs) {
      const A: [number, number][] = [], B: [number, number][] = [];
      scan(text, ra, (s, e) => A.push([s, e]));
      if (!A.length) continue;
      scan(text, rb, (s, e) => B.push([s, e]));
      for (const a of A) for (const b of B) {
        const s = Math.min(a[0], b[0]), e = Math.max(a[1], b[1]);
        if (a[0] < b[1] && b[0] < a[1]) continue;
        if (e - s > 60 || /[.!?\n]/.test(text.slice(s, e))) continue;
        const ph = text.slice(s, e);
        if (already(s, e)) continue;
        add(s, e, ph, 'pair', score('pair', s, e, ph));
      }
    }
    // By meaning: the sentence shares rare words with how this term is explained.
    for (const m of byTerm.get(term.id) || []) {
      const ph = text.slice(m.start, m.end);
      if (already(m.start, m.end)) continue;
      const c = score('pair', m.start, m.end, ph);
      c.score += m.strength >= MEANING_STRONG ? 2 : m.strength >= MEANING_OK ? 1 : 0;
      c.why[0] = '“' + ph + '” matches how it is described (' + m.words.slice(0, 3).join(', ') + ')';
      add(m.start, m.end, ph, 'pair', c, true);
    }
  }

  const hits: Hit[] = [], byMeaningHits: Hit[] = [];
  for (const h of spans.values()) {
    const ok = h.cands.filter(c => c.score >= level.min).sort((a, b) => b.score - a.score)
      .slice(0, h.kind === 'recipe' || h.kind === 'guide' ? 1 : opts.max || level.max);
    if (!ok.length) continue;
    const hit: Hit = { start: h.start, end: h.end, phrase: h.phrase, kind: h.kind, score: ok[0].score, recipe: ok[0].recipe, guide: ok[0].guide,
      terms: ok.flatMap(c => (c.term ? [c.term] : [])), why: ok.map(c => c.why) };
    (h.meaning ? byMeaningHits : hits).push(hit);
  }
  // Overlaps: higher score wins; on a tie an exact phrase beats a loose pair, then the longer span wins,
  // then recipe > term > goal > guide > pair.
  const loose = (h: Hit) => (h.kind === 'pair' ? 1 : 0);
  hits.sort((a, b) => b.score - a.score || loose(a) - loose(b) || (b.end - b.start) - (a.end - a.start) || RANK[a.kind] - RANK[b.kind] || a.start - b.start);
  const kept: Hit[] = [];
  // When the caller asks for more options than the level's own limit, terms from a losing overlap become extra
  // options on the winning phrase: they matched the same words, so they are things the writer could mean.
  const room = (opts.max || level.max) > level.max ? opts.max! : 0;
  for (const h of hits) {
    const k = kept.find(k => h.start < k.end && k.start < h.end);
    if (!k) { kept.push(h); continue; }
    if (!room || k.kind === 'recipe' || k.kind === 'guide' || (h.kind !== 'term' && h.kind !== 'goal')) continue;
    h.terms.forEach((t, j) => {
      if (k.terms.length < room && !k.terms.some(x => x.id === t.id)) { k.terms.push(t); k.why.push(['also matches “' + h.phrase + '”', ...(h.why[j] || [])]); }
    });
  }
  // Meaning matches only fill gaps: they never replace or block a phrase a cue matched.
  byMeaningHits.sort((a, b) => b.score - a.score || (a.end - a.start) - (b.end - b.start) || a.start - b.start);
  for (const h of byMeaningHits) {
    const k = kept.find(k => h.start < k.end && k.start < h.end);
    if (!k) kept.push(h);
  }
  return kept.sort((a, b) => a.start - b.start);
}

/** How strong a by-meaning match must be (sum of rare-word weights) to count as a loose match, and as a strong one. Tuned on research/eval. */
const MEANING_OK = 12, MEANING_STRONG = 14;
const NEGATION = /\b(?:no|not|don['’]?t|do not|never|without|avoid|hate|stop|skip|less|nothing)\b/i;
/** Is the match at `at` in a clause that says not to ("I don't want any glitch", "no lens flares")? */
export function negated(text: string, at: number): boolean {
  let a = at;
  while (a > 0 && !/[.!?\n;,]/.test(text[a - 1]!)) a--;
  const before = text.slice(a, at);
  if (/\bbut\b/i.test(before)) return NEGATION.test(before.slice(before.toLowerCase().lastIndexOf('but')));
  return NEGATION.test(before);
}

/** Adds other terms the writer could mean by the same phrase, up to `n` options: only terms whose own cues or
    goal phrases match that phrase (never just a related term, which could be an opposite). Related terms and the
    top pick's category come first. A phrase with fewer real matches shows fewer options. */
export function padOptions(hits: Hit[], terms: Term[], n: number, avoid: Iterable<string> = [], triggers?: Triggers, text?: string): Hit[] {
  const skip = new Set(avoid);
  const T = triggers || EMPTY_TRIGGERS;
  /** Does any pattern match the phrase, or (with the full text) a stretch of its sentence that overlaps it? */
  const matches = (rxs: (RegExp | null)[], h: Hit) => rxs.some(r => {
    if (!r) return false;
    if (!text) { r.lastIndex = 0; return r.test(h.phrase); }
    let s0 = h.start, s1 = h.end;
    while (s0 > 0 && !/[.!?\n]/.test(text[s0 - 1]!)) s0--;
    while (s1 < text.length && !/[.!?\n]/.test(text[s1]!)) s1++;
    const g = new RegExp(r.source, r.flags.includes('g') ? r.flags : r.flags + 'g');
    for (const m of text.slice(s0, s1).matchAll(g)) { const a = s0 + m.index!, b = a + m[0].length; if (a < h.end && h.start < b && m[0]) return true; }
    return false;
  });
  return hits.map(h => {
    if (h.kind === 'recipe' || h.kind === 'guide' || !h.terms.length || h.terms.length >= n) return h;
    const top = h.terms[0]!, have = new Set(h.terms.map(t => t.id));
    const rel = new Set(h.terms.flatMap(t => t.related || []));
    const found: [Term, number, string][] = [];
    for (const t of terms) {
      if (have.has(t.id) || skip.has(t.id)) continue;
      const p = prep(t, T.terms[t.id]);
      const asTerm = matches(p.term, h) || (!!t.alt && matches(altCues(t), h)), asGoal = !asTerm && matches(p.goal, h);
      if (!asTerm && !asGoal) continue;
      if (p.not && matches([p.not], h)) continue;
      found.push([t, (rel.has(t.id) || t.related?.includes(top.id) ? 2 : 0) + (t.cat === top.cat ? 1 : 0), asTerm ? 'also fits “' + h.phrase + '”' : 'also helps you “' + h.phrase + '”']);
    }
    found.sort((a, b) => b[1] - a[1]);
    const extra = found.slice(0, n - h.terms.length);
    if (!extra.length) return h;
    return { ...h, terms: [...h.terms, ...extra.map(x => x[0])], why: [...h.why, ...extra.map(x => [x[2]])] };
  });
}
const altCompiled = new WeakMap<Term, RegExp[]>();
function altCues(t: Term): RegExp[] { let c = altCompiled.get(t); if (!c) { c = compile(t.alt); altCompiled.set(t, c); } return c; }

/** What a pick adds to the prompt. */
export function addition(hit: Hit, term: Term, detailed = false): string {
  const name = term.name.replace(/\s*\(.*\)$/, '').toLowerCase();
  if (hit.kind === 'term') return 'using ' + name;
  if (detailed && term.plainAdd) return name;
  return term.add || term.name.toLowerCase();
}

/** The writer's phrase with the term tied to it, so their own words stay in the prompt.
    `details` is the wording from follow-up answers (see followups.ts) and sits right after the term. */
export function weave(phrase: string, hit: Hit, term: Term, details = ''): string {
  const add = addition(hit, term, !!details) + (details ? ' ' + details : '');
  return hit.kind === 'term' ? phrase + ', ' + add : phrase + ' (' + add + ')';
}

/** The text with each pick applied next to the phrase it belongs to. Recipes and guides have their own helpers. */
export function apply(text: string, picks: { hit: Hit; term: Term; details?: string }[]): string {
  let out = text;
  for (const { hit, term, details = '' } of [...picks].sort((a, b) => b.hit.start - a.hit.start)) {
    const rest = out.slice(hit.end);
    out = out.slice(0, hit.start) + weave(hit.phrase, hit, term, hit.kind === 'term' ? closeDetails(details, rest) : details) + rest;
  }
  return out;
}

/** How hard a recipe is pushed, 1 (subtle) to 5 (extreme). */
export const INTENSITY = ['subtle', 'light', 'clear', 'strong', 'extreme'] as const;

export interface RecipeChoice { skip?: string[]; extra?: string[]; intensity?: number }

/** A recipe's steps as a clause, using catalog names: "strong intensity; wind-up: anticipation, smear; impact: hit stop".
    `skip` drops steps by term id, `extra` adds terms, `intensity` (1-5) sets how aggressive it reads. */
export function recipeClause(recipe: Recipe, terms: Term[], o: RecipeChoice = {}): string {
  const byId = new Map(terms.map(t => [t.id, t]));
  const skip = new Set(o.skip || []);
  const parts = recipe.phases.map(ph => {
    const names = ph.items.flatMap(([id]) => (id && byId.has(id) && !skip.has(id) ? [byId.get(id)!.name.toLowerCase()] : []));
    return names.length ? ph.name.toLowerCase() + ': ' + names.join(', ') : null;
  }).filter((x): x is string => !!x);
  const extra = (o.extra || []).flatMap(id => (byId.has(id) && !skip.has(id) ? [byId.get(id)!.name.toLowerCase()] : []));
  if (extra.length) parts.push('also ' + extra.join(', '));
  if (o.intensity) parts.unshift(INTENSITY[Math.min(5, Math.max(1, Math.round(o.intensity))) - 1] + ' intensity');
  return parts.join('; ');
}

/** A recipe as one sentence for the prompt. */
export function recipeSentence(recipe: Recipe, terms: Term[], o: RecipeChoice = {}): string {
  return recipe.goal + ' with ' + recipeClause(recipe, terms, o) + '.';
}

/** The writer's phrase with a recipe tied to it: "the hit to feel hard (strong intensity; wind-up: anticipation, ...)". */
export function weaveRecipe(text: string, hit: Hit, terms: Term[], o: RecipeChoice = {}): string {
  return text.slice(0, hit.start) + hit.phrase + ' (' + recipeClause(hit.recipe!, terms, o) + ')' + text.slice(hit.end);
}
