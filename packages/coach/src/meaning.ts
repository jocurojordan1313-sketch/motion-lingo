/* Matching by meaning, without AI: compares the words of a sentence with the words each term is explained in
   (its name, other names, description and cue phrases). Words are reduced to a stem ("darker" -> "dark") and to a
   shared synonym ("huge" -> "big"), and rare words count for more than common ones (IDF). It finds phrasings no
   cue was written for, such as "the edges of the frame get darker" -> Vignette. It is a fallback: a written cue
   always beats it, and it needs two or more meaningful words in common before it speaks. */
import type { Term } from '@motion-lingo/catalog';

const STOP = new Set(('a an the and or but if then so of to in on at by for with from into onto over under up down out off as is are was were be been being ' +
  'it its it\'s this that these those there here he she him her his hers they them their we our us you your i me my mine ' +
  'do does did doing done have has had having can could will would should shall may might must just very really quite ' +
  'some any all each every no not more most less least much many few lot lots bit little than too also even still ' +
  'like make makes making made want wants need needs get gets getting got go goes going went come comes coming came ' +
  'look looks looking looked feel feels feeling felt seem seems kind sort thing things way one ones something everything ' +
  'what when where which who why how while after before about again around through between same other another ' +
  'use used using add adding show shows showing shown let lets put puts take takes keep keeps give gives start starts ' +
  'video shot shots scene scenes frame frames screen picture image clip moment time part effect effects style look ' +
  'please want try trying think know see sees seen saw say says said tell').split(/\s+/));
const SYN: Record<string, string> = {
  huge: 'big', large: 'big', giant: 'big', massive: 'big', enormous: 'big', tall: 'big',
  tiny: 'small', little: 'small', mini: 'small', miniature: 'small',
  quick: 'fast', quickly: 'fast', rapid: 'fast', speedy: 'fast', snappy: 'fast',
  slowly: 'slow', gentle: 'slow', gently: 'slow', calm: 'slow',
  darken: 'dark', shadowy: 'dark', dim: 'dark', black: 'dark',
  bright: 'light', glowing: 'glow', glows: 'glow', shine: 'glow', shiny: 'glow', shining: 'glow',
  blurry: 'blur', blurred: 'blur', fuzzy: 'blur', unfocused: 'blur', soft: 'soft',
  sharp: 'focus', focused: 'focus', crisp: 'focus',
  photo: 'image', photograph: 'image', picture: 'image',
  colour: 'color', colours: 'color', colors: 'color', tone: 'color', tones: 'color', hue: 'color',
  letter: 'text', letters: 'text', word: 'text', words: 'text', title: 'text', headline: 'text', heading: 'text', caption: 'text', type: 'text', typed: 'text', typing: 'text',
  music: 'music', song: 'music', track: 'music', tune: 'music',
  noise: 'sound', audio: 'sound', sounds: 'sound',
  quiet: 'quiet', quieter: 'quiet', softer: 'quiet', lower: 'quiet',
  loud: 'loud', louder: 'loud',
  wobble: 'wobble', wobbly: 'wobble', wiggle: 'wobble', jiggle: 'wobble', jelly: 'wobble',
  shaky: 'shake', shaking: 'shake', shakes: 'shake', jolt: 'shake', tremble: 'shake', rumble: 'shake',
  spin: 'rotate', spins: 'rotate', spinning: 'rotate', rotating: 'rotate', turn: 'rotate', twirl: 'rotate',
  appear: 'appear', appears: 'appear', show: 'appear', reveal: 'appear', reveals: 'appear', pops: 'pop',
  disappear: 'vanish', vanish: 'vanish', vanishes: 'vanish',
  edge: 'edge', edges: 'edge', corners: 'edge', corner: 'edge', border: 'edge',
  person: 'subject', character: 'subject', actor: 'subject', hero: 'subject', player: 'subject',
  camera: 'camera', cam: 'camera', lens: 'lens',
  game: 'game', level: 'game', enemy: 'game', boss: 'game',
  button: 'button', icon: 'button',
  cut: 'cut', cuts: 'cut', edit: 'cut', edits: 'cut'
};

/** A crude English stemmer, enough to join darker/darken/dark and bounces/bouncing/bounce. */
export function stem(w: string): string {
  w = w.toLowerCase().replace(/[’']s?$/, '');
  if (SYN[w]) return SYN[w]!;
  let s = w;
  if (s.length > 4 && s.endsWith('ies')) s = s.slice(0, -3) + 'y';
  else if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith('ed')) s = s.slice(0, -2);
  else if (s.length > 4 && s.endsWith('er')) s = s.slice(0, -2);
  else if (s.length > 5 && s.endsWith('est')) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith('ly')) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('es') && /(?:sh|ch|ss|x|z)es$/.test(s)) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('s') && !s.endsWith('ss')) s = s.slice(0, -1);
  if (s.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(s)) s = s.slice(0, -1); // stopp -> stop
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1); // bounce/bounc
  return SYN[s] || s;
}

