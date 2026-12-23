/* Project context: reads a project brief or style guide and turns it into parameters the coach uses.
   The project format is also what Bin Wizard hands over (see docs/project-context.md). */
import type { Medium, Term } from '@motion-lingo/catalog';

export type ParamKind = 'mood' | 'style' | 'pace';
export interface LexEntry { kind: ParamKind; words: string; label: string; terms: string[] }

/** Words a brief might use -> the parameter they set and the terms they point to. */
export const LEX: LexEntry[] = [
  { kind: 'mood', words: 'gritty|raw|real|authentic|documentary', label: 'gritty, real', terms: ['handheld', 'tracking', 'jumpcut', 'ecu'] },
  { kind: 'mood', words: 'epic|grand|heroic|powerful|bold|blockbuster', label: 'epic, powerful', terms: ['hero', 'establishing', 'dollyzoom', 'anamorphic', 'maskreveal'] },
  { kind: 'mood', words: 'premium|luxur(?:y|ious)|elegant|high[- ]end|sleek|polished|minimal(?:ist)?|clean', label: 'premium, clean', terms: ['easing', 'stagger', 'maskreveal', 'negative', 'dof', 'symmetry'] },
  { kind: 'mood', words: 'cute|playful|fun|whimsical|friendly|cartoony|bubbly', label: 'playful, cute', terms: ['squash', 'overshoot', 'followthrough', 'arcs', 'idle'] },
  { kind: 'mood', words: 'tense|suspense(?:ful)?|thriller|horror|creepy|eerie|dark|ominous|unsettling', label: 'tense, dark', terms: ['dutch', 'ecu', 'framewithin', 'dollyzoom', 'silhouette', 'handheld'] },
  { kind: 'mood', words: 'calm|peaceful|serene|dreamy|soft|gentle|nostalgic|melancholy|lonely', label: 'calm, dreamy', terms: ['dissolve', 'dof', 'negative', 'easing', 'thirds'] },
  { kind: 'mood', words: 'intense|aggressive|hard[- ]hitting|impactful|punchy|action|combat|fight(?:ing)?', label: 'intense, impactful', terms: ['hitstop', 'shake', 'impactframe', 'crashzoom', 'smear', 'debris', 'knockback'] },
  { kind: 'mood', words: 'funny|comedy|comedic|humou?r(?:ous)?|meme', label: 'comedic', terms: ['smashcut', 'crashzoom', 'jumpcut', 'iris'] },
  { kind: 'style', words: 'anime|manga|shonen', label: 'anime', terms: ['impactframe', 'speedlines', 'twos', 'smear'] },
  { kind: 'style', words: 'retro|vintage|vhs|80s|90s|y2k', label: 'retro', terms: ['glitch', 'iris', 'wipe', 'fisheye', 'typewriter'] },
  { kind: 'style', words: 'tech|techy|cyber(?:punk)?|futuristic|sci-?fi|digital|hacker', label: 'tech, sci-fi', terms: ['glitch', 'typewriter', 'anamorphic', 'skeleton'] },
  { kind: 'style', words: 'hand[- ]drawn|sketch(?:y)?|doodle|organic|handmade|stop[- ]motion|paper', label: 'hand-drawn', terms: ['lineboil', 'drawon', 'twos'] },
  { kind: 'style', words: 'cinematic|filmic|film look|movie', label: 'cinematic', terms: ['anamorphic', 'dof', 'rackfocus', 'tracking', 'establishing'] },
  { kind: 'style', words: 'wes anderson|symmetrical|storybook|whimsical framing', label: 'symmetrical, storybook', terms: ['symmetry', 'birdseye', 'whip'] },
  { kind: 'style', words: 'kinetic|typograph(?:y|ic)|lyric video|text[- ]heavy|captions?', label: 'type-driven', terms: ['kinetic', 'maskreveal', 'typewriter', 'stagger'] },
  { kind: 'style', words: 'skate|street|music video|hip[- ]hop', label: 'street, music video', terms: ['fisheye', 'whip', 'jumpcut', 'handheld'] },
  { kind: 'style', words: 'miniature|toy|diorama', label: 'miniature', terms: ['tiltshift', 'birdseye', 'macro'] },
  { kind: 'style', words: 'product|commercial|ad|unboxing', label: 'product, commercial', terms: ['macro', 'dof', 'rackfocus', 'easing'] },
  { kind: 'pace', words: 'fast[- ]paced|fast|energetic|high[- ]energy|quick cuts|hype|snappy', label: 'fast', terms: ['jumpcut', 'whip', 'smashcut', 'crashzoom', 'speedlines', 'kinetic'] },
  { kind: 'pace', words: 'slow[- ]paced|slow|lingering|contemplative|relaxed|meditative', label: 'slow', terms: ['dissolve', 'establishing', 'easing', 'negative'] }
];

