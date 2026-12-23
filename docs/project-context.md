# Chamotion Lingo project context format

Chamotion Lingo reads a project brief or style guide and uses it to choose and explain suggestions.
Bin Wizard (or any app) can hand a project over in this format.

## Ways to hand it over
1. **Upload a file.** A `.json` file in the format below, or a plain `.txt` / `.md` brief.
2. **Embedded.** When Motion lingo runs inside Bin Wizard, post a message to its frame:
   `frame.contentWindow.postMessage({ type: 'motion-lingo:project', project: {...} }, '*')`
3. **Paste.** Paste the brief or style guide into the Project context box.
4. **Handoff document from an AI agent.** Ask the agent working on the project (Claude Projects, Claude Code, ChatGPT, Cursor and so on) for a handoff document; the app has a "Copy the ask" button with the wording. Upload or paste it under *Handoff document from AI agent*, or post it to the frame:
   `frame.contentWindow.postMessage({ type: 'motion-lingo:handoff', name: 'Rust Knight trailer', text: '# ...markdown...' }, '*')`
   Several documents can be added. `parseHandoff()` in `packages/coach/src/context.ts` keeps sections about the goal, audience, tone, mood, style, references, deliverables and things to avoid, and drops code blocks and sections about set-up, files, repos, tests and logs. JSON handoffs work too: string fields with those names are kept.

## Format
```json
{
  "name": "Rust Knight trailer",
  "source": "bin-wizard",
  "brief": "What the project is, who it's for, length, platforms.",
  "styleGuide": "Look, mood, palette, references, do's and don'ts.",
  "medium": ["game", "video"],
  "moods": ["gritty, real", "intense, impactful"],
  "styles": ["anime", "cinematic"],
  "pace": "fast",
  "avoid": ["glitch", "fisheye"],
  "colors": ["navy #14215C", "yellow #FFDD00"],
  "fonts": ["Shrikhand", "Figtree"]
}
```
Only `brief` or `styleGuide` is needed. The other fields are optional: anything left out is read from the text.

- `medium`: any of `game`, `video`, `ui`, `illustration`.
- `moods`, `styles`, `pace`: labels from `MotionContext.LEX` in context.js (for example "premium, clean", "retro", "slow").
- `avoid`: term ids from terms.js. A brief can also say it in words ("avoid glitch effects", "no cute bouncy stuff").

- `colors`, `fonts`: answer follow-up questions such as "Which colours?". Left out, they are read from lines about colour, palettes and fonts, along with a tempo ("128 BPM") and a frame shape ("9:16").

## How it's used
- Follow-up questions a term asks ("Which colours?", "What kind of lettering?") are filled in from the project first. The writer can change or clear them.
- The brief's medium fills in when the prompt doesn't say what it's for.
- Terms that fit the brief's mood, style and pace score higher, and their "Why" line names the brief's own words.
- Terms the brief rules out are hidden, with "your brief says to avoid it" as the reason.
- "Picked for this project" lists the best-fitting techniques before you type anything.
- "Ask Claude" and "Read it with Claude" include the project, so Claude's advice ties every suggestion to it.
