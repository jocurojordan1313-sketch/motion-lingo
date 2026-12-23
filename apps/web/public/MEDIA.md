# Demo videos and sounds

Every place a demo plays is an empty labeled square until this folder has a video for it.

Most demos are vector loops drawn in code: see `packages/loops/README.md`. `npm run loops` writes them here and fills in `media.json`, so do not edit those files by hand.

To add a video instead:
1. Put the file in `public/media/` (for example `media/hitstop.mp4`). Square, 1:1, 4 to 8 second loop, muted, under 2 MB works best.
2. Add a line to `media.json`, keyed by the term id:

```json
{ "hitstop": { "src": "media/hitstop.mp4", "poster": "media/hitstop.jpg" } }
```

That is all. Every page that shows the term (coach, library, term page, recipes) swaps the square for the looping video. Term ids are listed on each term page and in `packages/catalog`.

## Sounds

Terms in **Sound effects** and **Music and rhythm** show a waveform square instead of a video square. Add a sound the same way:

```json
{ "whoosh": { "src": "media/whoosh.mp3" } }
```

The square becomes a tap-to-play button (sounds never autoplay, and only one plays at a time). Keep clips short (1 to 6 seconds), normalised to about -14 LUFS, mp3 or m4a.

A video demo can carry a sound too. It plays muted and gets a small speaker button:

```json
{ "impacthit": { "src": "media/impacthit.mp4", "audio": "media/impacthit.mp3" } }
```
