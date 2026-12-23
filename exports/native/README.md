# Chamotion Lingo coach data for native apps

Plain JSON made from the same catalog and engine as the web app, Claude connector and `@motion-lingo/coach-ui`.
Made for Bin Wizard (Rust + egui), usable by any app. Regenerate with `npm run export:native`.

| File | What it holds |
| --- | --- |
| `terms.json` | 1,318 terms: id, name, category, description, prompt_wording, also_called, replaces_vague_wording, adds_after_goal, tools, related, learn_url |
| `followups.json` | Optional follow-up questions ("What shape to what shape?"): wording, ready answers, patterns that mean it was already said, and how to place the answer. Terms point to them with `follow_ups` |
| `recipes.json` | Effect recipes: goal, cues, phases with steps (term id + note), and the 5 intensity words |
| `guides.json` | Guided picks for vague words like "bold": options, strength, areas |
| `rules.json` | The matching rules as data: every pattern per term (cues, goals, alt, pairs, ctx, not, medium), media words, category media, levels, scores, tie order, rewrite templates, project brief words (project_lex), and the scoring steps in plain words |
| `examples.json` | 25 prompts with the exact suggestions this engine gives (spans, kinds, scores, term options, rewrite, subject, detail, compact form). Use as a conformance test |
| `spice.json` | "Spice it up": 28 pairs of effects, the actions they suit, the wording to insert, how the shop is ranked, and how many extras count as a recipe |
| `saved-words.json` | Saved words (Pro): the shape to store, the matching steps, and worked examples |
| `patterns.txt` | Every pattern once, one per line, for a regex compile check |

## Matching by meaning, negation and explain
`rules.json` -> `meaning` holds the stop words, synonyms, IDF weights and each term's word bag, so a port can find
terms from how they are described ("the edges of the frame get darker" -> Vignette) exactly like this engine. These
matches only fill gaps; a cue match always wins. Clauses that say not to ("no lens flares") are scored down or
dropped (see `scoring`). `rules.json` -> `glossary` describes the optional "explain each term" lines added under a
copied prompt, for small or local models. Test prompts and scores: `research/eval/`.

## Compact form (Pro)
A second way to copy a prompt, for handing it to another AI agent: each effect is attached to what it applies to,
`title(anticipation > ease-in: up + mask-reveal)`. `:` adds a detail, `+` means at the same time, `>` means then,
`@strong` is a recipe's intensity. The copy starts with a one-line key so an agent that has never seen the format can
read it, then the writer's prompt, then one line per subject. The subject is a guess (rules in `rules.json` ->
`compact`), so the writer can change it, and a detail can be typed or come from a term's follow-up answers.
Pro only, with 1 free copy per week on the free plan. Not in the public Claude connector.

## Regex in Rust
All 3,464 patterns compile with the `regex` crate (no lookaround, no backreferences; the export refuses any that
would need them), and on every example prompt they match exactly the same text as in JavaScript.
`scripts/check-rust-regex` is the check (`cargo run --release -- ../../exports/native`). The recipe:
wrap each pattern as `\b(?:PATTERN)\b`, replace `\b` with `(?-u:\b)`, `\w` with `[0-9A-Za-z_]` and `\d` with `[0-9]`
(JavaScript's are ASCII-only), keep Unicode on, and build with `RegexBuilder::case_insensitive(true)`.
Rust reports byte offsets; `examples.json` gives UTF-16 offsets, which are the same for its ASCII prompts.

## Size
About 1.3 MB as written, about 250 KB gzipped (terms 150 KB, rules 75 KB). Leave out `learn_url` and `tools` to save more.

## Ownership
Everything here was written for this project (term descriptions, rules, recipes, examples). Term names are
the industry's own vocabulary, checked against public glossaries in `research/sources`. No third-party text,
art or samples are included. The repository has no licence file yet, so all rights stay with its owner.
