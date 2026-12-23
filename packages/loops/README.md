# Loops

Short looping vector demos, one per term, drawn in code. Colors and lettering come from the brand tokens through `palette.json`, so a brand change means running one command, not redrawing.

- `npm run loops` writes each loop and its still to `apps/web/public/media`, lists them in `media.json`, and refreshes `QUEUE.md`.
- `npm run sounds` makes the clips for sound and music terms. Run it before `npm run loops`. Add term ids to make only those: `npm run sounds -- foley braam`.
  - Nothing is sampled or licensed. `scripts/sounds/kit.ts` is a small synthesizer (tones, noise, drums, bells, strings, brass, rooms, filters), and the other files in that folder build one clip per term from it.
  - It needs ffmpeg, and [flite](http://cmuflite.org) for the spoken words (`apt install flite`; free to use, change and sell). The app itself needs neither: the finished mp3 files are in the repository.
  - Loop and clip share the same timing in seconds. How loud each clip is over time is saved in `src/levels.json`, and `src/ear.ts` uses it to draw the strip at the bottom and to move mouths and speakers, so the picture follows the real sound.
  - For a new sound term, add the loop first (the clip takes its length from it), run `npm run sounds -- <id>`, then `npm run loops`.
- `npm run loops:preview` builds a phone-friendly gallery in `packages/loops/dist/preview`.

## Adding one

Add `loop(termId, seconds, background, stillMoment, () => [...])` to the category file in `src/loops`. Everything can be a function of `t`, which runs 0 to 1 across the loop, and must end where it began. `src/parts.ts` has people, props and lettering; `src/motion.ts` has easing, springs and shakes.

A loop earns its place when someone who has never heard the term can tell it apart from its neighbors: show what is particular to it, exaggerate that one thing, and keep the rest still. Do not reuse one animation under two names.
