// Exports the coach's data as plain JSON for native apps (Bin Wizard is Rust + egui): terms, recipes, guides,
// the matching rules, and example prompts with the suggestions our engine makes, so a port can be checked
// against this one. Run: npm run export:native  ->  exports/native/
import { mkdirSync, writeFileSync } from 'node:fs';
import { areas, guides, questions, recipes, spiceLimit, spiceMoods, spiceNegations, spiceStops, spices, strength, terms, triggers } from '../packages/catalog/src/index.ts';
import { COMPACT_KEY, GLOSSARY_HEAD, LEVELS, compact, meaningExport, guessDetail, guessSubject, applySaved, find, findSaved, leadWording, padOptions, spiced, spiceShop, weave, recipeClause, type Hit, type SavedWord } from '../packages/coach/src/index.ts';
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
    'Negation: if the clause before a match (back to the last . ! ? ; , or newline; after a "but", only the part after it) has no/not/don\'t/do not/never/without/avoid/hate/stop/skip/less/nothing: terms -4, and recipe and guide matches are dropped.',
    'By meaning (see "meaning"): for each sentence, every term sharing at least 2 stems with it (2 of them from its core words) and scoring at least 7 becomes a kind "pair" span from the first to the last shared word, top 3 per sentence. Score = 2 + ctx + medium + project + not + negation as above, +1 if the meaning score is 12 or more, +2 if 14 or more. These spans never replace or block a cue span: they are only kept where nothing else overlaps.',
    'Pairs: for each [sideA, sideB] of a term, every A match and B match in the same sentence, not overlapping, at most 60 characters apart end to end, make a span covering both, kind "pair". The same skip applies: not when the span already contains the term\'s own name or synonym.',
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
  compact: {
    plan: 'Pro feature; free plan gets 1 compact copy per week. Offered beside the normal rewrite, for handing a prompt to another AI agent (chat and coding agents). Image and video generators should get the normal rewrite.',
    key: COMPACT_KEY,
    output: 'Line 1: key. Line 2: the writer\'s prompt unchanged. Then one line per subject, in prompt order: SUBJECT(STEP STEP ...)[@INTENSITY].',
    step: 'term-slug or term-slug: detail. A recipe adds its phases: each phase is its kept step slugs joined with " + ", phases joined with " > ", extra steps as a last phase. @INTENSITY (subtle|light|clear|strong|extreme) is the recipe slider value.',
    join: 'Two picks on one subject are joined with " > " when the text between their phrases has then/after/next/before/followed by/until/finally or a . or ;, else " + ".',
    slug: 'Term name, drop "(...)", drop apostrophes, lowercase, " / " -> "-", any run of other characters -> "-", trim "-". Subjects: spaces -> "-".',
    subject: 'A guess the writer can edit. Nouns are the word after the/a/an/my/our/your/this/that/these/those/his/her/their/its, skipping small adjectives and -ing words. Order: last noun in the phrase\'s own clause up to the phrase start (clauses split on , and but then while when so, and which/who start a clause) > first noun after the phrase in the same clause > last noun before it in the sentence > first noun after it in the sentence > "camera" if the sentence says camera > "shot". Pronouns it/them/they/he/she/him point to the first noun of the sentence holding the last earlier noun; which/who point to the noun just before. See packages/coach/src/compact.ts.',
    detail: 'Optional. The writer\'s follow-up answer if any; else "from the left/right/top/bottom/side/center" right after the phrase; else a direction word in the phrase (up, down, left, right, in, out, away, ...) ignoring phrasal verbs such as slows down or shows up, and dropped when the term name already has it.'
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
  meaning: {
    how: 'Tokens: words of 3+ letters split on hyphens, lowercased, minus stop_words; stem: synonyms first, then strip one suffix (ies->y if len>4; ing if len>5; ed, er, ly if len>4; est if len>5; es after sh/ch/ss/x/z; s unless ss), then a doubled last consonant, then a final e, then synonyms again; drop stems under 3 letters or in stop_words. Term score = sum over shared stems of idf[stem] * words[stem] (1.5 for name and other-name words, else 1). Exact code: packages/coach/src/meaning.ts.',
    min_words: 2, min_core_words: 2, min_score: 7, per_sentence: 3, ...meaningExport(terms)
  },
  glossary: { head: GLOSSARY_HEAD, line: '- TERM NAME (without trailing "(...)"): description', note: 'Optional, off by default: added under the copied prompt (written or Compact) for small or local models that may not know a term. Lists each term the writer added, once, in order.' },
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
  note: 'Generated by this engine (packages/coach). compact is the Pro compact form (without its key line), using the first term per phrase and recipes at intensity 3. start and end are UTF-16 offsets (the same as bytes for these ASCII prompts). A port matches when it finds the same spans, kinds and first term, and the same option set.',
  examples: EXAMPLES.map(prompt => {
    const hits = padOptions(find(prompt, terms, { triggers, recipes, guides, level: 'balanced', max: 4 }), terms, 4, [], triggers, prompt);
    const shopFor = (h: Hit) => {
      const term = h.terms[0]!, shop = spiceShop(prompt, { start: h.start, end: h.end, term, also: h.terms }, spices, terms, { triggers, recipes, guides });
      const extras = shop.pairs[0]?.pair.effects.map(e => e.with) || shop.items.slice(0, 2).map(i => i.with);
      return { pairs: shop.pairs.map(p => p.pair.id), first_items: shop.items.slice(0, 12).map(i => i.term.id), rewrite: h.phrase + spiced(leadWording(term, h.kind !== 'term'), extras) };
    };
    return {
      prompt,
      suggestions: hits.map(h => ({
        phrase: h.phrase, start: h.start, end: h.end, kind: h.kind, score: h.score,
        terms: h.terms.map(t => t.id), recipe: h.recipe?.id || null, guide: h.guide?.id || null,
        rewrite: h.kind === 'recipe' ? h.phrase + ' (' + recipeClause(h.recipe!, terms, { intensity: 3 }) + ')'
          : h.kind === 'guide' ? null : weave(h.phrase, h, h.terms[0]!),
        subject: h.kind === 'guide' ? null : guessSubject(prompt, h),
        detail: h.kind === 'guide' || h.kind === 'recipe' ? null : guessDetail(h, prompt, h.terms[0]) || null,
        spice: h.terms.length ? shopFor(h) : null,
      })),
      compact: compact(prompt, hits.filter(h => h.kind !== 'guide').map(h => ({ hit: h, term: h.kind === 'recipe' ? undefined : h.terms[0], recipe: h.kind === 'recipe' ? { intensity: 3 } : undefined })), terms, { key: false })
    };
  })
});