const MEDIA: Record<Medium, string> = {
  game: 'game|gameplay|player|combat|level|sprite|unity|unreal|roblox|godot|rpg|platformer',
  video: 'video|film|movie|trailer|music video|reel|tiktok|youtube|commercial|documentary|vlog|edit|footage',
  ui: 'website|web|app|ui|ux|landing page|dashboard|interface|onboarding',
  illustration: 'illustration|comic|manga|anime|cartoon|poster|drawing'
};
const GENERIC = /^(?:shot|lens|frame|camera|cross|linear|shape|screen|impact|ease|timing|animating|over|high|extreme|rule|infinite|staggered|draw|damage|crash|speed|match|jump|smash|hero|dutch|rack|tracking|wide|shallow|anamorphic|macro|leading|negative|symmetrical)$/;
const AVOID = /\b(?:avoid|don'?t use|do not use|no|never|without|stay away from|not too)\b([^.!?\n;]*)/gi;
/** An avoid clause ends where the brief turns back to what it wants ("..., but keep it calm"). */
const clauseEnd = (c: string) => c.split(/,\s*(?:but|keep|use|make|we want|go for|instead)\b|\b(?:but|instead)\b/i)[0];
const re = (s: string) => new RegExp('\\b(?:' + s + ')\\b', 'gi');
function found(src: string, text: string): string[] {
  const r = re(src), out = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = r.exec(text))) out.add(m[0].toLowerCase());
  return [...out];
}

/** A project as handed over by a person, a file, an AI agent handoff or Bin Wizard. Only brief or styleGuide is needed. */
export interface Project {
  name?: string;
  source?: string;
  brief?: string;
  styleGuide?: string;
  medium?: Medium[];
  moods?: string[];
  styles?: string[];
  pace?: string | null;
  avoid?: string[];
  /** Project colours and fonts, e.g. ["navy #14215C", "yellow"] and ["Shrikhand"]. Left out, they are read from the text. */
  colors?: string[];
  fonts?: string[];
  /** Parameter labels the person removed. */
  removed?: string[];
}

/** Plain facts in the brief that can answer a follow-up question. */
export interface ProjectFacts { colors: string[]; fonts: string[]; bpm: string[]; ratios: string[] }

export interface ParsedBrief {
  medium: Medium[];
  moods: string[];
  styles: string[];
  pace: string | null;
  avoid: string[];
  /** Parameter key -> the brief's own words that set it. */
  evidence: Record<string, string[]>;
  facts: ProjectFacts;
}

export interface ProjectContext extends ParsedBrief {
  name: string;
  source: string;
  brief: string;
  styleGuide: string;
  removed: string[];
}

export interface ProjectPick { term: Term; pts: number; why: string[] }

const HUE = '(?:(?:dark|light|deep|bright|warm|cool|soft|pale|hot|electric|neon|muted|dusty|burnt|royal|sky|navy|forest|lime|off)[ -])?(?:red|orange|yellow|green|teal|cyan|blue|navy|purple|violet|pink|magenta|gold|silver|black|white|gr[ae]y|brown|beige|cream|turquoise|coral|crimson|amber|lavender|mint|charcoal|ivory|burgundy|olive|peach|maroon|indigo)';
const FONT = "[A-Z][A-Za-z0-9'-]*(?: (?:[A-Z][A-Za-z0-9'-]*|[0-9]+))*";
const uniqCI = (xs: string[]) => xs.filter((x, i) => xs.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);

/** Colours, fonts, tempo and frame shape a brief states outright. Colour names count only where the brief is talking
    about colour, so "a red car chase" is not a palette. */
