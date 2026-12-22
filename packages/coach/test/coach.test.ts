import { describe, expect, it } from 'vitest';
import { areas, guides, recipes, strength, terms, triggers } from '@motion-lingo/catalog';
import { apply, buildContext, buildGuide, find, projectPicks, type Level } from '../src/index.ts';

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
    expect(apply(text, h.map(hit => ({ hit, term: hit.terms[0] })))).toBe('The ball squashes and stretches and the background blurred with a shallow depth of field.');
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
