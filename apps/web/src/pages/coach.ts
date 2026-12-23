import { INTENSITY, LEVELS, addDetails, apply, compact, withGlossary, guessDetail, guessSubject, padOptions, buildContext, buildGuide, detailText, find, guideAreas, leadWording, namedTerms, parseHandoff, projectPicks, questionsForHit, recipeClause, weave, weaveRecipe, type Answers, type Hit, type Level, type NamedTerm, type Project, type ProjectContext, type ProjectPick, type RecipeChoice } from '@motion-lingo/coach';
import { followUpsHTML, wireFollowUps } from '@motion-lingo/coach-ui/followups';
import type { Recipe, Term } from '@motion-lingo/catalog';
import { access } from '../access.ts';
import { sprint, startSprint, toast } from '@motion-lingo/brand';
import { mountSpice } from '../spice.ts';
import { mountSaved } from '../saved.ts';
import { areas, byId, copy, esc, guides, load, questions, recipes, save, slot, strength, terms, termLink, triggers } from '../lib.ts';

const SAMPLE = 'Logo intro for my channel. I want it to be bold. The letters show up one by one, then a ball drops in, squishes when it lands, and the title slides up and slows down at the end. Then we see the hero on a cliff. When the hero punches the robot, I want the hit to feel hard. I want them to look powerful, and I want to show how huge the city behind them is. The camera slides away really fast to the next shot, which fades into the end card. The ending should feel lonely and a little dreamy.';
const SAMPLE_BRIEF = 'Rust Knight launch trailer. A gritty, fast-paced action trailer for our indie game, 60 seconds, for YouTube and TikTok. Combat should feel heavy and impactful. Style guide: dark palette, cinematic lighting, anime-inspired impact frames on the biggest hits. Avoid glitch effects and fisheye lenses, but keep it punchy. No cute bouncy stuff.';
const LVL_NOTE: Record<Level, string> = { light: 'Only speaks up when it is sure.', balanced: 'Strong matches, plus loose ones that fit your project.', eager: 'Every idea, including loose guesses.' };

/** A context document added to the project, such as a handoff document from an AI agent project. */
interface ProjDoc { name: string; source: string; text: string; kept: string[]; dropped: string[] }
interface ProjState { name: string; brief: string; source: string; removed: string[]; unavoid: string[]; extra: Partial<Project> | null; docs: ProjDoc[] }
const blankProject = (): ProjState => ({ name: '', brief: '', source: 'manual', removed: [], unavoid: [], extra: null, docs: [] });
const HANDOFF_ASK = 'Write a handoff document for this project that I can give to a creative prompt tool. Include: a title, the goal, the audience, tone and mood, visual style, references, deliverables, and anything to avoid. Leave out code, set-up steps and file lists.';
/** How many terms each phrase offers to choose from. */
const OPTIONS = 4;
/** Most "add a detail" cards for terms the prompt already names. */
const NAMED = 3;
const SEL_NOTE = 'Select or click the word in your prompt that it belongs to.';
type GuideState = { option?: number; strength?: number; area?: number };

const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined);

