/** Where a term is normally used. */
export type Medium = 'game' | 'video' | 'ui' | 'illustration';

export const CATEGORIES = [
  'Web & UI motion', 'Animation principles', 'Editing transitions', 'Kinetic type', 'Illustration',
  'Game animation', 'Camera and shots', 'Lenses and equipment', 'Composition',
  'Lighting', 'Color and grade', 'VFX and compositing', 'Sound effects', 'Music and rhythm'
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Regex source, matched case-insensitively on word boundaries. */
export type Pattern = string;

export interface Term {
  id: string;
  name: string;
  cat: Category;
  desc: string;
  aliases: string[];
  tools: string[];
  /** Copy-ready prompt wording that uses the term. */
  snippet: string;
  /** Wording that replaces a vague phrase in the prompt. */
  swap: string;
  /** Vague phrases people type when they don't know the term. */
  cues: Pattern[];
  /** Goal phrases ("look powerful") this term helps achieve. */
  goals?: Pattern[];
  /** Everyday phrasings that make this term one of the options for a phrase, without ever being the top pick. */
  alt?: Pattern[];
  /** What gets added after a goal phrase. */
  add?: string;
  /** Prototype-only CSS demo HTML (styles in demos.css). The apps show a video slot instead. */
  demo?: string;
  /** Ids of terms this one is often used with, or is easily confused with. */
  related?: string[];
  /** Link to an explainer video search. */
  learn: string;
  /** Ids of follow-up questions worth asking once this term is chosen, most important first (see followups.ts). */
  asks?: string[];
  /** Use the term's name instead of `add` once follow-up answers give the detail. */
  plainAdd?: boolean;
}

/** Something a project's brief or style guide can answer. */
export type ProjectFact = 'colors' | 'color' | 'fonts' | 'bpm' | 'ratio';

/** A short, optional question that pins a term down ("What shape to what shape?"). */
export interface FollowUp {
  id: string;
  ask: string;
  /** Wording added right after the term. {x} is the answer; a from/to question uses {a} and {b} instead. */
  say: string;
  /** Ready answers: `value` is what goes into `say`. */
  options: { label: string; value: string }[];
  /** Set when a typed answer is welcome: an example answer. */
  placeholder?: string;
  /** Example for the second half of a from/to question. */
  placeholder2?: string;
  /** Complete patterns (case-insensitive) that mean the sentence already answers it. */
  have?: Pattern[];
  /** What the project context can answer it with. */
  project?: ProjectFact;
}

export interface TermTriggers {
  /** Two loose ideas near each other in a sentence, either order. */
  pairs?: [Pattern[], Pattern[]][];
  /** Words anywhere in the prompt that make the term more likely. */
  ctx?: Pattern[];
  /** Words in the same sentence that rule the term out. */
  not?: Pattern[];
  /** Overrides the category's medium. */
  medium?: Medium[];
}

export interface Triggers {
  media: Record<Medium, Pattern[]>;
  catMedium: Record<Category, Medium[] | null>;
  terms: Record<string, TermTriggers>;
}

export interface RecipePhase { name: string; items: [termId: string | null, note: string][] }
export interface Recipe { id: string; goal: string; medium: string; cues: Pattern[]; phases: RecipePhase[] }

export interface GuideOption { label: string; hint: string; phrase: string; terms: string[] }
export interface Guide { id: string; word: string; cues: Pattern[]; options: GuideOption[] }
export interface Strength { label: string; phrase: string }
export interface Area { label: string; cats: Category[] | null }

export interface CategorySources { books: string[]; watch: [label: string, url: string][]; hint: string }
