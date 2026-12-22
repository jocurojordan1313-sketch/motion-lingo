// Compact authoring format for library terms. One entry = one term plus its triggers.
// Synonyms: `aka` (other names pros use) and `cues` (how people describe it without the word).
// Context: `ctx` (words that make it more likely), `not` (words that rule it out),
// `pairs` (two loose ideas in one sentence), `goals` (what it helps achieve), `related` (term ids).
import type { Category, Medium, Pattern, Term, TermTriggers } from '../types.ts';

export interface Entry {
  id: string;
  name: string;
  desc: string;
  aka?: string[];
  cues?: Pattern[];
  goals?: Pattern[];
  add?: string;
  swap?: string;
  snippet?: string;
  tools?: string[];
  ctx?: Pattern[];
  not?: Pattern[];
  pairs?: [Pattern[], Pattern[]][];
  medium?: Medium[];
  related?: string[];
  /** Override the batch category for one entry. */
  cat?: Category;
}

const TOOLS: Record<Category, string[]> = {
  'Web & UI motion': ['CSS', 'Figma', 'Framer'],
  'Animation principles': ['After Effects', 'Blender', 'Toon Boom'],
  'Editing transitions': ['Premiere Pro', 'DaVinci Resolve', 'Final Cut Pro'],
  'Kinetic type': ['After Effects', 'Cavalry', 'Figma'],
  Illustration: ['Procreate', 'Photoshop', 'Illustrator'],
  'Game animation': ['Unity', 'Unreal', 'Godot'],
  'Camera and shots': ['Any camera', 'Blender', 'Unreal'],
  'Lenses and equipment': ['Any camera', 'Blender', 'Unreal'],
  Composition: ['Any camera', 'Photoshop', 'Blender'],
  Lighting: ['On set', 'Blender', 'Unreal'],
  'Color and grade': ['DaVinci Resolve', 'Premiere Pro', 'Photoshop'],
  'VFX and compositing': ['After Effects', 'Nuke', 'Blender'],
  'Sound effects': ['Audition', 'Reaper', 'Pro Tools'],
  'Music and rhythm': ['Premiere Pro', 'DaVinci Resolve', 'Ableton Live'],
};
const HINT: Record<Category, string> = {
  'Web & UI motion': 'UI animation', 'Animation principles': 'animation', 'Editing transitions': 'video editing',
  'Kinetic type': 'kinetic typography', Illustration: 'illustration', 'Game animation': 'game animation',
  'Camera and shots': 'cinematography', 'Lenses and equipment': 'camera lens', Composition: 'composition',
  Lighting: 'film lighting', 'Color and grade': 'color grading', 'VFX and compositing': 'VFX', 'Sound effects': 'sound design', 'Music and rhythm': 'music editing',
};
const lower = (s: string) => s.replace(/\s*\(.*\)$/, '').replace(/^[A-Z](?![A-Z])/, c => c.toLowerCase());

export function define(batchCat: Category, entries: Entry[]): { terms: Term[]; triggers: Record<string, TermTriggers> } {
  const terms: Term[] = [], triggers: Record<string, TermTriggers> = {};
  for (const e0 of entries) {
    const e = e0, cat = e0.cat || batchCat;
    const n = lower(e.name);
    terms.push({
      id: e.id, name: e.name, cat, desc: e.desc,
      aliases: e.aka || [],
      tools: e.tools || TOOLS[cat],
      snippet: e.snippet || `Use ${n}: ${e.desc.charAt(0).toLowerCase()}${e.desc.slice(1)}`,
      swap: e.swap || `with ${n}`,
      cues: e.cues || [],
      ...(e.goals ? { goals: e.goals, add: e.add || `with ${n}` } : {}),
      ...(e.related ? { related: e.related } : {}),
      learn: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${e.name.replace(/\s*\(.*\)$/, '')} ${HINT[cat]} explained`),
    });
    const tr: TermTriggers = {};
    if (e.pairs) tr.pairs = e.pairs;
    if (e.ctx) tr.ctx = e.ctx;
    if (e.not) tr.not = e.not;
    if (e.medium) tr.medium = e.medium;
    if (Object.keys(tr).length) triggers[e.id] = tr;
  }
  return { terms, triggers };
}
