import { describe, expect, it } from 'vitest';
import { guides, recipes, spices, terms, triggers } from '@motion-lingo/catalog';
import { applySaved, buildContext, find, findSaved, findSpice, isMeal, leadWording, parseWords, savedText, spiced, spiceShop, usesSaved, type SavedWord } from '../src/index.ts';

const ids = (text: string, extra = {}) => findSpice(text, spices, terms, { triggers, ...extra }).map(h => h.pair.id);
const T = (id: string) => terms.find(t => t.id === id)!;
const shop = (text: string, phrase: string, id: string, extra = {}) => {
  const start = text.indexOf(phrase);
  return spiceShop(text, { start, end: start + phrase.length, term: T(id) }, spices, terms, { triggers, recipes, guides, ...extra });
};

describe('findSpice', () => {
  it('ties pairs to what the prompt describes', () => {
    const h = findSpice('When the hero punches the robot, I want the hit to feel hard.', spices, terms, { triggers });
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
    expect(project.avoid).toContain('shake');
    expect(ids('The hero punches the robot.', { project })).not.toContain('freeze-and-shake');
  });
  it('stays quiet on plain writing', () => {
    for (const s of ['Our quarterly revenue grew and the meeting moved to Tuesday.', 'Fix the email bounce rate and make the background music fade into silence.', 'Write a post about running shoes that hits our word count.', 'Animate our landing page hero image.'])
      expect(ids(s)).toEqual([]);
  });
});

describe('spiceShop', () => {
  const text = 'A ball drops in, squishes when it lands, and the title slides up.';
  it('puts pairs made for this moment first, not ones for another part of the sentence', () => {
    expect(shop(text, 'squishes', 'squash').pairs.map(p => p.pair.id)).toEqual(['dust-and-thump']);
    expect(shop(text, 'title slides up', 'maskreveal').pairs.map(p => p.phrase)).not.toContain('lands');
  });
  it('gets further from the term as it goes, without repeats', () => {
    const { pairs, items } = shop(text, 'squishes', 'squash'), all = [...pairs.flatMap(p => p.pair.effects.map(e => e.term)), ...items.map(i => i.term.id)];
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain('squash');
    expect(items.map(i => i.tier)).toEqual([...items.map(i => i.tier)].sort());
    expect(items.slice(0, 20).map(i => i.term.id)).toContain('overshoot');
    expect(items.length).toBeGreaterThan(20);
  });
  it('leaves out what the prompt names, what the brief avoids and other media', () => {
    expect(shop(text + ' Add overshoot and settle.', 'squishes', 'squash').items.map(i => i.term.id)).not.toContain('overshoot');
    const project = buildContext({ name: '', brief: 'A game. Avoid screen shake.', source: '' } as never, terms);
    const r = shop('The hero punches the robot.', 'punches', 'hitstop', { project });
    expect([...r.items.map(i => i.term.id), ...r.pairs.flatMap(p => p.pair.effects.map(e => e.term))]).not.toContain('shake');
    expect(shop('A film trailer. The camera slides away really fast.', 'slides away really fast', 'whip').items.filter(i => i.term.cat === 'Game animation' && triggers.terms[i.term.id]?.medium == null)).toEqual([]);
  });
});

describe('the wording', () => {
  it('ties the term and its extras to the phrase', () => {
    expect('squishes' + spiced(leadWording(T('squash')), ['a dust puff at the base', 'a deep impact hit'])).toBe('squishes (squash and stretch, plus a dust puff at the base and a deep impact hit)');
    expect(spiced('mask reveal', [])).toBe(' (mask reveal)');
  });
  it('is not picked apart by the coach afterwards', () => {
    const lead = 'I want them to look powerful', text = lead + spiced(leadWording(T('hero'), true), ['a deep impact hit', 'a short screen shake', 'a slow push in']) + '.';
    expect(find(text, terms, { triggers, recipes, guides, level: 'eager' })).toEqual([]);
  });
  it('is a recipe after 3 pairs, from the 7th extra', () => {
    expect(isMeal([1, 2, 3, 4, 5, 6])).toBe(false);
    expect(isMeal([1, 2, 3, 4, 5, 6, 7])).toBe(true);
  });
});

describe('saved words', () => {
  const s = (id: string, words: string[], ts: string[], more: Partial<SavedWord> = {}): SavedWord => ({ id, words, terms: ts, ...more });
  const run = (text: string, saved: SavedWord[], o = {}) => applySaved(text, findSaved(text, saved, terms, recipes, o));
  const title = s('a', ['title', 'big logo'], ['maskreveal']);
  it('writes the term in after the word, once', () => {
    expect(run('The title slides up. The title fades.', [title])).toBe('The title (mask reveal) slides up. The title fades.');
    expect(run('A Big Logo lands.', [title])).toBe('A Big Logo (mask reveal) lands.');
    expect(run('Titles fly in.', [title])).toBe('Titles (mask reveal) fly in.');
  });
  it('writes sets and recipes', () => {
    expect(run('The ball drops.', [s('b', ['ball'], ['hitstop', 'shake'])])).toBe('The ball (hit stop, plus screen shake) drops.');
    const r = s('c', ['punch'], [], { recipe: { id: recipes[0]!.id, intensity: 5 } });
    expect(run('Then the punch.', [r])).toMatch(/^Then the punch \(extreme intensity; .+\)\.$/);
  });
  it('leaves other words, negations, finished text and the word being typed alone', () => {
    for (const t of ['A subtitle and an entitled title-card.', 'There is no title here.', 'The title (big) lands.', 'Text (with a title) lands.']) expect(run(t, [title])).toBe(t);
    expect(run('The title', [title], { typing: 9 })).toBe('The title');
    expect(run('The title', [title], { done: ['a'] })).toBe('The title');
    expect(run('The title', [{ ...title, off: true }])).toBe('The title');
  });
  it('prefers the longer word', () => {
    expect(run('The title card lands.', [title, s('d', ['title card'], ['shake'])])).toBe('The title card (screen shake) lands.');
  });
  it('is quiet after it has been applied, and survives a term leaving the catalog', () => {
    const once = run('The title lands.', [title]);
    expect(run(once, [title])).toBe(once);
    expect(savedText(s('x', ['a'], ['gone']), terms, recipes)).toBe('');
    expect(usesSaved('My subtitle', title)).toBe(false);
  });
  it('reads a typed list', () => expect(parseWords(' Title, big  logo ,title,')).toEqual(['title', 'big logo']));
});

it('a writer who already named the technique is not told its name', () => {
  expect(find('Add a screen shake when it lands.', terms, { triggers, recipes, guides, level: 'eager' }).flatMap(h => h.phrase === 'screen shake' ? h.terms.map(t => t.id) : [])).not.toContain('shake');
});
