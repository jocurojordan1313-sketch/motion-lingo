import { describe, expect, it } from 'vitest';
import { guides, recipes, spices, terms, triggers } from '@motion-lingo/catalog';
import { applySpice, buildContext, find, findSpice, isMeal, outsideSpice, splitPicks, type SpicePick } from '../src/index.ts';

const spice = (text: string, extra = {}) => findSpice(text, spices, terms, { triggers, ...extra });
const ids = (text: string, extra = {}) => spice(text, extra).map(h => h.pair.id);
const both = (id: string): SpicePick[] => { const pair = spices.find(p => p.id === id)!; return pair.effects.map(e => ({ pair, term: e.term })); };

describe('findSpice', () => {
  it('ties pairs to what the prompt describes', () => {
    const h = spice('When the hero punches the robot, I want the hit to feel hard.');
    expect(h.map(x => x.pair.id)).toEqual(['freeze-and-shake', 'sparks-and-shove']);
    expect(h[0]!.phrase).toBe('punches the robot');
  });
  it('keeps loud ideas out of calm sentences, and quiet ideas out of loud ones', () => {
    expect(ids('A leaf gently falls onto the water.')).toEqual([]);
    expect(ids('The ending should feel lonely and a little dreamy.')).toEqual(['air-and-light', 'slow-breath']);
  });
  it('respects "don\'t", effects already asked for, and the brief', () => {
    expect(ids("Animate a circle. Don't make it spin.")).toEqual([]);
    expect(ids('The hero punches the robot with a screen shake.')).not.toContain('freeze-and-shake');
    const project = buildContext({ name: '', brief: 'A game. Avoid screen shake.', source: '' } as never, terms);
    if (project.avoid.includes('shake')) expect(ids('The hero punches the robot.', { project })).not.toContain('freeze-and-shake');
    else throw new Error('brief did not register');
  });
  it('stays quiet on plain writing', () => {
    for (const s of ['Our quarterly revenue grew and the meeting moved to Tuesday.', 'Fix the email bounce rate and make the background music fade into silence.', 'Write a post about running shoes that hits our word count.', 'Animate our landing page hero image.'])
      expect(ids(s)).toEqual([]);
  });
  it('never repeats an effect across the ideas', () => {
    const t = spice('The logo appears, a ball drops in, lands and shatters, then the hero punches the robot and it explodes.').flatMap(h => h.pair.effects.map(e => e.term));
    expect(new Set(t).size).toBe(t.length);
  });
});

describe('applySpice', () => {
  it('rewrites the sentence at the action, never at the end', () => {
    const text = 'A ball drops in, squishes when it lands, and rolls off.';
    const r = applySpice(text, spice(text), both('dust-and-thump'));
    expect(r.text).toBe('A ball drops in, squishes when it lands with a dust puff at the base and a deep impact hit, and rolls off.');
    expect(r.added.map(([a, b]) => r.text.slice(a, b))).toEqual(['with a dust puff at the base and a deep impact hit']);
  });
  it("joins the writer's own \"with\"", () => {
    const text = 'The coin pops up with a little sparkle.';
    expect(applySpice(text, spice(text), both('pop-and-burst').slice(0, 1)).text).toBe('The coin pops up with a quick spring in size and a little sparkle.');
  });
  it('added wording is not offered again, and is left out of the suggestions', () => {
    const text = 'I want them to look powerful.', out = applySpice(text, spice(text), both('low-and-loud')).text;
    expect(ids(out)).not.toContain('low-and-loud');
    const hits = outsideSpice(out, find(out, terms, { triggers, recipes, guides }), spices);
    expect(hits.every(h => h.end <= text.length - 1)).toBe(true);
  });
});

describe('the limit', () => {
  const four = [...both('dust-and-thump'), ...both('windup-and-wobble')];
  it('is a recipe from the 4th effect', () => {
    expect(isMeal(four.slice(0, 3))).toBe(false);
    expect(splitPicks(four).extra.map(p => p.term)).toEqual(['overshoot']);
  });
  it('can count pairs instead', () => {
    const lim = { count: 3, unit: 'pair' as const };
    expect(isMeal(four, lim)).toBe(false);
    expect(splitPicks([...four, ...both('dread'), ...both('air-and-light')], lim).extra).toHaveLength(2);
  });
});

it('a writer who already named the technique is not told its name', () => {
  expect(find('Add a screen shake when it lands.', terms, { triggers, recipes, guides, level: 'eager' }).flatMap(h => h.phrase === 'screen shake' ? h.terms.map(t => t.id) : [])).not.toContain('shake');
});
