import { LEVELS, addition, apply, buildContext, buildGuide, find, guideAreas, projectPicks, recipeSentence, type Hit, type Level, type Project, type ProjectContext, type ProjectPick } from '@motion-lingo/coach';
import type { Recipe } from '@motion-lingo/catalog';
import { sprint, startSprint, toast } from '@motion-lingo/brand';
import { areas, byId, copy, esc, guides, load, recipes, save, slot, strength, terms, termLink, triggers } from '../lib.ts';

const SAMPLE = 'Logo intro for my channel. I want it to be bold. The letters show up one by one, then a ball drops in, squishes when it lands, and the title slides up and slows down at the end. Then we see the hero on a cliff. When the hero punches the robot, I want the hit to feel hard. I want them to look powerful, and I want to show how huge the city behind them is. The camera slides away really fast to the next shot, which fades into the end card. The ending should feel lonely and a little dreamy.';
const SAMPLE_BRIEF = 'Rust Knight launch trailer. A gritty, fast-paced action trailer for our indie game, 60 seconds, for YouTube and TikTok. Combat should feel heavy and impactful. Style guide: dark palette, cinematic lighting, anime-inspired impact frames on the biggest hits. Avoid glitch effects and fisheye lenses, but keep it punchy. No cute bouncy stuff.';
const LVL_NOTE: Record<Level, string> = { light: 'Only speaks up when it is sure.', balanced: 'Strong matches, plus loose ones that fit your project.', eager: 'Every idea, including loose guesses.' };

interface ProjState { name: string; brief: string; source: string; removed: string[]; unavoid: string[]; extra: Partial<Project> | null }
const blankProject = (): ProjState => ({ name: '', brief: '', source: 'manual', removed: [], unavoid: [], extra: null });
type GuideState = { option?: number; strength?: number; area?: number };

