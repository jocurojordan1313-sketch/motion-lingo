import { describe, expect, it } from 'vitest';
import { areas, guides, recipes, strength, terms, triggers } from '@motion-lingo/catalog';
import { COMPACT_KEY, GLOSSARY_HEAD, withGlossary, apply, buildContext, buildGuide, compact, find, guessDetail, guessSubject, projectPicks, slugName, type Level } from '../src/index.ts';

const byId = new Map(terms.map(t => [t.id, t]));
const run = (text: string, level: Level = 'balanced', extra = {}) => find(text, terms, { triggers, recipes, guides, level, ...extra });
const ids = (text: string, level?: Level, extra?: object) => run(text, level, extra).map(h => (h.recipe?.id || h.guide?.id || h.terms.map(t => t.id).join('/')));

describe('find', () => {
  it('swaps vague motion wording for the term', () => {
    expect(ids('The letters show up one by one and it slows down at the end.')).toEqual(['stagger', 'easing']);
  });
  it('spots a feeling and offers the full recipe', () => {
    expect(ids('When the hero punches the robot, I want the hit to feel hard.')).toContain('hit-hard');
  });
  it('reads loose word pairs, and context words raise confidence', () => {
    const h = run('In my game the player swings a sword fast and the enemy flies back.');
    expect(h.map(x => x.terms[0]?.id)).toEqual(['smear', 'knockback']);
    expect(h[1].why[0]).toContain('fits a game prompt');
  });
  it('lets rule-out words cancel a bad match', () => {
    expect(run('Fix the email bounce rate and make the background music fade into silence.')).toEqual([]);
  });
  it('shows fewer suggestions at Light than at Eager', () => {
    const t = 'the camera follows her through a doorway, background is blurry, and her hair keeps moving after she stops';
    expect(run(t, 'light').length).toBeLessThan(run(t, 'eager').length);
  });
  it('turns too-simple words into a guide', () => {
    expect(ids('I want this to be bold.')).toEqual(['bold']);
  });
});

describe('project context', () => {
  const brief = 'Rust Knight launch trailer. A gritty, fast-paced action trailer for our indie game. Style guide: dark palette, cinematic, anime-inspired impact frames. Avoid glitch effects and fisheye lenses, but keep it punchy. No cute bouncy stuff.';
  const ctx = buildContext({ name: 'Rust Knight', brief }, terms);
  it('reads medium, mood, style, pace and the avoid list', () => {
    expect(ctx.medium).toEqual(expect.arrayContaining(['game', 'video']));
    expect(ctx.moods).toContain('gritty, real');
    expect(ctx.styles).toEqual(expect.arrayContaining(['anime', 'cinematic']));
    expect(ctx.pace).toBe('fast');
    expect(ctx.avoid).toEqual(expect.arrayContaining(['glitch', 'fisheye', 'squash']));
  });
  it('hides what the brief rules out and explains picks in the brief’s words', () => {
    const picks = projectPicks(ctx, terms);
    expect(picks[0].why.join(' ')).toMatch(/gritty|action|anime/);
    const h = run('The enemy flies back and the ball squishes.', 'balanced', { project: ctx, projectPicks: picks });
    expect(h.map(x => x.terms[0]?.id)).toEqual(['knockback']);
    expect(h[0].why[0].join(' ')).toContain('your brief');
  });
});

describe('apply and guides', () => {
  it('applies swaps and additions', () => {
    const text = 'The ball squishes and the background is blurry.';
    const h = run(text);
    expect(apply(text, h.map(hit => ({ hit, term: hit.terms[0] })))).toBe('The ball squishes, using squash and stretch and the background is blurry, using shallow depth of field.');
  });
  it('builds guide wording from the picks', () => {
    const bold = guides.find(g => g.id === 'bold')!;
    expect(buildGuide(bold, { option: 2, strength: 2, area: 0 }, strength, areas, byId).text)
      .toBe('fast and punchy, pushed over the top, using hit stop, screen shake and whip pan');
  });
});

