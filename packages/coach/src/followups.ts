/* Follow-up questions: once a term is chosen, the details that would make the prompt precise.
   Questions are data (packages/catalog/src/followups.ts). This decides which ones are still worth asking,
   fills in what the project context already says, and turns the answers into wording that sits right after the term. */
import type { FollowUp, Term } from '@motion-lingo/catalog';
import type { ProjectContext, ProjectFacts } from './context.ts';

/** An answer: one value, or the two halves of a from/to question. An empty string means "leave it out". */
export type Answer = string | [string, string];
/** Question id -> answer. This is the shape to store per picked term. */
export type Answers = Record<string, Answer>;

export interface Ask {
  q: FollowUp;
  /** Ready answers, the project's own first. */
  options: { label: string; value: string; project?: boolean }[];
  /** The project already answers this. Used unless the writer picks something else or clears it. */
  filled?: string;
}

const cache = new WeakMap<FollowUp, RegExp[]>();
/** Has the writer already said it? */
function answered(q: FollowUp, text: string): boolean {
  let r = cache.get(q);
  if (!r) { r = (q.have || []).map(p => new RegExp(p, 'i')); cache.set(q, r); }
  return r.some(x => x.test(text));
}

/** The sentence around a span: what the writer has already said about it. */
export function sentenceAround(text: string, start: number, end: number): string {
  // A full stop inside a number ("0.3 seconds") does not end the sentence.
  const stop = /[!?\n]|\.(?:\s|$)/g;
  let a = 0, b = text.length, m: RegExpExecArray | null;
  while ((m = stop.exec(text))) {
    if (m.index < start) a = m.index + 1;
    else if (m.index >= end) { b = m.index; break; }
  }
  return text.slice(a, b);
}

const list = (xs: string[]) => (xs.length > 1 ? xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1] : xs[0] || '');

function fromProject(q: FollowUp, f: ProjectFacts): Pick<Ask, 'options' | 'filled'> {
  const opt = (values: string[]) => values.map(value => ({ label: value, value, project: true }));
  switch (q.project) {
    case 'colors': return f.colors.length ? { options: opt([list(f.colors.slice(0, 3))]), filled: list(f.colors.slice(0, 3)) } : { options: [] };
    case 'color': return { options: opt(f.colors.slice(0, 3)) };
    case 'fonts': return { options: opt(f.fonts.slice(0, 3)), filled: f.fonts[0] };
    case 'bpm': return { options: opt(f.bpm.slice(0, 2)), filled: f.bpm.length === 1 ? f.bpm[0] : undefined };
    case 'ratio': return { options: opt(f.ratios.slice(0, 3)), filled: f.ratios.length === 1 ? f.ratios[0] : undefined };
    default: return { options: [] };
  }
}

/** The questions still worth asking about a term. `said` is what the prompt already says about it (its sentence),
    so nothing gets asked twice; `ctx` lets the project answer first. */
export function questionsFor(term: Term, questions: Record<string, FollowUp>, said = '', ctx?: ProjectContext | null): Ask[] {
  return (term.asks || []).map(id => questions[id]).filter((q): q is FollowUp => !!q && !answered(q, said)).map(q => {
    const p = ctx?.facts ? fromProject(q, ctx.facts) : { options: [] };
    const own = new Set(p.options.map(o => o.value.toLowerCase()));
    return { q, options: [...p.options, ...q.options.filter(o => !own.has(o.value.toLowerCase()))], ...(p.filled ? { filled: p.filled } : {}) };
  });
}

/** The questions for a suggested term on a phrase, given what its sentence (and the wording it adds) already says. */
export function questionsForHit(text: string, hit: { start: number; end: number; kind: string }, term: Term, questions: Record<string, FollowUp>, ctx?: ProjectContext | null): Ask[] {
  const adds = hit.kind === 'term' || term.plainAdd ? '' : ' ' + (term.add || '');
  return questionsFor(term, questions, sentenceAround(text, hit.start, hit.end) + adds, ctx);
}

/** Tidy a typed answer: one line, no closing punctuation, and no repeat of the word the wording already has
    ("in teal" under "in {x}" becomes "teal"). */