export function renderCoach(main: HTMLElement): () => void {
  main.innerHTML = `
  <div class="poster"><div class="wrap">
    <div class="hero"><div class="eyebrow">Prompt coach</div><h1>Say what you see, get the word pros use.</h1>
      <p>Write your prompt the way you would say it. Vague phrases get highlighted with the proper term, why it fits, and an example of it moving.</p></div></div>
    <button class="poster__scene" id="scene" type="button" aria-label="A chameleon sprinting at full speed. Tap to make it zoom off and change color.">${sprint()}</button>
  </div>
  <div class="wrap">
    <div id="spice"></div>
    <div class="coach">
      <div class="stack">
        <details class="proj panel" id="proj">
          <summary>Project context <span id="projSum">Add a brief or style guide so suggestions fit your project</span></summary>
          <div class="stack" style="margin-top:var(--space-3)">
            <input class="field" type="text" id="projName" placeholder="Project name" aria-label="Project name">
            <textarea class="field" id="projText" spellcheck="false" placeholder="Paste a project brief or style guide: what it is, who it's for, the mood and style you're after, and anything to avoid." aria-label="Project brief or style guide"></textarea>
            <div class="row">
              <button class="btn btn--ghost btn--sm" type="button" id="projFileBtn">Upload brief or Bin Wizard project</button>
              <input type="file" id="projFile" accept=".txt,.md,.json,text/plain,text/markdown,application/json" hidden>
              <button class="btn btn--ghost btn--sm" type="button" id="projSample">Sample brief</button>
              <button class="btn btn--ghost btn--sm" type="button" id="projClear">Clear</button>
            </div>
            <details class="handoff" id="handoff">
              <summary>Handoff document from AI agent</summary>
              <div class="stack" style="margin-top:var(--space-2)">
                <p class="small muted">Working on this in a Claude, ChatGPT, Cursor or Claude Code project? Ask that agent for a handoff document, then drop it here. The coach keeps the goal, mood, style and things to avoid, and skips code and set-up.</p>
                <div class="row"><button class="btn btn--ghost btn--sm" type="button" id="askCopy">Copy the ask for your agent</button><button class="btn btn--ghost btn--sm" type="button" id="hoFileBtn">Upload handoff file</button><input type="file" id="hoFile" accept=".txt,.md,.markdown,.json,text/plain,text/markdown,application/json" multiple hidden></div>
                <textarea class="field" id="hoText" spellcheck="false" placeholder="Or paste the handoff document here" aria-label="Paste a handoff document from an AI agent"></textarea>
                <div class="row"><button class="btn btn--sm" type="button" id="hoAdd">Add to project</button></div>
              </div>
            </details>
            <div class="docs" id="docs"></div>
            <div class="params" id="params"></div>
            <div id="picksWrap" hidden><div style="font-weight:var(--font-weight-medium);margin-bottom:var(--space-2)">Picked for this project</div><div class="picks" id="picks"></div></div>
          </div>
        </details>
        <div class="pending" id="pending" role="status" hidden><span id="pendingText"></span><button class="btn btn--ghost btn--sm" type="button" id="pendingX">Cancel</button></div>
        <div class="editor"><div class="editor__bd" id="bd" aria-hidden="true"></div><textarea class="editor__ta" id="prompt" spellcheck="false" aria-label="Your prompt"></textarea></div>
        <div id="saved"></div>
        <div class="legend"><span><mark class="hl"></mark>Term</span><span><mark class="hl hl--goal"></mark>Goal</span><span><mark class="hl hl--recipe"></mark>Recipe</span><span><mark class="hl hl--guide"></mark>Too vague</span><span><mark class="hl hl--pair"></mark>Loose match</span></div>
        <div class="row">
          <button class="btn btn--primary" id="applyAll" type="button">Apply all picks</button>
          <button class="btn" id="copyPrompt" type="button">Copy prompt</button>
          <button class="btn" id="copyCompact" type="button">Copy compact <span class="pro">Pro</span></button>
          <button class="btn btn--ghost" id="sample" type="button">Load sample</button>
        </div>
        <label class="explain small"><input type="checkbox" id="explain"> Explain each term in the copy (helps small or local AI models that may not know them)</label>
        <div class="row"><b>How picky</b><div class="seg" role="group" aria-label="How picky the coach is" id="lvl">${(Object.keys(LEVELS) as Level[]).map(l => `<button class="chip" type="button" data-l="${l}">${LEVELS[l].label}</button>`).join('')}</div><span class="muted small" id="lvlNote"></span></div>
        <details class="handoff compact" id="compact">
          <summary>Compact for another AI agent <span class="pro">Pro</span></summary>
          <p class="muted small">Every effect is attached to the thing it applies to, so an agent can't miss it. Use this instead of Apply all picks. Check each subject, because it is a guess, and add a detail where it helps.</p>
          <div class="crows" id="crows"></div>
          <pre class="cout" id="cout"></pre>
          <p class="muted small" id="cnote"></p>
        </details>
      </div>
      <div class="coach__side panel">
        <div class="row" style="justify-content:space-between;margin-bottom:var(--space-3)"><h2 id="sgTitle">Suggestions</h2></div>
        <div class="sugs" id="sugs" aria-live="polite"></div>
        <datalist id="termNames">${terms.map(t => `<option value="${esc(t.name)}">`).join('')}</datalist>
      </div>
    </div>
  </div>`;

  const $ = <T extends HTMLElement = HTMLElement>(id: string) => main.querySelector<T>('#' + id)!;
  const stopSprint = startSprint(main, $('scene'));
  const ta = $<HTMLTextAreaElement>('prompt'), bd = $('bd');
  let matches: Hit[] = [], active = -1;
  let level: Level = load<Level>('level', 'balanced');
  if (!LEVELS[level]) level = 'balanced';
  let project: ProjState = { ...blankProject(), ...load<Partial<ProjState>>('project', {}) };
  if (!Array.isArray(project.docs)) project.docs = [];
  let pctx: ProjectContext | null = null, ppicks: ProjectPick[] = [];
  const gstate = new Map<string, GuideState>();
  const gkey = (m: Hit) => m.guide!.id + '@' + m.start;
  /** Which option the writer picked for a phrase, and how they changed a recipe. Keyed by the phrase so edits elsewhere keep them. */
  const hkey = (m: Hit) => m.kind + ':' + m.phrase.toLowerCase();
  const choice = new Map<string, number>();
  const rstate = new Map<string, RecipeChoice & { skip: string[]; extra: string[]; intensity: number }>();
  const rget = (m: Hit) => { const k = hkey(m); if (!rstate.has(k)) rstate.set(k, { skip: [], extra: [], intensity: 3 }); return rstate.get(k)!; };
  const picked = (m: Hit) => m.terms[Math.min(choice.get(hkey(m)) || 0, m.terms.length - 1)]!;
  /** The writer's own subject and detail for a phrase in the Compact form. */
  const cstate = new Map<string, { subject?: string; detail?: string }>();
  /** Follow-up answers per phrase and term, and terms whose questions are dealt with (answered, or passed over). */
  const answers = new Map<string, Answers>();
  const aget = (key: string) => { if (!answers.has(key)) answers.set(key, {}); return answers.get(key)!; };
  const akey = (m: Hit, t: Term) => hkey(m) + '|' + t.id;
  const asksFor = (m: Hit, t: Term) => questionsForHit(ta.value, m, t, questions, pctx);
  const details = (m: Hit, t: Term) => detailText(asksFor(m, t), aget(akey(m, t)));
  const asked = new Set<string>(load<string[]>('asked', []));
  const settle = (ids: string[]) => { ids.forEach(id => asked.add(id)); save('asked', [...asked]); };
  let spots: NamedTerm[] = [];
  /** A term waiting for the writer to point at the phrase it belongs to. */
  let pending: Term | null = null;
  let lastSel: [number, number] = [0, 0];

  function rebuildProject() {
    const x = project.extra || {};
    const brief = [project.brief, ...project.docs.map(d => d.text)].filter(x => x.trim()).join('\n\n');
    const base = buildContext({ name: project.name, brief, source: project.source, medium: x.medium, moods: x.moods, styles: x.styles, pace: x.pace, avoid: x.avoid, colors: x.colors, fonts: x.fonts, removed: project.removed }, terms);
    base.medium = base.medium.filter(m => !project.removed.includes('medium:' + m));
    base.avoid = base.avoid.filter(id => !project.unavoid.includes(id));
    const has = base.brief.trim() || base.medium.length || base.moods.length || base.styles.length || base.avoid.length;
    pctx = has ? base : null;
    ppicks = pctx ? projectPicks(pctx, terms) : [];
    drawProject();
    save('project', project);
  }
  function drawProject() {
    $<HTMLInputElement>('projName').value = project.name;
    $('docs').innerHTML = project.docs.map((d, i) => `<div class="doc"><div><b>${esc(d.name)}</b><span class="small muted">${esc(d.source === 'agent-handoff' ? 'Handoff from AI agent' : d.source === 'bin-wizard' ? 'Bin Wizard project' : 'Context document')}${d.kept.length ? ' · used ' + esc(d.kept.join(', ')) : ''}${d.dropped.length ? ' · skipped ' + esc(d.dropped.join(', ')) : ''}</span></div><button class="chip__x" type="button" data-doc="${i}" aria-label="Remove ${esc(d.name)}">×</button></div>`).join('');
    if (document.activeElement !== $('projText')) $<HTMLTextAreaElement>('projText').value = project.brief;
    if (!pctx) { $('params').innerHTML = ''; $('picksWrap').hidden = true; $('projSum').textContent = 'Add a brief or style guide so suggestions fit your project'; return; }
    const chip = (label: string, key: string, cls = '') => `<span class="chip ${cls}">${esc(label)}<button class="chip__x" type="button" data-rm="${esc(key)}" aria-label="Remove ${esc(label)}">×</button></span>`;
    const fact = (label: string) => `<span class="chip chip--fact">${esc(label)}</span>`;
    const line = (name: string, items: string[]) => (items.length ? `<div><b>${name}</b>${items.join('')}</div>` : '');
    const live = (l: string) => !project.removed.includes(l);
    $('params').innerHTML =
      line('Medium', pctx.medium.map(m => chip(m === 'ui' ? 'UI' : m, 'medium:' + m))) +
      line('Mood', pctx.moods.filter(live).map(l => chip(l, l))) +
      line('Style', pctx.styles.filter(live).map(l => chip(l, l))) +
      line('Pace', pctx.pace && live(pctx.pace) ? [chip(pctx.pace, pctx.pace)] : []) +
      line('Colours', pctx.facts.colors.map(fact)) + line('Fonts', pctx.facts.fonts.map(fact)) + line('Tempo', pctx.facts.bpm.map(fact)) + line('Frame', pctx.facts.ratios.map(fact)) +
      line('Avoid', pctx.avoid.map(id => chip(byId.get(id)?.name || id, 'avoid:' + id, 'chip--avoid'))) ||
      '<div class="muted">No mood, style or medium found yet. Add words like gritty, premium, anime, fast-paced, or "avoid glitch effects".</div>';
    $('picksWrap').hidden = !ppicks.length;
    $('picks').innerHTML = ppicks.slice(0, 10).map((p, i) => `<div class="pick card enter" style="--i:${i}">${slot(p.term, 'sm')}<a href="${termLink(p.term)}"><b>${esc(p.term.name)}</b></a><span>Because of your ${esc(p.why.slice(0, 2).join(' and '))}</span><button class="btn btn--sm btn--ghost" type="button" data-add="${p.term.id}">Add</button></div>`).join('');
    const n = pctx.moods.length + pctx.styles.length + (pctx.pace ? 1 : 0);
    $('projSum').textContent = (project.name || 'Untitled project') + ' · ' + [pctx.medium.join(', '), n ? n + ' style cues' : '', pctx.avoid.length ? pctx.avoid.length + ' to avoid' : ''].filter(Boolean).join(' · ');
  }
  function loadProjectText(text: string, name?: string) {
    const t = text.trim();
    if (t.startsWith('{')) {
      try {
        const j = JSON.parse(t);
        project = { name: j.name || name || '', brief: [j.brief, j.styleGuide].filter(Boolean).join('\n\n'), source: j.source || 'bin-wizard', removed: [], unavoid: [], docs: project.docs, extra: { medium: j.medium, moods: j.moods, styles: j.styles, pace: j.pace, avoid: j.avoid, colors: strs(j.colors), fonts: strs(j.fonts) } };
        rebuildProject(); analyse(); toast('Project loaded' + (j.source ? ' from ' + j.source : '')); return;
      } catch { toast("That JSON file couldn't be read"); return; }
    }
    project = { ...project, name: project.name || name || '', brief: t, source: 'upload', removed: [], unavoid: [] };
    rebuildProject(); analyse(); toast('Brief loaded');
  }
  function addHandoff(text: string, name?: string) {
    if (!text.trim()) return toast('Paste or upload a handoff document first');
    const h = parseHandoff(text, name || 'Agent handoff');
    if (!h.text.trim()) return toast("Couldn't find any creative direction in that document");
    project.docs = [...project.docs.filter(d => d.name !== h.name), { name: h.name, source: 'agent-handoff', text: h.text, kept: h.kept, dropped: h.dropped }];
    if (!project.name) project.name = h.name;
    rebuildProject(); analyse(); toast('Handoff added: ' + h.name);
  }

  function drawLevel() {
    main.querySelectorAll<HTMLElement>('#lvl .chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === level)));
    $('lvlNote').textContent = LVL_NOTE[level];
  }
  function drawBackdrop() {
    const text = ta.value;
    let html = '', at = 0;
    matches.forEach((m, i) => {
      html += esc(text.slice(at, m.start)) + `<mark data-i="${i}" class="hl${m.kind === 'term' ? '' : ' hl--' + m.kind}${i === active ? ' is-active' : ''}">${esc(m.phrase)}</mark>`;
      at = m.end;
    });
    bd.innerHTML = html + esc(text.slice(at)) + (text.endsWith('\n') ? ' ' : '');
    bd.scrollTop = ta.scrollTop;
  }

  const saveBtn = (i: number) => `<button class="btn btn--ghost btn--sm" type="button" data-act="saveword" data-i="${i}">Save to a word <span class="pro">Pro</span></button>`;
  const recipeItem = (m: Hit, [id, note]: [string | null, string]) => {
    const t = id ? byId.get(id) : undefined;
    const [title, ...rest] = note.split(':');
    const off = !!t && rget(m).skip.includes(t.id);
    const ctl = t ? `<button class="ritem__x" type="button" data-rtoggle="${esc(t.id)}" aria-pressed="${!off}" aria-label="${off ? 'Add back' : 'Remove'} ${esc(t.name)}">${off ? '+' : '×'}</button>` : '';
    return `<div class="ritem${off ? ' is-off' : ''}">${t ? slot(t, 'sm') : '<div class="nodemo">no term yet</div>'}<div>${t ? `<a href="${termLink(t)}"><b>${esc(t.name)}</b></a>${esc(note)}` : `<b>${esc(title)}</b>${esc(rest.join(':').trim() || note)}`}</div>${ctl}</div>`;
  };
  function recipeHTML(m: Hit, i: number) {
    const r: Recipe = m.recipe!, st = rget(m);
    const extra = st.extra.map(id => byId.get(id)).filter((t): t is Term => !!t);
    const clause = recipeClause(r, terms, st);
    return `<div class="stack"><div class="small">A recipe for <q>${esc(m.phrase)}</q></div><h3>${esc(r.goal)}</h3><div class="muted small">${esc(r.medium)}. Remove any step you don't want, or add your own.</div>
      ${r.phases.map(ph => `<div class="rphase"><h4>${esc(ph.name)}</h4><div class="ritems">${ph.items.map(it => recipeItem(m, it)).join('')}</div></div>`).join('')}
      <div class="rphase"><h4>Your additions</h4><div class="ritems">${extra.map(t => `<div class="ritem">${slot(t, 'sm')}<div><a href="${termLink(t)}"><b>${esc(t.name)}</b></a>${esc(t.desc)}</div><button class="ritem__x" type="button" data-rdrop="${esc(t.id)}" aria-label="Remove ${esc(t.name)}">×</button></div>`).join('')}</div>
        <div class="radd"><input class="field" type="text" list="termNames" data-radd="${i}" placeholder="Add a step: type a term, like dutch angle" aria-label="Add a step to this recipe"><button class="btn btn--ghost btn--sm" type="button" data-raddgo="${i}">Add</button></div></div>
      <div class="rint"><label for="rint${i}"><b>Intensity</b> <span>${esc(INTENSITY[st.intensity - 1]!)}</span></label><input type="range" id="rint${i}" min="1" max="5" step="1" value="${st.intensity}" data-rint="${i}" aria-valuetext="${esc(INTENSITY[st.intensity - 1]!)}"><div class="rint__ends small muted"><span>Subtle</span><span>Extreme</span></div></div>
      <div class="gres"><div>Your prompt would say: <q>${esc(m.phrase)} (${esc(clause)})</q></div>
      <div class="row"><button class="btn btn--primary btn--sm" type="button" data-act="recipe" data-i="${i}">Add to “${esc(short(m.phrase))}”</button>${saveBtn(i)}</div></div></div>`;
  }
  const short = (p: string) => (p.length > 28 ? p.slice(0, 26).trimEnd() + '…' : p);
  const lead = (m: Hit) => (m.kind === 'goal' ? `To <q>${esc(m.phrase)}</q>, try` : m.kind === 'pair' ? `<q>${esc(m.phrase)}</q> sounds like` : `<q>${esc(m.phrase)}</q> could be`);
  function termHTML(m: Hit, i: number, k: number) {
    const j = Math.min(choice.get(hkey(m)) || 0, m.terms.length - 1), t = m.terms[j]!;
    const alts = m.terms.length > 1 ? `<div class="alts" role="group" aria-label="Options for ${esc(m.phrase)}">${m.terms.map((x, n) => `<button class="chip chip--brand" type="button" data-pick="${i}" data-j="${n}" aria-pressed="${n === j}">${esc(x.name)}</button>`).join('')}</div>` : '';
    const rel = (t.related || []).map(id => byId.get(id)).filter((x): x is Term => !!x).slice(0, 5);
    return `<div class="card sug sug--${m.kind} enter${i === active ? ' is-active' : ''}" data-i="${i}" style="--i:${k}">
      <div class="small sug__lead">${lead(m)}${m.terms.length > 1 ? ` <span class="muted">· ${m.terms.length} options</span>` : ''}</div>
      ${alts}
      <div class="sug__media">${slot(t)}</div>
      <a class="sug__term" href="${termLink(t)}">${esc(t.name)}</a>
      <details class="sug__more"><summary>More details</summary>
        <p>${esc(t.desc)}</p>
        <div class="why"><b>Why it fits:</b> ${esc((m.why[j] || []).join(' · ') || 'It matches your wording.')}</div>
        ${t.aliases.length ? `<div class="small"><b>Also called:</b> ${esc(t.aliases.slice(0, 6).join(', '))}</div>` : ''}
        ${t.tools.length ? `<div class="small"><b>Where you'll find it:</b> ${esc(t.tools.join(', '))}</div>` : ''}
        ${rel.length ? `<div class="small"><b>Goes with:</b> ${rel.map(x => `<a href="${termLink(x)}">${esc(x.name)}</a>`).join(', ')}</div>` : ''}
        <div class="small"><b>Example prompt:</b> ${esc(t.snippet)}</div>
        <div class="row"><a class="btn btn--ghost btn--sm" href="${termLink(t)}">Open the full page</a><button class="btn btn--ghost btn--sm" type="button" data-act="snip" data-i="${i}" data-j="${j}">Copy example</button></div>
      </details>
      ${followUpsHTML(asksFor(m, t), aget(akey(m, t)), 'hit:' + i, 'chip chip--brand')}
      <div class="gres"><div>Your prompt would say: <q>${esc(weave(m.phrase, m, t, details(m, t)))}</q></div>
      <div class="row"><button class="btn btn--primary btn--sm" type="button" data-act="swap" data-i="${i}" data-j="${j}">Add to “${esc(short(m.phrase))}”</button><button class="btn btn--sm btn--spice" type="button" data-act="spice" data-i="${i}">Spice it up</button>${saveBtn(i)}</div></div>
    </div>`;
  }

  /** A term the prompt already names, with room for more detail. */
  const nameAt = (s: NamedTerm) => ta.value.slice(s.start, s.end);
  function spotHTML(s: NamedTerm, k: number) {
    const key = 'named:' + s.term.id, d = detailText(s.asks, aget(key));
    return `<div class="card sug sug--named enter" data-named="${k}" style="--i:${matches.length + k}">
      <div class="small sug__lead">You already use <b>${esc(nameAt(s))}</b>. Want to pin it down?</div>
      ${followUpsHTML(s.asks, aget(key), key, 'chip chip--brand')}
      <div class="gres"><div${d ? '' : ' hidden'}>Your prompt would say: <q>${esc(nameAt(s) + ' ' + d)}</q></div>
      <div class="row"><button class="btn btn--primary btn--sm" type="button" data-nadd="${k}"${d ? '' : ' disabled'}>Add detail</button><button class="btn btn--ghost btn--sm" type="button" data-nskip="${k}">It's fine as is</button></div></div></div>`;
  }

  function guideHTML(m: Hit, i: number) {
    const g = m.guide!, st = gstate.get(gkey(m)) || {};
    const btn = (step: string, v: number, label: string, hint: string, on: boolean) => `<button class="chip chip--brand" type="button" data-g="${i}" data-step="${step}" data-v="${v}" aria-pressed="${on}">${esc(label)}${hint ? `<small>${esc(hint)}</small>` : ''}</button>`;
    let h = `<div class="card gcard enter${i === active ? ' is-active' : ''}" data-i="${i}" style="--i:${i}"><div><q>${esc(m.phrase)}</q> could mean a few things. Let's pin it down.</div>
      <div class="gstep"><div class="gstep__q">1. What kind of ${esc(g.word)}?</div><div class="gopts">${g.options.map((o, k) => btn('option', k, o.label, o.hint, st.option === k)).join('')}</div></div>`;
    if (st.option != null) {
      const o = g.options[st.option]!;
      h += `<div class="gstep"><div class="gstep__q">2. How strong?</div><div class="gopts">${strength.map((x, k) => btn('strength', k, x.label, '', (st.strength ?? 1) === k)).join('')}</div></div>
        <div class="gstep"><div class="gstep__q">3. Where should it show most?</div><div class="gopts">${guideAreas(o, areas, byId).map(([a, k]) => btn('area', k, a.label, '', (st.area ?? 0) === k)).join('')}</div></div>`;
      const r = buildGuide(g, { option: st.option, strength: st.strength, area: st.area }, strength, areas, byId);
      h += `<div class="gres"><div>Your prompt would say: <q>${esc(m.phrase)} (${esc(r.text)})</q></div>
        <div class="minis">${r.terms.map(t => `<figure>${slot(t, 'sm')}<figcaption>${esc(t.name)}</figcaption></figure>`).join('')}</div>
        <div class="row"><button class="btn btn--primary btn--sm" type="button" data-guse="${i}">Use this</button><button class="btn btn--ghost btn--sm" type="button" data-greset="${i}">Start over</button></div></div>`;
    }
    return h + '</div>';
  }

  function drawSugs() {
    const n = matches.length;
    $('sgTitle').textContent = n ? `${n} phrase${n > 1 ? 's' : ''} to sharpen` : 'Suggestions';
    const open = new Set([...main.querySelectorAll<HTMLDetailsElement>('.sug__more[open]')].map(d => d.closest<HTMLElement>('.card')!.dataset.i));
    $('sugs').innerHTML = n || spots.length ? matches.map((m, i) => m.kind === 'guide' ? guideHTML(m, i)
      : m.kind === 'recipe' ? `<div class="card rcard enter${i === active ? ' is-active' : ''}" data-i="${i}" style="--i:${i}">${recipeHTML(m, i)}</div>`
      : termHTML(m, i, i)).join('') + spots.map(spotHTML).join('')
      : '<div class="empty">No vague motion phrases or goals found yet. Try words like bounces, fades into, look powerful, feel lonely or show how huge.</div>';
    for (const i of open) main.querySelector<HTMLDetailsElement>(`.sugs > [data-i="${i}"] .sug__more`)?.setAttribute('open', '');
  }
  /** Redraw one card in place (keeps the list from jumping while the writer picks options). */
  function drawCard(i: number) {
    const m = matches[i]!, old = main.querySelector<HTMLElement>(`.sugs > [data-i="${i}"]`);
    if (!old) return drawSugs();
    const wasOpen = !!old.querySelector('.sug__more[open]');
    const tmp = document.createElement('div');
    tmp.innerHTML = m.kind === 'recipe' ? `<div class="card rcard${i === active ? ' is-active' : ''}" data-i="${i}">${recipeHTML(m, i)}</div>` : termHTML(m, i, 0).replace(' enter', '');
    const card = tmp.firstElementChild as HTMLElement;
    if (wasOpen) card.querySelector('.sug__more')?.setAttribute('open', '');
    old.replaceWith(card);
    if ($<HTMLDetailsElement>('compact').open) drawCompactOut();
  }

  /** The picks as the Compact form uses them: each phrase's chosen term or recipe, its subject and its detail. */
  function compactPicks() {
    return matches.filter(m => m.kind !== 'guide').map(m => {
      const c = cstate.get(hkey(m)) || {}, term = m.kind === 'recipe' ? undefined : picked(m);
      return { hit: m, term, recipe: m.kind === 'recipe' ? rget(m) : undefined, subject: c.subject?.trim() || guessSubject(ta.value, m), detail: c.detail ?? (term ? details(m, term) || guessDetail(m, ta.value, term) || '' : '') };
    });
  }
  function compactText() { return compact(ta.value, compactPicks(), terms, { explain: $<HTMLInputElement>('explain').checked }); }
  /** Terms the writer added to the prompt this session, still named in it, for the explain option. */
  const used: Term[] = [];
  const stillUsed = () => used.filter((t, i) => used.indexOf(t) === i && ta.value.toLowerCase().includes(t.name.replace(/\s*\(.*?\)\s*$/, '').toLowerCase()));
  function drawCompact() {
    const ps = compactPicks();
    $('crows').innerHTML = ps.length ? ps.map((p, i) => `<div class="crow"><input aria-label="What “${esc(short(p.hit.phrase))}” applies to" data-csub="${i}" value="${esc(p.subject)}"><span class="crow__t">( ${esc(p.term ? p.term.name : p.hit.recipe!.goal)}${p.term ? '' : ' recipe'}</span>${p.term ? `<input class="crow__d" aria-label="Detail for ${esc(p.term.name)}" placeholder="detail, optional" data-cdet="${i}" value="${esc(p.detail || '')}">` : ''}<span class="crow__t">)</span><span class="muted small">from “${esc(short(p.hit.phrase))}”</span></div>`).join('')
      : '<p class="muted small">Write a prompt above to see its compact form.</p>';
    drawCompactOut();
  }
  function drawCompactOut() {
    $('cout').textContent = matches.some(m => m.kind !== 'guide') ? compactText() : '';
    $('cnote').textContent = access.isPro() ? '' : access.canCompact() ? 'Free plan: 1 compact copy a week. This week’s is still free.' : 'Free plan: this week’s compact copy is used. Pro has unlimited copies.';
  }
  function copyCompact() {
    if (!matches.some(m => m.kind !== 'guide')) return toast('Nothing to make compact yet');
    if (!access.canCompact()) { $<HTMLDetailsElement>('compact').open = true; drawCompactOut(); return toast('This week’s free compact copy is used. Pro has unlimited copies.'); }
    copy(compactText(), 'Compact prompt'); access.useCompact(); drawCompactOut();
  }

  const saved = mountSaved($('saved'), { ta, changed: ids => { settle(ids); active = -1; analyse(); } });
  const spice = mountSpice($('spice'), {
    text: () => ta.value, project: () => pctx, save: (ids, phrase) => saved.ask({ terms: ids }, phrase),
    add: (at, wording, ids, meal) => { ta.value = ta.value.slice(0, at.end) + wording + ta.value.slice(at.end); settle(ids); active = -1; analyse(); toast((meal ? 'Recipe' : at.term.name) + ' added to “' + short(at.phrase) + '”'); }
  });
  function openSpice(m: Hit) {
    const term = picked(m), d = details(m, term), goal = m.kind !== 'term' && !(d && term.plainAdd);
    spice.open({ start: m.start, end: m.end, phrase: m.phrase, term, also: m.terms, lead: leadWording(term, goal) + (d ? ' ' + d : '') });
  }
  function grow() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  function analyse() {
    grow();
    matches = padOptions(find(ta.value, terms, { triggers, recipes, guides, level, project: pctx, projectPicks: ppicks, max: OPTIONS }), terms, OPTIONS, pctx?.avoid, triggers, ta.value);
    const low = ta.value.toLowerCase();
    for (const id of asked) { const t = byId.get(id); if (!t || ![t.name.replace(/\s*\(.*\)$/, ''), ...t.aliases].some(x => low.includes(x.toLowerCase()))) asked.delete(id); }
    spots = namedTerms(ta.value, terms, questions, { ctx: pctx, skip: asked, taken: matches }).slice(0, NAMED);
    if (active >= matches.length) active = -1;
    drawBackdrop(); drawSugs(); if ($<HTMLDetailsElement>('compact').open) drawCompact(); save('prompt', ta.value);
  }
  function setActive(i: number, scroll: boolean) {
    if (i === active) return;
    active = i;
    bd.querySelectorAll<HTMLElement>('mark').forEach(m => m.classList.toggle('is-active', +m.dataset.i! === i));
    main.querySelectorAll<HTMLElement>('.sugs > .card').forEach(s => s.classList.toggle('is-active', +s.dataset.i! === i));
    if (scroll && i >= 0) main.querySelector(`.sugs > [data-i="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function caretCheck() {
    const p = ta.selectionStart;
    setActive(matches.findIndex(m => p >= m.start && p <= m.end), true);
  }
  const recipeIds = (m: Hit) => [...m.recipe!.phases.flatMap(p => p.items.flatMap(([id]) => (id ? [id] : []))), ...rget(m).extra];
  const recipeTerms = (m: Hit) => { const st = rget(m); return recipeIds(m).flatMap(id => { const t = !st.skip.includes(id) ? byId.get(id) : undefined; return t ? [t] : []; }); };
  function addRecipe(i: number) {
    const m = matches[i]!;
    used.push(...recipeTerms(m));
    ta.value = weaveRecipe(ta.value, m, terms, rget(m)); settle(recipeIds(m));
    active = -1; analyse(); toast('Recipe added to “' + short(m.phrase) + '”');
  }
  /** Tie a term to the phrase the writer points at, or ask them to point at one. */
  function attach(t: Term) {
    const [s0, s1] = lastSel;
    if (s1 > s0 && ta.value.slice(s0, s1).trim()) return attachAt(t, s0, s1);
    pending = t;
    $('pendingText').innerHTML = `<b>${esc(t.name)}</b>: ${SEL_NOTE}`;
    $('pending').hidden = false; ta.focus();
  }
  function attachAt(t: Term, s0: number, s1: number) {
    const v = ta.value;
    while (s0 < s1 && /\s/.test(v[s0]!)) s0++;
    while (s1 > s0 && /\s/.test(v[s1 - 1]!)) s1--;
    const phrase = v.slice(s0, s1);
    const hit = { kind: 'goal', phrase, start: s0, end: s1, terms: [t], why: [] } as unknown as Hit;
    used.push(t); ta.value = apply(v, [{ hit, term: t }]);
    cancelPending(); lastSel = [0, 0]; active = -1; analyse(); toast(t.name + ' added to “' + short(phrase) + '”');
  }
  function cancelPending() { pending = null; $('pending').hidden = true; }
  /** The word under the caret, for a click with no selection. */
  function wordAt(p: number): [number, number] {
    const v = ta.value; let a = p, b = p;
    while (a > 0 && /[\w'’-]/.test(v[a - 1]!)) a--;
    while (b < v.length && /[\w'’-]/.test(v[b]!)) b++;
    return [a, b];
  }
  function onSelect() {
    lastSel = [ta.selectionStart, ta.selectionEnd];
    if (!pending) return;
    let [a, b] = lastSel;
    if (a === b) [a, b] = wordAt(a);
    if (b > a) attachAt(pending, a, b);
  }

  ta.addEventListener('input', e => { analyse(); saved.typed(e); });
  ta.addEventListener('scroll', () => { bd.scrollTop = ta.scrollTop; });
  ta.addEventListener('click', caretCheck);
  ta.addEventListener('keyup', caretCheck);
  ta.addEventListener('mouseup', onSelect);
  ta.addEventListener('keyup', e => { if (e.shiftKey || !pending) lastSel = [ta.selectionStart, ta.selectionEnd]; if (pending && e.key === 'Enter') onSelect(); if (e.key === 'Escape') cancelPending(); });
  $('pendingX').addEventListener('click', cancelPending);
  const ro = new ResizeObserver(() => { bd.style.height = ta.offsetHeight + 'px'; });
  ro.observe(ta);
  const onResize = () => grow();
  addEventListener('resize', onResize);
  document.fonts?.ready.then(() => { grow(); drawBackdrop(); });

  $('sugs').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.g != null) {
      const m = matches[+d.g]!, k = gkey(m), st: GuideState = { ...(gstate.get(k) || {}) };
      st[d.step as keyof GuideState] = +d.v!;
      if (d.step === 'option') { st.strength ??= 1; st.area = 0; }
      gstate.set(k, st); active = +d.g; drawSugs(); return;
    }
    if (d.greset != null) { gstate.delete(gkey(matches[+d.greset]!)); drawSugs(); return; }
    if (d.guse != null) {
      const m = matches[+d.guse]!, st = gstate.get(gkey(m))!;
      const r = buildGuide(m.guide!, { option: st.option!, strength: st.strength, area: st.area }, strength, areas, byId);
      ta.value = ta.value.slice(0, m.start) + m.phrase + ' (' + r.text + ')' + ta.value.slice(m.end);
      settle(r.terms.map(t => t.id)); gstate.delete(gkey(m)); active = -1; analyse(); toast('Prompt updated'); return;
    }
    if (d.pick != null) { choice.set(hkey(matches[+d.pick]!), +d.j!); active = +d.pick; drawCard(+d.pick); if ($<HTMLDetailsElement>('compact').open) drawCompact(); return; }
    if (d.nadd != null || d.nskip != null) {
      const s = spots[+(d.nadd ?? d.nskip)!]!;
      if (d.nadd != null) { ta.value = addDetails(ta.value, s, detailText(s.asks, aget('named:' + s.term.id))); toast('Detail added to ' + s.term.name.toLowerCase()); }
      answers.delete('named:' + s.term.id); settle([s.term.id]); active = -1; analyse(); return;
    }
    const card = b.closest<HTMLElement>('.sugs > .card'), ci = card ? +card.dataset.i! : -1;
    if (d.rtoggle != null) { const st = rget(matches[ci]!); st.skip = st.skip.includes(d.rtoggle) ? st.skip.filter(x => x !== d.rtoggle) : [...st.skip, d.rtoggle]; drawCard(ci); return; }
    if (d.rdrop != null) { const st = rget(matches[ci]!); st.extra = st.extra.filter(x => x !== d.rdrop); drawCard(ci); return; }
    if (d.raddgo != null) { addStep(+d.raddgo); return; }
    if (d.act === 'recipe') { addRecipe(+d.i!); return; }
    if (d.act === 'spice') { openSpice(matches[+d.i!]!); return; }
    if (d.act === 'saveword') { const m = matches[+d.i!]!; saved.ask(m.kind === 'recipe' ? { terms: [], recipe: { id: m.recipe!.id, ...rget(m) } } : { terms: [picked(m).id] }, m.phrase); return; }
    if (d.act !== 'swap' && d.act !== 'snip') return;
    const hit = matches[+d.i!]!, term = hit.terms[+d.j!]!;
    if (d.act === 'swap') { used.push(term); ta.value = apply(ta.value, [{ hit, term, details: details(hit, term) }]); settle([term.id]); answers.delete(akey(hit, term)); active = -1; analyse(); toast(term.name + ' added to “' + short(hit.phrase) + '”'); }
    else copy(term.snippet, 'Example');
  });
  const unwire = wireFollowUps($('sugs'), key => {
    if (key.startsWith('named:')) return aget(key);
    const m = matches[+key.slice(4)]!; return aget(akey(m, picked(m)));
  }, (key, block) => {
    const card = block.closest<HTMLElement>('.card')!, out = card.querySelector('.gres q')!;
    if (!key.startsWith('named:')) { const m = matches[+key.slice(4)]!, t = picked(m); out.textContent = weave(m.phrase, m, t, details(m, t)); return; }
    const s = spots.find(x => 'named:' + x.term.id === key)!, d = detailText(s.asks, aget(key));
    out.textContent = nameAt(s) + ' ' + d; out.parentElement!.hidden = !d;
    card.querySelector<HTMLButtonElement>('[data-nadd]')!.disabled = !d;
  });
  const byName = new Map<string, Term>();
  for (const t of terms) { byName.set(t.name.toLowerCase(), t); for (const a of t.aliases) if (!byName.has(a.toLowerCase())) byName.set(a.toLowerCase(), t); }
  function addStep(i: number) {
    const input = main.querySelector<HTMLInputElement>(`[data-radd="${i}"]`); if (!input) return;
    const q = input.value.trim().toLowerCase();
    const t = byName.get(q) || terms.find(x => x.name.toLowerCase().startsWith(q)) || terms.find(x => x.name.toLowerCase().includes(q));
    if (!q || !t) return toast(q ? 'No term called “' + input.value.trim() + '”' : 'Type a term to add');
    const st = rget(matches[i]!);
    if (!st.extra.includes(t.id)) st.extra.push(t.id);
    st.skip = st.skip.filter(x => x !== t.id);
    drawCard(i); main.querySelector<HTMLInputElement>(`[data-radd="${i}"]`)?.focus();
  }
  $('sugs').addEventListener('keydown', e => { const el = e.target as HTMLElement; if (el.dataset.radd != null && e.key === 'Enter') { e.preventDefault(); addStep(+el.dataset.radd); } });
  $('sugs').addEventListener('input', e => {
    const el = e.target as HTMLInputElement; if (el.dataset.rint == null) return;
    const i = +el.dataset.rint, m = matches[i]!, st = rget(m);
    st.intensity = +el.value;
    const card = el.closest<HTMLElement>('.card')!, word = INTENSITY[st.intensity - 1]!;
    card.querySelector('.rint label span')!.textContent = word; el.setAttribute('aria-valuetext', word);
    card.querySelector('.gres q')!.textContent = m.phrase + ' (' + recipeClause(m.recipe!, terms, st) + ')';
    if ($<HTMLDetailsElement>('compact').open) drawCompactOut();
  });
  $('sugs').addEventListener('pointerover', e => { const s = (e.target as HTMLElement).closest<HTMLElement>('.sugs > .card[data-i]'); if (s) setActive(+s.dataset.i!, false); });
  $('applyAll').addEventListener('click', () => {
    if (!matches.length) return toast('Nothing to apply');
    const n = matches.length;
    // Work out every detail first: it is read from the prompt as the writer left it.
    const todo = [...matches].sort((a, b) => b.start - a.start).map(h => ({ h, d: h.terms.length ? details(h, picked(h)) : '' }));
    for (const { h, d } of todo) {
      if (h.kind === 'recipe') { used.push(...recipeTerms(h)); ta.value = weaveRecipe(ta.value, h, terms, rget(h)); settle(recipeIds(h)); }
      else if (h.kind !== 'guide') { used.push(picked(h)); ta.value = apply(ta.value, [{ hit: h, term: picked(h), details: d }]); if (d) settle([picked(h).id]); }
    }
    active = -1; analyse(); toast(`${n} suggestion${n > 1 ? 's' : ''} applied`);
  });
  $('copyPrompt').addEventListener('click', () => copy($<HTMLInputElement>('explain').checked ? withGlossary(ta.value, stillUsed()) : ta.value, 'Prompt'));
  $<HTMLInputElement>('explain').checked = load<boolean>('explain', false);
  $('explain').addEventListener('change', () => { save('explain', $<HTMLInputElement>('explain').checked); if ($<HTMLDetailsElement>('compact').open) drawCompactOut(); });
  $('copyCompact').addEventListener('click', copyCompact);
  $('compact').addEventListener('toggle', () => { if ($<HTMLDetailsElement>('compact').open) drawCompact(); });
  $('crows').addEventListener('input', e => {
    const el = e.target as HTMLInputElement, i = el.dataset.csub ?? el.dataset.cdet;
    if (i == null) return;
    const m = matches.filter(x => x.kind !== 'guide')[+i]!, k = hkey(m), c = { ...(cstate.get(k) || {}) };
    if (el.dataset.csub != null) c.subject = el.value; else c.detail = el.value;
    cstate.set(k, c); drawCompactOut();
  });
  $('sample').addEventListener('click', () => { ta.value = SAMPLE; active = -1; analyse(); saved.fresh(); });
  $('lvl').addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return; level = b.dataset.l as Level; save('level', level); drawLevel(); active = -1; analyse(); });

  let projT = 0;
  $('projText').addEventListener('input', () => { project.brief = $<HTMLTextAreaElement>('projText').value; clearTimeout(projT); projT = window.setTimeout(() => { rebuildProject(); analyse(); }, 250); });
  $('projName').addEventListener('input', () => { project.name = $<HTMLInputElement>('projName').value; drawProject(); save('project', project); });
  $('projFileBtn').addEventListener('click', () => $('projFile').click());
  $('projFile').addEventListener('change', async e => {
    const input = e.target as HTMLInputElement, f = input.files?.[0];
    if (!f) return;
    if (f.size > 2e6) return toast('That file is too big. Paste the text instead.');
    loadProjectText(await f.text(), f.name.replace(/\.[^.]+$/, '')); input.value = '';
  });
  $('projSample').addEventListener('click', () => { project = { ...blankProject(), name: 'Rust Knight trailer', brief: SAMPLE_BRIEF }; $<HTMLTextAreaElement>('projText').value = SAMPLE_BRIEF; rebuildProject(); analyse(); });
  $('projClear').addEventListener('click', () => { project = blankProject(); $<HTMLTextAreaElement>('projText').value = ''; rebuildProject(); analyse(); toast('Project cleared'); });
  $('params').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-rm]'); if (!b) return;
    const k = b.dataset.rm!;
    if (k.startsWith('avoid:')) project.unavoid.push(k.slice(6)); else project.removed.push(k);
    rebuildProject(); analyse();
  });
  $('picks').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-add]'); if (!b) return;
    attach(byId.get(b.dataset.add!)!);
  });
  $('docs').addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button[data-doc]'); if (!b) return;
    project.docs.splice(+b.dataset.doc!, 1); rebuildProject(); analyse();
  });
  $('askCopy').addEventListener('click', () => copy(HANDOFF_ASK, 'The ask'));
  $('hoAdd').addEventListener('click', () => { const el = $<HTMLTextAreaElement>('hoText'); addHandoff(el.value); if (project.docs.length) el.value = ''; });
  $('hoFileBtn').addEventListener('click', () => $('hoFile').click());
  $('hoFile').addEventListener('change', async e => {
    const input = e.target as HTMLInputElement;
    for (const f of input.files || []) { if (f.size > 2e6) { toast(f.name + ' is too big. Paste the parts that matter instead.'); continue; } addHandoff(await f.text(), f.name.replace(/\.[^.]+$/, '')); }
    input.value = '';
  });
  // Bin Wizard (or any host page) can hand over a project: postMessage({type: 'motion-lingo:project', project: {...}}),
  // or an AI agent's handoff document: postMessage({type: 'motion-lingo:handoff', name, text})
  const onMsg = (e: MessageEvent) => {
    const d = e.data; if (!d || typeof d !== 'object') return;
    if (d.type === 'motion-lingo:project' && d.project && typeof d.project === 'object') loadProjectText(JSON.stringify({ source: 'bin-wizard', ...d.project }));
    if (d.type === 'motion-lingo:handoff' && typeof d.text === 'string') addHandoff(d.text, typeof d.name === 'string' ? d.name : undefined);
  };
  addEventListener('message', onMsg);

  ta.value = load('prompt', SAMPLE);
  $<HTMLTextAreaElement>('projText').value = project.brief;
  drawLevel(); rebuildProject();
  if (pctx) $<HTMLDetailsElement>('proj').open = true;
  analyse();

  return () => { unwire(); saved.stop(); stopSprint(); ro.disconnect(); removeEventListener('resize', onResize); removeEventListener('message', onMsg); };
}
