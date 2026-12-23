// Exports the coach's data as plain JSON for native apps (Bin Wizard is Rust + egui): terms, recipes, guides,
// the matching rules, and example prompts with the suggestions our engine makes, so a port can be checked
// against this one. Run: npm run export:native  ->  exports/native/
import { mkdirSync, writeFileSync } from 'node:fs';
import { areas, guides, recipes, spiceLimit, spiceMoods, spiceNegations, spiceShown, spiceStops, spices, strength, terms, triggers } from '../packages/catalog/src/index.ts';
import { LEVELS, applySpice, find, findSpice, padOptions, weave, recipeClause } from '../packages/coach/src/index.ts';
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
    learn_url: t.learn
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
    'Each term pattern (cues -> kind "term", goals -> kind "goal") is scanned over the whole prompt. Skip a match if the matched text already contains the term\'s own name or a synonym of 4+ letters (also_called).',
    'Score = base_score[kind] + number of the term\'s "ctx" patterns found anywhere in the prompt (at most 2) + medium bonus.',
    'Medium bonus: the prompt\'s media are the keys of "media" whose words occur in the prompt (or, if none, the project\'s medium). The term\'s media are its own "medium" or else category_medium[category] (null = any). Shared medium: +1. No shared medium while both are known: -1. Otherwise 0.',
    'Project: +1 if the term is among the project picks (lex below), -5 if the project says to avoid it.',
    '"not" words in the same sentence as the match (split on . ! ? and newline): -3.',
    'Pairs: for each [sideA, sideB] of a term, every A match and B match in the same sentence, not overlapping, at most 60 characters apart end to end, make a span covering both, kind "pair". The same skip applies: not when the span already contains the term\'s own name or synonym.',
    'Recipes: each recipe cue match is a span of kind "recipe" with score 4. Guides: each cue match is kind "guide", score 3.',
    'Group candidates by (start, end, kind). Keep candidates with score >= levels[level].min, best first; keep 1 for recipe and guide spans, else up to the max asked for (levels[level].max by default).',
    'Overlapping spans: sort by score desc, then exact phrase before pair, then longer span, then tie_rank, then earlier start; keep a span unless it overlaps one already kept. If more options than the level max are wanted, terms of a losing term or goal span are added as extra options to the span that beat it.',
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
    const spice = findSpice(prompt, spices, terms, { triggers });
    return {
      prompt,
      spice: spice.map(h => ({ pair: h.pair.id, phrase: h.phrase, start: h.start, end: h.end, rewrite: applySpice(prompt, spice, h.pair.effects.map(e => ({ pair: h.pair, term: e.term }))).text })),
      suggestions: hits.map(h => ({
        phrase: h.phrase, start: h.start, end: h.end, kind: h.kind, score: h.score,
        terms: h.terms.map(t => t.id), recipe: h.recipe?.id || null, guide: h.guide?.id || null,
        rewrite: h.kind === 'recipe' ? h.phrase + ' (' + recipeClause(h.recipe!, terms, { intensity: 3 }) + ')'
          : h.kind === 'guide' ? null : weave(h.phrase, h, h.terms[0]!)
      }))
    };
  })
});

// "Spice it up": pairs of effects for actions in the prompt.
write('spice.json', {
  version: VERSION,
  limit: spiceLimit, shown: spiceShown,
  matching: [
    'Skip a pair if its "medium" and the prompt\'s media (see rules.json; the project\'s if the prompt has none) do not overlap; a pair with an empty prompt medium passes, except pairs whose only medium is "ui", which need a ui prompt.',
    'Skip a pair if the prompt already contains the name (without a trailing "(...)") or a synonym of 4+ letters of either effect, or the project avoids either.',
    'Try the pair\'s cues in order, each left to right; use the first match that passes: not inside round brackets; no "not" word in its sentence; no negation among the last 5 words before it in the same clause (split on , ; :); mood "loud" is skipped when the sentence has a calm word and no loud word; mood "soft" is skipped when it has a loud word.',
    'Extend the match word by word to the end of its phrase: stop before a stop word or any of . , ; : ! ? ( ) [ ] quotes, dashes, newline.',
    'Group matches by phrase end, groups ordered by their first pair\'s position in this file. Take one from each group in turn, skipping a pair that repeats an effect already taken. Show "shown" at a time.',
    'Rewrite: insert " with A", " with A and B" or " with A, B and C" at the phrase end, using each effect\'s "with" text. If the writer\'s next word is already "with", write " with A, B and" in its place.',
    'After a rewrite, drop coach suggestions that overlap any inserted "with" text.',
    'More picks than "limit" is a recipe: show the "whole meal" card. The first ones picked are the ones that stay.'
  ],
  calm: pats('spice:calm', spiceMoods.calm), loud: pats('spice:loud', spiceMoods.loud), negations: pats('spice:neg', spiceNegations), stop_words: spiceStops,
  pairs: spices.map(p => ({ id: p.id, name: p.name, why: p.why, mood: p.mood || null, medium: p.medium || null, cues: pats('spice:' + p.id, p.cues), not: pats('spice:' + p.id, p.not), effects: p.effects }))
});

// Every pattern, for checking that a native regex engine accepts them all.
writeFileSync(`${OUT}/patterns.txt`, [...new Set(checked)].join('\n') + '\n');
console.log(`exports/native: ${terms.length} terms, ${recipes.length} recipes, ${guides.length} guides, ${new Set(checked).size} patterns, ${EXAMPLES.length} examples`);
