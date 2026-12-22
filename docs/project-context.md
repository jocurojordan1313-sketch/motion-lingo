# Motion lingo project context format

Motion lingo reads a project brief or style guide and uses it to choose and explain suggestions.
Bin Goblin (or any app) can hand a project over in this format.

## Ways to hand it over
1. **Upload a file.** A `.json` file in the format below, or a plain `.txt` / `.md` brief.
2. **Embedded.** When Motion lingo runs inside Bin Goblin, post a message to its frame:
   `frame.contentWindow.postMessage({ type: 'motion-lingo:project', project: {...} }, '*')`
3. **Paste.** Paste the brief or style guide into the Project context box.

## Format
```json
{
  "name": "Rust Knight trailer",
  "source": "bin-goblin",
  "brief": "What the project is, who it's for, length, platforms.",
  "styleGuide": "Look, mood, palette, references, do's and don'ts.",
  "medium": ["game", "video"],
  "moods": ["gritty, real", "intense, impactful"],
  "styles": ["anime", "cinematic"],
  "pace": "fast",
  "avoid": ["glitch", "fisheye"]
}
```
Only `brief` or `styleGuide` is needed. The other fields are optional: anything left out is read from the text.

- `medium`: any of `game`, `video`, `ui`, `illustration`.
- `moods`, `styles`, `pace`: labels from `MotionContext.LEX` in context.js (for example "premium, clean", "retro", "slow").
- `avoid`: term ids from terms.js. A brief can also say it in words ("avoid glitch effects", "no cute bouncy stuff").

## How it's used
- The brief's medium fills in when the prompt doesn't say what it's for.
- Terms that fit the brief's mood, style and pace score higher, and their "Why" line names the brief's own words.
- Terms the brief rules out are hidden, with "your brief says to avoid it" as the reason.
- "Picked for this project" lists the best-fitting techniques before you type anything.
- "Ask Claude" and "Read it with Claude" include the project, so Claude's advice ties every suggestion to it.