describe('library terms', () => {
  it('stays quiet when the writer already used the pro word', () => {
    expect(run('Soft light and pastel colors on the product.').map(h => h.terms[0]?.id)).not.toContain('softlight');
  });
  it('prefers an exact phrase over a loose pair', () => {
    expect(ids('Website hero: cards appear as you scroll, buttons lean toward the mouse, and the menu icon turns into an X.'))
      .toEqual(['revealonscroll', 'magnetic', 'morphicon/hamburger']);
  });
  it('covers lighting, sound and game feel', () => {
    expect(ids('Horror short: hallway lit from below, the camera slowly gets closer to the door, everything goes silent.'))
      .toEqual(['underlight', 'pushin', 'silencebeat']);
    expect(ids('Platformer: the jump feels floaty and coins should fly to the counter when collected.')).toEqual(['jumparc/fastfall', 'collectburst']);
  });
});

describe('agent handoff documents', () => {
  it('keeps the creative sections and drops set-up and code', async () => {
    const { parseHandoff } = await import('../src/context.ts');
    const doc = `# Rust Knight trailer\n\n## Goal\nA 60 second action trailer for YouTube. Combat should feel heavy.\n\n## Setup\nRun npm install.\n\n\`\`\`\nnpm run dev\n\`\`\`\n\n## Style and tone\nGritty, anime impact frames. Avoid glitch effects.\n`;
    const h = parseHandoff(doc);
    expect(h.name).toBe('Rust Knight trailer');
    expect(h.text).toContain('Combat should feel heavy');
    expect(h.text).toContain('Avoid glitch effects');
    expect(h.text).not.toContain('npm');
    expect(h.dropped).toContain('Setup');
  });
  it('reads JSON handoffs', async () => {
    const { parseHandoff } = await import('../src/context.ts');
    const h = parseHandoff(JSON.stringify({ title: 'Ad', summary: 'A calm product ad.', repo: 'x/y', style: 'premium, minimal' }));
    expect(h.name).toBe('Ad');
    expect(h.text).toContain('premium');
    expect(h.text).not.toContain('x/y');
  });
});

describe('recipes tied to a phrase', () => {
  it('keeps the phrase, drops removed steps, adds extras and intensity', async () => {
    const { weaveRecipe, find } = await import('../src/index.ts');
    const text = 'When the hero punches the robot, I want the hit to feel hard.';
    const h = find(text, terms, { triggers, recipes, guides }).find(x => x.kind === 'recipe')!;
    expect(h).toBeTruthy();
    const first = h.recipe!.phases[0]!.items.find(([id]) => id)![0]!;
    const out = weaveRecipe(text, h, terms, { skip: [first], extra: ['dutch'], intensity: 4 });
    expect(out).toContain(h.phrase + ' (strong intensity; ');
    expect(out).toContain('also dutch angle');
    expect(out).not.toContain(byId.get(first)!.name.toLowerCase() + ',');
  });
});

describe('options per phrase', () => {
  const opts = async (text: string) => {
    const { padOptions } = await import('../src/index.ts');
    return padOptions(run(text, 'balanced', { max: 4 }), terms, 4, [], triggers, text);
  };
  it('offers other real readings of the phrase without changing the top pick', async () => {
    const h = await opts('The letters show up one by one.');
    const t = h[0]!.terms.map(x => x.id);
    expect(t[0]).toBe('stagger');
    expect(t).toContain('typewriter');
    expect(new Set(t).size).toBe(t.length);
    expect(h[0]!.why.length).toBe(t.length);
  });
  it('never offers an opposite or a mere neighbour', async () => {
    const t = (await opts('The title slows down at the end.')).flatMap(h => h.terms.map(x => x.id));
    expect(t).toContain('easing');
    expect(t).not.toContain('linear');
    expect((await opts('Cards show up one by one.'))[0]!.terms.map(x => x.id)).toEqual(['stagger']);
  });
});

