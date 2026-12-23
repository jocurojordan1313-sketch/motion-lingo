# @motion-lingo/coach-ui

The Chamotion Lingo coach as a drop-in for any app's prompt box (Bin Wizard, a browser extension, any web page).
It underlines vague wording in your textarea and fills a panel with suggestion cards: several term options per
phrase, a demo slot, a big title with "More details", recipes whose steps can be removed or added with an
intensity slider, and guided picks for words like "bold". Adding a suggestion rewrites the prompt around the
writer's own words. Everything runs in the page: no network, no account, no per-request limits.

```js
import { attachCoach } from '@motion-lingo/coach-ui';      // or dist/chamotion-coach.js (one ES module, no build step)
import '@motion-lingo/coach-ui/coach-ui.css';
import '@motion-lingo/coach-ui/followups.css';

const coach = attachCoach(document.querySelector('textarea'), {
  panel: document.querySelector('#suggestions'),
  project: { name: 'Rust Knight trailer', brief: '...' },  // optional: brief, styleGuide, medium, moods, avoid
  handoffs: [markdownFromAnAgent],                        // optional: AI agent handoff documents
  renderMedia: term => `<video src="loops/${term.id}.mp4" autoplay muted loop playsinline></video>`, // optional
  onChange: text => saveDraft(text)                       // called after the coach rewrites the prompt
});
coach.setLevel('eager'); coach.applyAll(); coach.destroy();
```

## Theming
Colors and fonts are CSS variables, so the host's tokens decide the look. Bin Wizard, for example:
```css
:root { --cl-accent: #5B3FD9; --cl-on-accent: #fff; --cl-surface-alt: #ece6ff; }
```
The full list is at the top of `src/coach-ui.css`. Unset variables fall back to the Bin Suite tokens (navy, cream,
Shrikhand, Figtree), so a host that already loads `@motion-lingo/brand/tokens.css` needs nothing. Load the fonts in the host.

## Build
`npm run bundle -w @motion-lingo/coach-ui` writes `dist/chamotion-coach.js` (about 560 KB, about 190 KB gzipped,
the whole term catalog included) and `dist/coach-ui.css`. `demo/index.html` shows it in a Bin Wizard-style page.
