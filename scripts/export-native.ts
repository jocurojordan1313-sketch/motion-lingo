// Exports the coach's data as plain JSON for native apps (Bin Wizard is Rust + egui): terms, recipes, guides,
// the matching rules, and example prompts with the suggestions our engine makes, so a port can be checked
// against this one. Run: npm run export:native  ->  exports/native/
import { mkdirSync, writeFileSync } from 'node:fs';
import { areas, guides, questions, recipes, strength, terms, triggers } from '../packages/catalog/src/index.ts';
import { LEVELS, find, padOptions, weave, recipeClause } from '../packages/coach/src/index.ts';
import { LEX } from '../packages/coach/src/context.ts';

const OUT = 'exports/native';
const VERSION = 1;
mkdirSync(OUT, { recursive: true });
const write = (name: string, data: unknown) => writeFileSync(`${OUT}/${name}`, JSON.stringify(data, null, name === 'examples.json' ? 1 : 0) + '\n');

/** Rust's `regex` crate has no lookaround or backreferences. The export refuses any pattern that uses them. */
const UNSUPPORTED = /\(\?<?[=!]|\(\?<[a-z]|\\[1-9]|\\k</i;
const checked: string[] = [];
const pat = (where: string, src: string) => {
  if (UNSUPPORTED.test(src)) throw new Error(`${where}: pattern uses lookaround or a backreference, which Rust's regex crate can't run: ${src}`);
  checked.push(src);
  return src;
};
const pats = (where: string, list?: string[]) => (list || []).map(s => pat(where, s));

/** Follow-up patterns are complete already, so they stay out of patterns.txt, which gets wrapped in \b. */
const whole = (where: string, src: string) => { pat(where, src); checked.pop(); return src; };

write('terms.json', {
  version: VERSION,
  count: terms.length,
  terms: terms.map(t => ({
    id: t.id,
    name: t.name,
    category: t.cat,
    description: t.desc,
    prompt_wording: t.snippet,
    also_called: t.aliases,
    replaces_vague_wording: t.swap,
    adds_after_goal: t.add || null,
    tools: t.tools,
    related: (t.related || []).filter(id => terms.some(x => x.id === id)),
    learn_url: t.learn,
    follow_ups: t.asks || [],
    name_only_when_detailed: !!t.plainAdd
  }))
});

write('followups.json', {
  version: VERSION,
  how: [
    'Each term in terms.json lists the ids of its questions in follow_ups, most important first. Every question is optional.',
    'Skip a question when any "already_said" pattern matches the sentence holding the phrase (plus adds_after_goal for goal and pair matches, unless name_only_when_detailed). These patterns are complete: do not wrap them in \\b. Match case-insensitively.',
    'Fill {x}, or {a} and {b}, in "say" with the option value or the typed answer. A typed answer is welcome when "placeholder" is set. Trim it, drop closing punctuation, and drop a repeat of the word before the blank ("in teal" under "in {x}" becomes "teal").',
    'If only one half of a "from {a} to {b}" question is answered, use only that half. "between {a} and {b}" needs both.',
    'Join the answers with ", " and put them right after the term, before any closing bracket: "PHRASE, using shape morph from a circle to a star, in teal and pink". For goal and pair matches use the plain term name instead of adds_after_goal when name_only_when_detailed is true.',
    '"project" names the project fact that can answer it: colors (up to three, joined), color (offer each one), fonts (the first), bpm or ratio (when the project states exactly one).'
  ],
  questions: Object.values(questions).map(q => ({
    id: q.id, ask: q.ask, say: q.say, options: q.options,
    placeholder: q.placeholder || null, placeholder2: q.placeholder2 || null,
    already_said: (q.have || []).map(p => whole('followup:' + q.id, p)), project: q.project || null
  }))
});

write('recipes.json', {
  version: VERSION,
  intensity: ['subtle', 'light', 'clear', 'strong', 'extreme'],
  recipes: recipes.map(r => ({
    id: r.id, goal: r.goal, medium: r.medium, cues: pats('recipe:' + r.id, r.cues),
    phases: r.phases.map(ph => ({ name: ph.name, steps: ph.items.map(([term, note]) => ({ term, note })) }))
  }))
});

write('guides.json', {
  version: VERSION,
  strength, areas,
  guides: guides.map(g => ({ id: g.id, word: g.word, cues: pats('guide:' + g.id, g.cues), options: g.options }))
});

write('rules.json', {
  version: VERSION,
  regex: {
    dialect: 'Each pattern is a fragment. Compile it as \\b(?:PATTERN)\\b, case-insensitive. Joined lists (pair sides, "not", media) are alternatives joined with |.',
    rust: 'All patterns compile with the regex crate and match exactly as in JavaScript on examples.json (checked by scripts/check-rust-regex). Recipe: replace \\b with (?-u:\\b), \\w with [0-9A-Za-z_], \\d with [0-9] (JavaScript\'s are ASCII), keep Unicode on, RegexBuilder::case_insensitive(true). Offsets in Rust are bytes; in examples.json they are UTF-16 (same for ASCII).',
    note: 'A match with zero length is skipped. Matches are found left to right, without overlap, per pattern.'
  },
  levels: LEVELS,
  base_score: { recipe: 4, term: 3, goal: 3, guide: 3, pair: 2 },
  tie_rank: ['recipe', 'term', 'goal', 'guide', 'pair'],
  scoring: [
    'Each term pattern (cues -> kind "term", goals -> kind "goal") is scanned over the whole prompt. Skip a match if it overlaps the term\'s own name or a synonym of 4+ letters (also_called) in the prompt.',
    'Score = base_score[kind] + number of the term\'s "ctx" patterns found anywhere in the prompt (at most 2) + medium bonus.',
    'Medium bonus: the prompt\'s media are the keys of "media" whose words occur in the prompt (or, if none, the project\'s medium). The term\'s media are its own "medium" or else category_medium[category] (null = any). Shared medium: +1. No shared medium while both are known: -1. Otherwise 0.',
    'Project: +1 if the term is among the project picks (lex below), -5 if the project says to avoid it.',
    '"not" words in the same sentence as the match (split on . ! ? and newline): -3.',
    'Pairs: for each [sideA, sideB] of a term, every A match and B match in the same sentence, not overlapping, at most 60 characters apart end to end, make a span covering both, kind "pair".',
    'Recipes: each recipe cue match is a span of kind "recipe" with score 4. Guides: each cue match is kind "guide", score 3.',
    'Group candidates by (start, end, kind). Keep candidates with score >= levels[level].min, best first; keep 1 for recipe and guide spans, else up to the max asked for (levels[level].max by default).',
    'Overlapping spans: sort by score desc, then exact phrase before pair, then longer span, then tie_rank, then earlier start; keep a span unless it overlaps one already kept. If more options than the level max are wanted, terms of a losing term or goal span are added as extra options to the span that beat it.',
    'Wording the coach already added is left alone: drop any match that overlaps ", using TERM NAME" plus its follow-up details, or a bracket that starts with a term name, an adds_after_goal, a guide phrase or "INTENSITY intensity", and any match that ends right where such wording starts.',
    'Options: a term or goal span with fewer options than wanted may also offer any other term whose cues, goals or "alt" patterns match the phrase or a stretch of its sentence overlapping it, unless that term\'s "not" words match. Related terms of the top pick and its category come first. Never offer a term only because it is related.'
  ],
  rewrite: {
    term: 'PHRASE, using TERM NAME (lowercase, without any trailing "(...)")',
    goal_or_pair: 'PHRASE (adds_after_goal, or the term name in lowercase)',
    recipe: 'PHRASE (INTENSITY intensity; phase: step names, ...; also extra steps)',
    guide: 'PHRASE (built from the chosen option, strength and area; see guides.json)'
  },
  category_medium: triggers.catMedium,
  media: Object.fromEntries(Object.entries(triggers.media).map(([k, v]) => [k, pats('media:' + k, v as string[])])),
  terms: Object.fromEntries(terms.map(t => {
    const tr = triggers.terms[t.id] || {};
    return [t.id, {
      cues: pats('cue:' + t.id, t.cues),
      goals: pats('goal:' + t.id, t.goals),
      alt: pats('alt:' + t.id, t.alt),
      pairs: (tr.pairs || []).map(([a, b]) => [pats('pair:' + t.id, a), pats('pair:' + t.id, b)]),
      ctx: pats('ctx:' + t.id, tr.ctx),
      not: pats('not:' + t.id, tr.not),
      medium: tr.medium || null
    }];
  })),
  project_lex: LEX.map(e => ({ kind: e.kind, label: e.label, words: pat('lex:' + e.label, e.words), terms: e.terms }))
});

// Example prompts, with what this engine suggests for each at the balanced level, 4 options per phrase.
const EXAMPLES = [
  'The letters show up one by one, then a ball drops in and squishes when it lands.',
  'The title slides up and slows down at the end.',
  'When the hero punches the robot, I want the hit to feel hard.',
  'I want them to look powerful, and I want to show how huge the city behind them is.',
  'The camera slides away really fast to the next shot, which fades into the end card.',
  'The ending should feel lonely and a little dreamy.',
  'The background is blurry and the colours look washed out.',
  'Logo intro for my channel. I want it to be bold.',
  'The camera follows her down the hallway and then spins around her.',
  'Cards show up one by one when the page loads, and the button bounces when you hover it.',
  'The screen shakes when the bomb goes off and everything freezes for a second.',
  'A whoosh when the title flies in, then a deep boom on the logo.',
  'The music gets quieter whenever someone talks.',
  'Make the shot look like an old film with grain and scratches.',
  'The camera zooms in while moving back so the room seems to stretch.',
  'We cut from the door closing to the door opening in another house.',
  'Her face is lit from one side so half of it is in shadow.',
  'The sky turns orange and pink right before sunset.',
  'Text types itself out letter by letter on the screen.',
  'The character leans back before jumping forward.',
  'The scene goes black and white except for the red coat.',
  'Everything moves in slow motion as the glass shatters.',
  'The camera is tilted so the horizon slants and it feels uneasy.',
  'The menu slides in from the side and the rest of the page dims.',
  'The coin pops up with a little sparkle when you collect it.'
];
write('examples.json', {
  version: VERSION,
  level: 'balanced', options: 4,
  note: 'Generated by this engine (packages/coach). start and end are UTF-16 offsets (the same as bytes for these ASCII prompts). A port matches when it finds the same spans, kinds and first term, and the same option set.',
  examples: EXAMPLES.map(prompt => {
    const hits = padOptions(find(prompt, terms, { triggers, recipes, guides, level: 'balanced', max: 4 }), terms, 4, [], triggers, prompt);
    return {
      prompt,
      suggestions: hits.map(h => ({
        phrase: h.phrase, start: h.start, end: h.end, kind: h.kind, score: h.score,
        terms: h.terms.map(t => t.id), recipe: h.recipe?.id || null, guide: h.guide?.id || null,
        rewrite: h.kind === 'recipe' ? h.phrase + ' (' + recipeClause(h.recipe!, terms, { intensity: 3 }) + ')'
          : h.kind === 'guide' ? null : weave(h.phrase, h, h.terms[0]!)
      }))
    };
  })
});

// Every pattern, for checking that a native regex engine accepts them all.
writeFileSync(`${OUT}/patterns.txt`, [...new Set(checked)].join('\n') + '\n');
console.log(`exports/native: ${terms.length} terms, ${recipes.length} recipes, ${guides.length} guides, ${new Set(checked).size} patterns, ${EXAMPLES.length} examples`);