describe('compact form', () => {
  const S = 'The letters show up one by one, then a ball drops in, squishes when it lands, and the title slides up. When the hero punches the robot, I want the hit to feel hard. I want them to look powerful. The camera slides away really fast to the next shot, which fades into the end card. The ending should feel lonely and a little dreamy.';
  const hits = find(S, terms, { triggers, recipes, guides, max: 4 }).filter(h => h.kind !== 'guide');
  const picks = hits.map(h => ({ hit: h, term: h.terms[0], recipe: h.kind === 'recipe' ? { intensity: 4 } : undefined }));
  const out = compact(S, picks, terms);
  it('guesses the subject of each phrase', () => {
    const sub = Object.fromEntries(hits.map(h => [h.phrase.replace(/^squishes.*/, 'squishes'), guessSubject(S, h)]));
    expect(sub).toMatchObject({ 'one by one': 'letters', squishes: 'ball', 'title slides up': 'title', 'hit to feel hard': 'hit', 'look powerful': 'hero', 'fades into': 'shot', dreamy: 'ending' });
  });
  it('writes subject(term: detail + term > term) lines under a key and the prompt', () => {
    const lines = out.split('\n');
    expect(lines[0]).toBe(COMPACT_KEY);
    expect(lines[1]).toBe(S);
    expect(lines).toContain('ball(squash-and-stretch)');
    expect(lines).toContain('title(mask-reveal: up)');
    expect(lines).toContain('camera(whip-pan: away)');
    expect(lines.find(l => l.startsWith('hit('))).toMatch(/^hit\(anticipation \+ .* > hit-stop .*\)@strong$/);
  });
  it('lets the writer change a subject and add a detail, and merges picks on one subject', () => {
    const t = byId.get('squashstretch') || terms.find(x => x.name === 'Squash and stretch')!;
    const h = hits.find(x => x.phrase.startsWith('squishes'))!;
    const o = compact(S, [{ hit: h, term: t, subject: 'title', detail: 'on landing' }, { hit: hits.find(x => x.phrase === 'title slides up')!, term: hits.find(x => x.phrase === 'title slides up')!.terms[0] }], terms, { key: false });
    expect(o.split('\n')).toEqual([S, 'title(squash-and-stretch: on landing + mask-reveal: up)']);
  });
  it('reads "pops in from the left" as a detail and skips one the name already says', () => {
    const T = 'A spinning logo pops in from the left.';
    const [h] = find(T, terms, { triggers, recipes, guides });
    expect(guessSubject(T, h!)).toBe('logo');
    expect(guessDetail(h!, T, h!.terms[0])).toBe('from the left');
    expect(slugName('Ease in / ease out (cubic)')).toBe('ease-in-ease-out');
  });
});

describe('matching by meaning, negation and the explain option', () => {
  it('finds a term from how it is described when no cue matches', () => {
    const h = find('The character can still jump a moment after walking off the ledge.', terms, { triggers, recipes, guides });
    expect(h.flatMap(x => x.terms.map(t => t.id))).toContain('coyotetime');
    expect(find('The character can still jump a moment after walking off the ledge.', terms, { triggers, recipes, guides, meaning: false }).flatMap(x => x.terms.map(t => t.id))).not.toContain('coyotetime');
  });
  it('never lets a meaning match replace a cue match', () => {
    const h = find('The ball squishes and the background is blurry.', terms, { triggers, recipes, guides });
    expect(h.map(x => x.terms[0]?.id)).toEqual(['squash', 'dof']);
  });
  it('stays quiet on things the writer says not to do', () => {
    for (const s of ['I don\'t want any glitch effects.', 'No lens flares please.', 'Don\'t add any screen shake.'])
      expect(find(s, terms, { triggers, recipes, guides })).toEqual([]);
    expect(find('No music, but the logo should glitch in.', terms, { triggers, recipes, guides }).length).toBeGreaterThan(0);
  });
  it('explains each picked term once, for small models', () => {
    const t = byId.get('squash')!;
    expect(withGlossary('A ball, using squash and stretch.', [t, t])).toBe(`A ball, using squash and stretch.\n\n${GLOSSARY_HEAD}\n- Squash and stretch: ${t.desc}`);
    const S = 'The ball squishes when it lands.';
    const [h] = find(S, terms, { triggers, recipes, guides });
    expect(compact(S, [{ hit: h!, term: h!.terms[0] }], terms, { explain: true, key: false })).toBe(`${S}\nball(squash-and-stretch)\n\n${GLOSSARY_HEAD}\n- Squash and stretch: ${t.desc}`);
  });
});