export interface Token { stem: string; start: number; end: number }
export function tokens(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(/[A-Za-z][A-Za-z’'-]*/g)) {
    for (const part of m[0].split('-')) {
      const lw = part.toLowerCase();
      if (lw.length < 3 || STOP.has(lw)) continue;
      const s = stem(lw);
      if (s.length < 3 || STOP.has(s)) continue;
      out.push({ stem: s, start: m.index!, end: m.index! + m[0].length });
    }
  }
  return out;
}

/** Plain words from a regex cue: "(?:dark|darker) (?:edges|corners)" -> "dark darker edges corners". */
const cueWords = (p: string) => p.replace(/\\[bsdw]/g, ' ').replace(/\(\?[:!=<]+/g, ' ').replace(/[()[\]{}|?*+.^$\\]/g, ' ');

export interface MeaningIndex { terms: Term[]; bag: Map<string, number>[]; idf: Map<string, number>; core: Set<string>[] }
/** A meaning match needs this many shared words that come from the term's names or cue phrases, not only its description. */
const CORE_MIN = 2;
const cache = new WeakMap<Term[], MeaningIndex>();

export function meaningIndex(terms: Term[]): MeaningIndex {
  const hit = cache.get(terms); if (hit) return hit;
  const bag = terms.map(t => {
    const w = new Map<string, number>();
    const put = (text: string, weight: number) => { for (const tk of tokens(text)) w.set(tk.stem, Math.max(w.get(tk.stem) || 0, weight)); };
    put(t.desc, 1);
    for (const c of [...t.cues, ...(t.goals || [])]) put(cueWords(c), 1);
    put([t.name, ...t.aliases].join(' '), 1.5);
    return w;
  });
  // Core words: from the name, other names and cue phrases (not only the description). A match needs one.
  const core = terms.map(t => new Set(tokens([t.name, ...t.aliases, ...t.cues.map(cueWords), ...(t.goals || []).map(cueWords)].join(' ')).map(x => x.stem)));
  const df = new Map<string, number>();
  for (const b of bag) for (const k of b.keys()) df.set(k, (df.get(k) || 0) + 1);
  const N = terms.length, idf = new Map<string, number>();
  for (const [k, n] of df) idf.set(k, Math.log((N + 1) / (n + 0.5)));
  const ix = { terms, bag, idf, core };
  cache.set(terms, ix);
  return ix;
}

export interface MeaningHit { term: Term; start: number; end: number; strength: number; words: string[] }

/** Terms whose explanation shares enough rare words with one sentence of the text. */
export function byMeaning(text: string, ix: MeaningIndex, opts: { minWords?: number; minScore?: number; perSentence?: number } = {}): MeaningHit[] {
  const minWords = opts.minWords ?? 2, minScore = opts.minScore ?? 7, per = opts.perSentence ?? 3;
  const out: MeaningHit[] = [];
  const sentences = [...text.matchAll(/[^.!?\n]+/g)];
  for (const sm of sentences) {
    const tks = tokens(sm[0]).map(t => ({ ...t, start: t.start + sm.index!, end: t.end + sm.index! }));
    if (tks.length < 2) continue;
    const scored: MeaningHit[] = [];
    ix.terms.forEach((term, i) => {
      const b = ix.bag[i]!;
      const seen = new Map<string, Token>();
      for (const t of tks) if (b.has(t.stem) && !seen.has(t.stem)) seen.set(t.stem, t);
      if (seen.size < minWords) return;
      if ([...seen.keys()].filter(k => ix.core[i]!.has(k)).length < CORE_MIN) return;
      let sc = 0;
      for (const [k] of seen) sc += (ix.idf.get(k) || 0) * b.get(k)!;
      if (sc < minScore) return;
      const pos = [...seen.values()];
      const start = Math.min(...pos.map(p => p.start)), end = Math.max(...pos.map(p => p.end));
      scored.push({ term, start, end, strength: sc, words: [...seen.keys()] });
    });
    scored.sort((a, b) => b.strength - a.strength);
    out.push(...scored.slice(0, per));
  }
  return out;
}

/** For the export: everything a native port needs to match by meaning exactly like this one. */
export function meaningExport(terms: Term[]) {
  const ix = meaningIndex(terms);
  return {
    stop_words: [...STOP].sort(),
    synonyms: SYN,
    idf: Object.fromEntries([...ix.idf].map(([k, v]) => [k, Math.round(v * 1000) / 1000])),
    terms: Object.fromEntries(terms.map((t, i) => [t.id, { words: Object.fromEntries(ix.bag[i]!), core: [...ix.core[i]!] }]))
  };
}