export function renderCoach(main: HTMLElement): () => void {
  main.innerHTML = `
  <div class="poster"><div class="wrap">
    <div class="hero"><div class="eyebrow">Prompt coach</div><h1>Say what you see, get the word pros use.</h1>
      <p>Write your prompt the way you would say it. Vague phrases get highlighted with the proper term, why it fits, and an example of it moving.</p></div></div>
    <button class="poster__scene" id="scene" type="button" aria-label="A chameleon sprinting at full speed. Tap to make it zoom off and change color.">${sprint()}</button>
  </div>
  <div class="wrap">
    <div class="coach">
      <div class="stack">
        <details class="proj panel" id="proj">
          <summary>Project context <span id="projSum">Add a brief or style guide so suggestions fit your project</span></summary>
          <div class="stack" style="margin-top:var(--space-3)">
            <input class="field" type="text" id="projName" placeholder="Project name" aria-label="Project name">
            <textarea class="field" id="projText" spellcheck="false" placeholder="Paste a project brief or style guide: what it is, who it's for, the mood and style you're after, and anything to avoid." aria-label="Project brief or style guide"></textarea>
            <div class="row">
              <button class="btn btn--ghost btn--sm" type="button" id="projFileBtn">Upload brief or Bin Goblin project</button>
              <input type="file" id="projFile" accept=".txt,.md,.json,text/plain,text/markdown,application/json" hidden>
              <button class="btn btn--ghost btn--sm" type="button" id="projSample">Sample brief</button>
              <button class="btn btn--ghost btn--sm" type="button" id="projClear">Clear</button>
            </div>
            <div class="params" id="params"></div>
            <div id="picksWrap" hidden><div style="font-weight:var(--font-weight-medium);margin-bottom:var(--space-2)">Picked for this project</div><div class="picks" id="picks"></div></div>
          </div>
        </details>
        <div class="editor"><div class="editor__bd" id="bd" aria-hidden="true"></div><textarea class="editor__ta" id="prompt" spellcheck="false" aria-label="Your prompt"></textarea></div>
        <div class="legend"><span><mark class="hl"></mark>Term</span><span><mark class="hl hl--goal"></mark>Goal</span><span><mark class="hl hl--recipe"></mark>Recipe</span><span><mark class="hl hl--guide"></mark>Too vague</span><span><mark class="hl hl--pair"></mark>Loose match</span></div>
        <div class="row">
          <button class="btn btn--primary" id="applyAll" type="button">Apply all terms</button>
          <button class="btn" id="copyPrompt" type="button">Copy prompt</button>
          <button class="btn btn--ghost" id="sample" type="button">Load sample</button>
        </div>
        <div class="row"><b>How picky</b><div class="seg" role="group" aria-label="How picky the coach is" id="lvl">${(Object.keys(LEVELS) as Level[]).map(l => `<button class="chip" type="button" data-l="${l}">${LEVELS[l].label}</button>`).join('')}</div><span class="muted small" id="lvlNote"></span></div>
      </div>
      <div class="coach__side panel">
        <div class="row" style="justify-content:space-between;margin-bottom:var(--space-3)"><h2 id="sgTitle">Suggestions</h2></div>
        <div class="sugs" id="sugs" aria-live="polite"></div>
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
  let pctx: ProjectContext | null = null, ppicks: ProjectPick[] = [];
  const gstate = new Map<string, GuideState>();
  const gkey = (m: Hit) => m.guide!.id + '@' + m.start;

  function rebuildProject() {
    const x = project.extra || {};
    const base = buildContext({ name: project.name, brief: project.brief, source: project.source, medium: x.medium, moods: x.moods, styles: x.styles, pace: x.pace, avoid: x.avoid, removed: project.removed }, terms);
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
    if (document.activeElement !== $('projText')) $<HTMLTextAreaElement>('projText').value = project.brief;
    if (!pctx) { $('params').innerHTML = ''; $('picksWrap').hidden = true; $('projSum').textContent = 'Add a brief or style guide so suggestions fit your project'; return; }
    const chip = (label: string, key: string, cls = '') => `<span class="chip ${cls}">${esc(label)}<button class="chip__x" type="button" data-rm="${esc(key)}" aria-label="Remove ${esc(label)}">×</button></span>`;
    const line = (name: string, items: string[]) => (items.length ? `<div><b>${name}</b>${items.join('')}</div>` : '');
    const live = (l: string) => !project.removed.includes(l);
    $('params').innerHTML =
      line('Medium', pctx.medium.map(m => chip(m === 'ui' ? 'UI' : m, 'medium:' + m))) +
      line('Mood', pctx.moods.filter(live).map(l => chip(l, l))) +
      line('Style', pctx.styles.filter(live).map(l => chip(l, l))) +
      line('Pace', pctx.pace && live(pctx.pace) ? [chip(pctx.pace, pctx.pace)] : []) +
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
        project = { name: j.name || name || '', brief: [j.brief, j.styleGuide].filter(Boolean).join('\n\n'), source: j.source || 'bin-goblin', removed: [], unavoid: [], extra: { medium: j.medium, moods: j.moods, styles: j.styles, pace: j.pace, avoid: j.avoid } };
        rebuildProject(); analyse(); toast('Project loaded' + (j.source ? ' from ' + j.source : '')); return;
      } catch { toast("That JSON file couldn't be read"); return; }
    }
    project = { ...project, name: project.name || name || '', brief: t, source: 'upload', removed: [], unavoid: [] };
    rebuildProject(); analyse(); toast('Brief loaded');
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

  const recipeItem = ([id, note]: [string | null, string]) => {
    const t = id ? byId.get(id) : undefined;
    const [title, ...rest] = note.split(':');
    return `<div class="ritem">${t ? slot(t, 'sm') : '<div class="nodemo">no term yet</div>'}<div>${t ? `<a href="${termLink(t)}"><b>${esc(t.name)}</b></a>${esc(note)}` : `<b>${esc(title)}</b>${esc(rest.join(':').trim() || note)}`}</div></div>`;
  };
  const recipeHTML = (r: Recipe, i: number) => `<div class="stack"><div>A recipe for <q>${esc(matches[i]!.phrase)}</q></div><h3>${esc(r.goal)}</h3><div class="muted small">${esc(r.medium)}</div>${r.phases.map(ph => `<div class="rphase"><h4>${esc(ph.name)}</h4><div class="ritems">${ph.items.map(recipeItem).join('')}</div></div>`).join('')}<div class="row"><button class="btn btn--primary btn--sm" type="button" data-act="recipe" data-r="${esc(r.id)}">Add recipe to prompt</button></div></div>`;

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
    const n = matches.reduce((a, m) => a + (m.kind === 'recipe' || m.kind === 'guide' ? 1 : m.terms.length), 0);
    $('sgTitle').textContent = n ? `${n} suggestion${n > 1 ? 's' : ''}` : 'Suggestions';
    let k = 0;
    $('sugs').innerHTML = n ? matches.map((m, i) => m.kind === 'guide' ? guideHTML(m, i)
      : m.kind === 'recipe' ? `<div class="card rcard enter${i === active ? ' is-active' : ''}" data-i="${i}" style="--i:${k++}">${recipeHTML(m.recipe!, i)}</div>`
      : m.terms.map((t, j) => `
      <div class="card sug sug--${m.kind} enter${i === active ? ' is-active' : ''}" data-i="${i}" style="--i:${k++}">
        ${slot(t, 'sm')}
        <div>
          <div class="small">${m.kind === 'goal' ? `To <q>${esc(m.phrase)}</q>, try` : m.kind === 'pair' ? `<q>${esc(m.phrase)}</q> sounds like` : `<q>${esc(m.phrase)}</q> could be`}</div>
          <a class="sug__term" href="${termLink(t)}">${esc(t.name)}</a>
          <p>${esc(t.desc)}</p>
          <div class="why"><b>Why:</b> ${esc((m.why[j] || []).join(' · '))}</div>
          <div class="row"><button class="btn btn--primary btn--sm" type="button" data-act="swap" data-i="${i}" data-j="${j}">${m.kind === 'term' ? `Use “${esc(t.swap)}”` : `Add “${esc(addition(m, t))}”`}</button><button class="btn btn--ghost btn--sm" type="button" data-act="snip" data-i="${i}" data-j="${j}">Copy snippet</button></div>
        </div>
      </div>`).join('')).join('')
      : '<div class="empty">No vague motion phrases or goals found yet. Try words like bounces, fades into, look powerful, feel lonely or show how huge.</div>';
  }

  function grow() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  function analyse() {
    grow();
    matches = find(ta.value, terms, { triggers, recipes, guides, level, project: pctx, projectPicks: ppicks });
    if (active >= matches.length) active = -1;
    drawBackdrop(); drawSugs(); save('prompt', ta.value);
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
  function addRecipe(id: string) {
    const r = recipes.find(x => x.id === id)!;
    ta.value = ta.value.trimEnd() + '\n\n' + recipeSentence(r, terms);
    active = -1; analyse(); toast('Recipe added: ' + r.goal);
  }

  ta.addEventListener('input', analyse);
  ta.addEventListener('scroll', () => { bd.scrollTop = ta.scrollTop; });
  ta.addEventListener('click', caretCheck);
  ta.addEventListener('keyup', caretCheck);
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
      gstate.delete(gkey(m)); active = -1; analyse(); toast('Prompt updated'); return;
    }
    if (d.act === 'recipe') { addRecipe(d.r!); return; }
    const hit = matches[+d.i!]!, term = hit.terms[+d.j!]!;
    if (d.act === 'swap') { ta.value = apply(ta.value, [{ hit, term }]); active = -1; analyse(); toast('Added ' + term.name); }
    else copy(term.snippet, 'Snippet');
  });
  $('sugs').addEventListener('pointerover', e => { const s = (e.target as HTMLElement).closest<HTMLElement>('.sugs > .card'); if (s) setActive(+s.dataset.i!, false); });
  $('applyAll').addEventListener('click', () => {
    if (!matches.length) return toast('Nothing to apply');
    const n = matches.length;
    ta.value = apply(ta.value, matches.filter(h => h.kind !== 'recipe' && h.kind !== 'guide').map(hit => ({ hit, term: hit.terms[0]! })));
    for (const h of matches.filter(h => h.kind === 'recipe')) ta.value = ta.value.trimEnd() + '\n\n' + recipeSentence(h.recipe!, terms);
    active = -1; analyse(); toast(`${n} suggestion${n > 1 ? 's' : ''} applied`);
  });
  $('copyPrompt').addEventListener('click', () => copy(ta.value, 'Prompt'));
  $('sample').addEventListener('click', () => { ta.value = SAMPLE; active = -1; analyse(); });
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
    const t = byId.get(b.dataset.add!)!;
    ta.value = ta.value.trimEnd() + (ta.value.trim() ? ' ' : '') + t.snippet; active = -1; analyse(); toast('Added ' + t.name);
  });
  // Bin Goblin (or any host page) can hand over a project: postMessage({type: 'motion-lingo:project', project: {...}})
  const onMsg = (e: MessageEvent) => { const d = e.data; if (d && d.type === 'motion-lingo:project' && d.project && typeof d.project === 'object') loadProjectText(JSON.stringify({ source: 'bin-goblin', ...d.project })); };
  addEventListener('message', onMsg);

  ta.value = load('prompt', SAMPLE);
  $<HTMLTextAreaElement>('projText').value = project.brief;
  drawLevel(); rebuildProject();
  if (pctx) $<HTMLDetailsElement>('proj').open = true;
  analyse();

  return () => { stopSprint(); ro.disconnect(); removeEventListener('resize', onResize); removeEventListener('message', onMsg); };
}