// "Spice it up": effects that lift a phrase, best matches first.
write('spice.json', {
  version: VERSION,
  limit: spiceLimit,
  matching: [
    'Skip a pair if its "medium" and the prompt\'s media (see rules.json; the project\'s if the prompt has none) do not overlap; a pair with an empty prompt medium passes, except pairs whose only medium is "ui", which need a ui prompt.',
    'Skip a pair if the prompt already contains the name (without a trailing "(...)") or a synonym of 4+ letters of either effect, or the project avoids either.',
    'Try the pair\'s cues in order, each left to right; use the first match that passes: not inside round brackets; no "not" word in its sentence; no negation among the last 5 words before it in the same clause (split on , ; :); mood "loud" is skipped when the sentence has a calm word and no loud word; mood "soft" is skipped when it has a loud word.',
    'Extend the match word by word to the end of its phrase: stop before a stop word or any of . , ; : ! ? ( ) [ ] quotes, dashes, newline.',
    'Best matches for a suggestion (its phrase and first term): pairs whose match starts in the phrase\'s sentence and either overlaps the phrase or starts in its clause (split on , ; : ( ) "and" "then"), and that don\'t contain the chosen term. Overlapping ones first, three at most.',
    'The rest of the shop is ranked by how closely terms are linked to the chosen one (related lists both ways, shared recipe steps, shared guide options, pairs containing it), divided by how many links the term has overall; then the other options for the phrase; then what those link to; then the same category. Leave out terms the prompt names, the project avoids, whose medium does not fit, or with a "not" word in the sentence. The reference is spiceShop in packages/coach/src/spice.ts; examples.json has the first 12 for every suggestion.',
    'Rewrite: put " (LEAD, plus A, B and C)" right after the phrase. LEAD is the chosen term (its "adds_after_goal" on goal and pair suggestions, else its name in lowercase) with any follow-up details. A pair\'s effect uses its "with" text; any other term uses its "adds_after_goal" without the leading "with " when it has one, else its name in lowercase.',
    '"limit" counts single effects (6 = 3 pairs, in any mix). More extras than that is a recipe: show the "whole meal" card. The first ones picked are the ones that stay.'
  ],
  calm: pats('spice:calm', spiceMoods.calm), loud: pats('spice:loud', spiceMoods.loud), negations: pats('spice:neg', spiceNegations), stop_words: spiceStops,
  pairs: spices.map(p => ({ id: p.id, name: p.name, why: p.why, mood: p.mood || null, medium: p.medium || null, cues: pats('spice:' + p.id, p.cues), not: pats('spice:' + p.id, p.not), effects: p.effects }))
});

// Saved words (Pro): the shape to store, the steps, and worked examples.
const SAVED: SavedWord[] = [
  { id: 'a', words: ['title', 'headline'], terms: ['maskreveal'] },
  { id: 'b', words: ['ball'], terms: ['hitstop', 'shake'] },
  { id: 'c', words: ['robot'], terms: [], recipe: { id: recipes[0]!.id, intensity: 4 } }
];
write('saved-words.json', {
  version: VERSION,
  shape: 'A list of { id, words: [string], terms: [term id], recipe?: { id, skip?, extra?, intensity? }, off?: bool }. Pro only. Any of "words" brings it along.',
  matching: [
    'Compare in lowercase. A word matches on its own (no letter, digit, underscore or hyphen on either side; one plural "s" is fine), outside round brackets, and not within 3 words after a negation (spice.json) in the same clause.',
    'Use the first match in the prompt. Skip it if something in round brackets already follows, if the entry is off, or if it was already applied to or undone in this prompt. Forget that once the prompt no longer uses the word.',
    'When two matches overlap, the longer one wins.',
    'Insert " (FIRST, plus SECOND and THIRD)" right after the word, or the recipe rewrite from rules.json (default intensity 3).',
    'While the writer is typing, wait until typing pauses (0.9 s here) and skip a word the cursor is still touching. Say what was added and offer Undo.'
  ],
  example: { saved: SAVED, prompts: ['The title slides in and a ball drops on the robot.', 'Two headlines, no title, no ball.', 'A titled subtitle.'].map(prompt => ({ prompt, result: applySaved(prompt, findSaved(prompt, SAVED, terms, recipes)) })) }
});

// Every pattern, for checking that a native regex engine accepts them all.
writeFileSync(`${OUT}/patterns.txt`, [...new Set(checked)].join('\n') + '\n');
console.log(`exports/native: ${terms.length} terms, ${recipes.length} recipes, ${guides.length} guides, ${new Set(checked).size} patterns, ${EXAMPLES.length} examples`);
