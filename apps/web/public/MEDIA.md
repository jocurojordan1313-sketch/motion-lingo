# Demo videos

Every place a demo plays is an empty labeled square until this folder has a video for it.

To add one:
1. Put the file in `public/media/` (for example `media/hitstop.mp4`). Square, 1:1, 4 to 8 second loop, muted, under 2 MB works best.
2. Add a line to `media.json`, keyed by the term id:

```json
{ "hitstop": { "src": "media/hitstop.mp4", "poster": "media/hitstop.jpg" } }
```

That is all. Every page that shows the term (coach, library, term page, recipes) swaps the square for the looping video. Term ids are listed on each term page and in `packages/catalog`.
