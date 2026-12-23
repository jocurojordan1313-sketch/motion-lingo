# Motion lingo

A searchable library of motion, film, animation and design terms, plus a prompt coach that spots vague wording ("the ball squishes") and suggests the term pros use ("squash and stretch"), with the reason and an example.

## Layout

| Folder | What it is |
| --- | --- |
| `packages/coach-ui` | Drop-in coach for any app's prompt box (Bin Wizard, extension): highlights + suggestion cards, themed by the host's CSS variables. |
| `packages/brand` | Design tokens shared with Bin Wizard. **Edit `src/tokens.json`**, then `npm run tokens`. Also `ui.css` (buttons, cards, page flips, video slots) and small UI helpers. |
| `packages/catalog` | Every term. Core terms in `src/terms.ts`, the rest in `src/library/<category>.ts` (one compact entry per term: synonyms, cues, context, related terms). |
| `packages/coach` | The matcher: finds vague phrases, scores them with context, project briefs and the "how picky" level. No UI, no network. |
| `apps/web` | The web app: Coach, Library, term pages, Recipes and the Style guide. |
| `docs/project-context.md` | How Bin Wizard hands a project brief to Motion lingo. |

## Demo videos

Every example is a labeled square until a video exists. Add the file under `apps/web/public/media/` and one line to `apps/web/public/media.json`; see `apps/web/public/MEDIA.md`. No page code changes.

## Commands

```
npm install
npm run dev        # web app
npm run check      # typecheck, catalog validator, tests
npm run tokens     # rebuild tokens.css after editing tokens.json
```

## Adding terms

Add an entry to the right `packages/catalog/src/library/*.ts` file, then `npm run validate`. The validator checks ids, regexes, links between terms, and that plain sentences never trigger suggestions.