function clean(raw: string, lead: string, quoted: boolean): string {
  let s = raw.replace(/\s+/g, ' ').trim().slice(0, 120);
  if (quoted) return s.replace(/^["“”']+|["“”']+$/g, '').trim();
  s = s.replace(/[.,;:!?]+$/, '');
  const l = lead.trim().toLowerCase();
  if (l && s.toLowerCase().startsWith(l + ' ')) s = s.slice(l.length + 1).trim();
  return s;
}

/** One answer as wording for the prompt, or '' when there is nothing to say. */
export function answerText(q: FollowUp, a: Answer | undefined): string {
  if (a == null) return '';
  if (q.say.includes('{x}')) {
    const [lead = '', tail = ''] = q.say.split('{x}'), quoted = lead.endsWith('“');
    const x = clean(Array.isArray(a) ? a.join(' ') : a, lead, quoted);
    return x ? lead + x + tail : '';
  }
  // "from {a} to {b}": either half can stand alone. "between {a} and {b}" needs both.
  const m = /^(\S+) (“?)\{a\}(”?) (\S+) “?\{b\}”?$/.exec(q.say);
  if (!m || !Array.isArray(a)) return '';
  const [, w1 = '', o = '', c = '', w2 = ''] = m;
  const x = clean(a[0], w1, !!o), y = clean(a[1], w2, !!o);
  if (w2 !== 'to' && !(x && y)) return '';
  return [x && `${w1} ${o}${x}${c}`, y && `${w2} ${o}${y}${c}`].filter(Boolean).join(' ');
}

const wordings = new WeakMap<FollowUp, RegExp>();
/** Matches this question's wording at the start of what follows a term, so the coach can recognise its own words. */
export function detailRe(q: FollowUp): RegExp {
  let r = wordings.get(q);
  if (!r) {
    const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const typed = '[^\\s,.;!?()]+(?: [^\\s,.;!?()]+){0,3}', known = q.options.map(o => esc(o.value)).sort((a, b) => b.length - a.length);
    const x = '(?:' + [...known, ...(q.placeholder && q.say !== '{x}' ? [typed] : [])].join('|') + ')';
    r = new RegExp('^,? ' + q.say.split(/(\{[xab]\})/).map(p => (p === '{x}' ? x : /^\{[ab]\}$/.test(p) ? typed : esc(p))).join(''), 'i');
    wordings.set(q, r);
  }
  return r;
}

/** The answer in force for a question: the writer's own, else what the project says. */
export const answerFor = (ask: Ask, answers: Answers = {}): Answer | undefined => answers[ask.q.id] ?? ask.filled;

/** All answers as wording that goes straight after the term: "from a circle to a star, in teal and pink". */
export function detailText(asks: Ask[], answers: Answers = {}): string {
  return asks.map(k => answerText(k.q, answerFor(k, answers))).filter(Boolean).join(', ');
}

/** A place where the prompt already names a term that could use more detail. Details go in at `end`. */
export interface NamedTerm { term: Term; start: number; end: number; asks: Ask[] }

const names = new WeakMap<Term, string[]>();
function namesOf(t: Term): string[] {
  let n = names.get(t);
  if (!n) { n = [t.name.replace(/\s*\(.*\)$/, ''), ...t.aliases].map(x => x.trim().toLowerCase()).filter(x => x.length > 2); names.set(t, n); }
  return n;
}
const isWord = (c: string | undefined) => !!c && /[\p{L}\p{N}]/u.test(c);
/** One-word names ("fade", "tilt") and synonyms ("background music") are also everyday wording, so they only count
    where the prompt uses them as a technique: "using ...", "(with ...". */
const PLACED = /(?:\busing|\((?:with|in|as|on)?(?: an?)?)\s*$/;

/** Terms the prompt already uses by name that still have open questions. `skip` leaves out terms already dealt with,
    `taken` leaves out stretches that already have a suggestion. */
export function namedTerms(text: string, terms: Term[], questions: Record<string, FollowUp>, opts: { ctx?: ProjectContext | null; skip?: Iterable<string>; taken?: { start: number; end: number }[] } = {}): NamedTerm[] {
  const low = text.toLowerCase(), skip = new Set(opts.skip || []);
  const found: Omit<NamedTerm, 'asks'>[] = [];
  for (const term of terms) {
    if (!term.asks || skip.has(term.id)) continue;
    let best: { start: number; end: number } | null = null;
    for (const [i, n] of namesOf(term).entries()) for (let at = low.indexOf(n); at >= 0; at = low.indexOf(n, at + 1)) {
      const end = at + n.length;
      if (isWord(low[at - 1]) || isWord(low[end])) continue;
      if ((i > 0 || !n.includes(' ')) && !PLACED.test(low.slice(Math.max(0, at - 14), at))) continue;
      if (!best || end - at > best.end - best.start) best = { start: at, end };
      break;
    }
    if (best) found.push({ term, ...best });
  }
  // Longest name first, so "whip pan transition" beats "whip pan".
  found.sort((a, b) => (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const kept: NamedTerm[] = [], hit = (a: { start: number; end: number }, b: { start: number; end: number }) => a.start < b.end && b.start < a.end;
  for (const f of found) {
    if (kept.some(k => hit(k, f)) || opts.taken?.some(t => hit(t, f))) continue;
    kept.push({ ...f, asks: questionsFor(f.term, questions, sentenceAround(text, f.start, f.end), opts.ctx) });
  }
  return kept.filter(k => k.asks.length).sort((a, b) => a.start - b.start);
}

/** Close a list of details with a comma when the sentence carries on. */
export function closeDetails(details: string, rest: string): string {
  return details.includes(', ') && /^\s+[\p{L}\p{N}]/u.test(rest) ? details + ',' : details;
}

/** The prompt with details added right after a term it already names. */
export function addDetails(text: string, spot: { end: number }, details: string): string {
  if (!details) return text;
  const rest = text.slice(spot.end);
  return text.slice(0, spot.end) + ' ' + closeDetails(details, rest) + rest;
}
