# Coach test set

`npm run eval` scores the prompt coach on prompts written the way non-experts talk, with no AI involved.

- `cases.txt` (339 prompts): used to find gaps and tune. Cues in `packages/catalog/src/library/plain.ts` came from here.
- `holdout.txt` (138 prompts): written before any tuning and never used to pick cues. Its score is the honest
  number for prompts the coach has never seen. Keep it that way: when you fix something it shows, move those lines to
  cases.txt and write new held-out ones.

Both include notes and brainstorm-style text and plain sentences that should get no suggestion.

```
npm run eval                                        # cases.txt, balanced
npm run eval -- research/eval/holdout.txt --level=light
npm run eval -- --misses                            # every miss, false alarm and unwanted term
npm run eval -- --write                             # save research/eval/scores.md
```

A suggestion counts when an expected term is the top pick of a phrase (or, for "offered", one of its options), or
when the prompt already names that term, because the coach rightly stays quiet then.

## Results, 2026-12-23 (held-out set, balanced level)

| | Before | After |
| --- | --- | --- |
| Right term is the top pick | 34.5% (39/113) | 67.3% (76/113) |
| Right term is offered at all | 35.4% (40/113) | 69.9% (79/113) |
| Plain sentences with a wrong suggestion | 4.5% (1/22) | 9.1% (2/22) |
| Unwanted terms offered | 0% (0/5) | 0% (0/5) |

Light level (for notes and brainstorm areas): top pick 16.8% → 42.5%, false alarms 0% → 4.5% (1/22).
Tuning set, balanced: top pick 48.8% → 86.7%, offered 50.4% → 89.5%, false alarms 7.7% → 17.9%.

What changed: matching by meaning (`packages/coach/src/meaning.ts`), "don't / no / avoid" handling, and about 100
everyday phrasings as cues. Meaning matches only fill gaps and never replace a cue match.