export function projectFacts(text: string): ProjectFacts {
  const colors: string[] = [], fonts: string[] = [];
  let topic = false;
  for (const line of text.split(/\n/)) {
    // A "Colors" heading covers the lines under it until the next blank line.
    if (!line.trim()) { topic = false; continue; }
    const heading = /^[#*\s]*(?:(?:brand|main|project|our|the)\s+)?(?:colou?rs?|palette|colou?r palette)[*:\s]*$/i.test(line);
    if (heading) { topic = true; continue; }
    for (const s of line.split(/[!?;]|\.(?:\s|$)/)) {
      const about = topic || /\b(?:colou?rs?|palettes?)\b/i.test(s);
      const r = new RegExp('(?:\\b(' + HUE + ')\\b)?[\\s:=(`\\-–]*(#(?:[0-9a-f]{6}|[0-9a-f]{3})\\b)|\\b(' + HUE + ')\\b', 'gi');
      for (const m of s.matchAll(r)) {
        if (m[2]) colors.push(m[1] ? m[1].toLowerCase() + ' ' + m[2] : m[2]);
        else if (about && m[3]) colors.push(m[3].toLowerCase());
      }
    }
    for (const s of line.split(/;|\.(?:\s|$)/)) {
      const m = /\b(?:fonts?|typefaces?|typography)\b\**\s*(?:is|are|:|=|-|–)\**\s*(.+)$/i.exec(s);
      if (m) for (const part of m[1]!.split(/,|\/|\band\b|&|\+/)) {
        const f = new RegExp('^\\W*(?:(?:[Tt]itles?|[Hh]ead(?:ing|line)s?|[Bb]ody|[Tt]ext)\\s*[:=]?\\s*)?(' + FONT + ')').exec(part.trim());
        if (f) fonts.push(f[1]!);
      }
      for (const x of s.matchAll(new RegExp('\\b(' + FONT + ') (?:font|typeface|for (?:the )?(?:titles?|headings?|headlines?|body|text))\\b', 'g'))) fonts.push(x[1]!.replace(/^(?:Use|Set|The|A|Fonts?|Our)\s+/, ''));
    }
  }
  const bpm = [...text.matchAll(/\b([0-9]{2,3})\s*bpm\b/gi)].map(m => m[1] + ' BPM');
  const ratios = [...text.matchAll(/\b(9:16|16:9|1:1|4:5|4:3|21:9|2\.39:1|2\.35:1|1\.85:1)(?![0-9])/g)].map(m => m[1]!);
  if (!ratios.length && /\bvertical (?:video|format|frame)\b/i.test(text)) ratios.push('9:16');
  return { colors: uniqCI(colors).slice(0, 6), fonts: uniqCI(fonts).slice(0, 4), bpm: uniqCI(bpm), ratios: uniqCI(ratios) };
}

export function parseBrief(text: string, terms: Term[] = []): ParsedBrief {
  const out: ParsedBrief = { medium: [], moods: [], styles: [], pace: null, avoid: [], evidence: {}, facts: { colors: [], fonts: [], bpm: [], ratios: [] } };
  if (!text || !text.trim()) return out;
  for (const [k, src] of Object.entries(MEDIA) as [Medium, string][]) {
    const w = found(src, text);
    if (w.length) { out.medium.push(k); out.evidence['medium:' + k] = w; }
  }
  // Words inside "avoid" clauses don't count as wanted.
  let wanted = text;
  const avoidText: string[] = [];
  AVOID.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = AVOID.exec(text))) {
    const c = clauseEnd(m[1]);
    avoidText.push(c);
    wanted = wanted.replace(m[0].slice(0, m[0].length - m[1].length) + c, ' ');
  }
  out.facts = projectFacts(wanted);
  for (const e of LEX) {
    const w = found(e.words, wanted);
    if (!w.length) continue;
    out.evidence[e.kind + ':' + e.label] = w;
    if (e.kind === 'mood') out.moods.push(e.label);
    else if (e.kind === 'style') out.styles.push(e.label);
    else if (!out.pace) out.pace = e.label;
  }
  const av = avoidText.join(' . ').toLowerCase();
  for (const t of terms) {
    const names = [t.name, ...t.aliases].map(n => n.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim()).filter(n => n.length > 3);
    const first = t.name.toLowerCase().split(/[^a-z]+/)[0];
    if (first.length > 4 && !GENERIC.test(first)) names.push(first);
    if (names.some(n => new RegExp('\\b' + n + '\\b').test(av))) out.avoid.push(t.id);
  }
  for (const e of LEX) {
    const w = found(e.words, av);
    if (!w.length) continue;
    out.evidence['avoid:' + e.label] = w;
    out.avoid.push(...e.terms);
  }
  return out;
}

const uniq = <T>(a: (T | null | undefined)[]) => [...new Set(a.filter((x): x is T => x != null && x !== ''))];

/** Merge what the text says with what the project states directly. */
export function buildContext(p: Project, terms: Term[]): ProjectContext {
  const parsed = parseBrief([p.brief, p.styleGuide].filter(Boolean).join('\n\n'), terms);
  return {
    name: p.name || '', source: p.source || 'manual', brief: p.brief || '', styleGuide: p.styleGuide || '',
    medium: uniq<Medium>([...(p.medium || []), ...parsed.medium]),
    moods: uniq<string>([...(p.moods || []), ...parsed.moods]),
    styles: uniq<string>([...(p.styles || []), ...parsed.styles]),
    pace: p.pace || parsed.pace,
    avoid: uniq<string>([...(p.avoid || []), ...parsed.avoid]),
    evidence: parsed.evidence, removed: p.removed || [],
    facts: { ...parsed.facts, colors: p.colors?.length ? p.colors : parsed.facts.colors, fonts: p.fonts?.length ? p.fonts : parsed.facts.fonts }
  };
}

