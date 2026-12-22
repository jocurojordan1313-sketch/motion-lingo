# Loops

Short looping vector demos, one per term, drawn in code. Colors and lettering come from the brand tokens through `palette.json`, so a brand change means running one command, not redrawing.

- `npm run loops` writes each loop and its still to `apps/web/public/media`, lists them in `media.json`, and refreshes `QUEUE.md`.
- `npm run sounds` makes the clips for sound and music terms (needs ffmpeg). Run it before `npm run loops`.
- `npm run loops:preview` builds a phone-friendly gallery in `packages/loops/dist/preview`.

## Adding one

Add `loop(termId, seconds, background, stillMoment, () => [...])` to the category file in `src/loops`. Everything can be a function of `t`, which runs 0 to 1 across the loop, and must end where it began. `src/parts.ts` has people, props and lettering; `src/motion.ts` has easing, springs and shakes.

A loop earns its place when someone who has never heard the term can tell it apart from its neighbors: show what is particular to it, exaggerate that one thing, and keep the rest still. Do not reuse one animation under two names.