/** Terms the project points to, best first, each with the brief's own words as the reason. */
export function projectPicks(ctx: ProjectContext, terms: Term[]): ProjectPick[] {
  const byId = new Map(terms.map(t => [t.id, t]));
  const score = new Map<string, ProjectPick>();
  const labels: [ParamKind, string][] = [
    ...ctx.moods.map(l => ['mood', l] as [ParamKind, string]),
    ...ctx.styles.map(l => ['style', l] as [ParamKind, string]),
    ...(ctx.pace ? [['pace', ctx.pace] as [ParamKind, string]] : [])
  ].filter(([, l]) => !ctx.removed.includes(l));
  for (const [kind, label] of labels) {
    const e = LEX.find(x => x.kind === kind && x.label === label);
    if (!e) continue;
    const words = ctx.evidence[kind + ':' + label] || [label];
    e.terms.forEach((id, i) => {
      const term = byId.get(id);
      if (!term || ctx.avoid.includes(id)) return;
      const s = score.get(id) || { term, pts: 0, why: [] };
      s.pts += 3 - Math.min(i, 2) * 0.5;
      s.why.push(kind + ' “' + words.slice(0, 2).join('”, “') + '”');
      score.set(id, s);
    });
  }
  return [...score.values()].sort((a, b) => b.pts - a.pts);
}

/** What a handoff document from an AI agent project (Claude Projects, Claude Code, ChatGPT, Cursor and so on)
    contributes: its title and the parts that describe the creative work. Set-up, code and file lists are dropped. */
export interface Handoff { name: string; text: string; kept: string[]; dropped: string[] }

const KEEP = /goal|aim|purpose|overview|summary|brief|context|background|vision|concept|story|script|audience|tone|mood|style|look|feel|brand|visual|design|motion|animation|music|sound|deliverable|requirement|constraint|avoid|don'?t|decision|colou?r|palette|typograph|font|direction|reference|scope|creative|shot|scene|edit/i;
const DROP = /setup|set-up|install|environment|dependenc|code|file|folder|repo|command|api|test|bug|todo|log|changelog|credential|secret|token/i;

export function parseHandoff(raw: string, fallbackName = 'Agent handoff'): Handoff {
  const text = raw.replace(/\r\n?/g, '\n').trim();
  if (text.startsWith('{')) {
    try {
      const j = JSON.parse(text) as Record<string, unknown>;
      const pick = Object.entries(j).filter(([k, v]) => typeof v === 'string' && KEEP.test(k) && !DROP.test(k));
      const name = String(j.name || j.title || j.project || fallbackName);
      return { name, text: pick.map(([, v]) => v as string).join('\n\n'), kept: pick.map(([k]) => k), dropped: Object.keys(j).filter(k => !pick.some(([p]) => p === k)) };
    } catch { /* not JSON after all: read it as text */ }
  }
  const noCode = text.replace(/```[\s\S]*?```/g, '').replace(/`([^`]*)`/g, (_, c: string) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : ''));
  const lines = noCode.split('\n');
  const title = lines.find(l => /^#\s+\S/.test(l))?.replace(/^#\s+/, '').trim();
  const sections: { head: string; body: string[] }[] = [{ head: '', body: [] }];
  for (const l of lines) {
    const h = /^#{2,6}\s+(.*)$/.exec(l) || /^\*\*(.+?)\*\*:?\s*$/.exec(l.trim());
    if (h) sections.push({ head: h[1]!.trim(), body: [] });
    else if (!/^#\s/.test(l)) sections[sections.length - 1]!.body.push(l);
  }
  const kept: string[] = [], dropped: string[] = [], out: string[] = [];
  for (const s of sections) {
    const body = s.body.join('\n').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^\s*[-*+]\s+/gm, '').replace(/\|/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (!body) continue;
    const keep = !s.head || (KEEP.test(s.head) && !DROP.test(s.head)) || (!DROP.test(s.head) && sections.length <= 2);
    (keep ? kept : dropped).push(s.head || 'Intro');
    if (keep) out.push(body);
  }
  return { name: title || fallbackName, text: out.join('\n\n'), kept, dropped };
}
