import { describe, expect, it } from 'vitest';
import { guides, questions, recipes, terms, triggers } from '@motion-lingo/catalog';
import { addDetails, answerText, apply, buildContext, detailText, find, namedTerms, parseHandoff, projectFacts, questionsFor, questionsForHit } from '../src/index.ts';

const byId = new Map(terms.map(t => [t.id, t]));
const morph = byId.get('morph')!;
const ids = (xs: { q: { id: string } }[]) => xs.map(x => x.q.id);
const hitFor = (text: string, id: string) => {
  const hit = find(text, terms, { triggers, recipes, guides, level: 'eager', max: 4 }).find(h => h.terms.some(t => t.id === id))!;
  return { hit, term: byId.get(id)! };
};

describe('follow-up questions', () => {
  it('asks a shape morph for shapes and colours', () => {
    expect(questionsFor(morph, questions).map(a => a.q.ask).slice(0, 2)).toEqual(['What shape to what shape?', 'Which colours?']);
  });
  it('does not ask what the sentence already says', () => {
    expect(ids(questionsFor(morph, questions, 'the red circle turns into a star slowly'))).toEqual([]);
    expect(ids(questionsFor(byId.get('typewriter')!, questions, 'the title types “HELLO” on screen'))).not.toContain('text');
  });
  it('stays silent for terms that need nothing', () => {
    expect(questionsFor(byId.get('rigging')!, questions)).toEqual([]);
  });
  it('words the answers right after the term, inside the sentence', () => {
    const text = 'The camera whips over to the next room and we see her.';
    const { hit, term } = { hit: { kind: 'term', phrase: 'whips over', start: 11, end: 21 } as any, term: byId.get('whip')! };
    expect(apply(text, [{ hit, term, details: 'to the left, at a fast, snappy pace' }]))
      .toBe('The camera whips over, using whip pan to the left, at a fast, snappy pace, to the next room and we see her.');
  });
  it('leaves the rewrite alone when nothing is answered', () => {
    const { hit, term } = hitFor('The ball squishes when it lands.', 'squash');
    const asks = questionsForHit('The ball squishes when it lands.', hit, term, questions);
    expect(asks.length).toBeGreaterThan(0);
    expect(detailText(asks)).toBe('');
  });
  it('tidies typed answers and takes half a from/to answer', () => {
    expect(answerText(questions.colors!, ' in teal and pink. ')).toBe('in teal and pink');
    expect(answerText(questions.shapes!, ['from a circle', 'to a star'])).toBe('from a circle to a star');
    expect(answerText(questions.shapes!, ['', 'a star'])).toBe('to a star');
    expect(answerText(questions.scenes!, ['the heist', ''])).toBe('');
    expect(answerText(questions.words!, ['BEFORE', 'AFTER'])).toBe('from “BEFORE” to “AFTER”');
    expect(answerText(questions.text!, '"Go!"')).toBe('reading “Go!”');
  });
  it('every question can word its own options and examples', () => {
    for (const q of Object.values(questions)) {
      const all = q.say.includes('{a}') ? [[q.placeholder!, q.placeholder2!] as [string, string]] : [...q.options.map(o => o.value), ...(q.placeholder ? ['a test'] : [])];
      for (const a of all) { const t = answerText(q, a); expect(t, q.id).not.toBe(''); expect(t, q.id).not.toMatch(/[{}]/); }
    }
  });
});

describe('project context answers first', () => {
  const ctx = buildContext({ brief: 'Launch film.\nBrand colors: navy #14215C, yellow #FFDD00 and cream. No red.\nFonts: Shrikhand for titles, Figtree for text.\nMusic at 128 BPM, exported 9:16.' }, terms);
  it('reads colours, fonts, tempo and frame shape', () => {
    expect(ctx.facts).toEqual({ colors: ['navy #14215C', 'yellow #FFDD00', 'cream'], fonts: ['Shrikhand', 'Figtree'], bpm: ['128 BPM'], ratios: ['9:16'] });
  });
  it('does not take a scene description for a palette', () => {
    expect(projectFacts('A red car chases a black van through a white desert.').colors).toEqual([]);
  });
  it('fills the answer in, and lets the writer change or clear it', () => {
    const asks = questionsFor(morph, questions, '', ctx);
    expect(detailText(asks)).toBe('in navy #14215C, yellow #FFDD00 and cream');
    expect(detailText(asks, { colors: 'red' })).toBe('in red');
    expect(detailText(asks, { colors: '', shapes: ['a circle', 'a star'] })).toBe('from a circle to a star');
  });
  it('keeps the colour section and hex codes of a handoff document', () => {
    const h = parseHandoff('# Film\n## Goal\nA launch film.\n## Colour palette\n- navy `#14215C`\n- `#FFDD00`\n## Setup\nrun `npm i`');
    expect(buildContext({ brief: h.text }, terms).facts.colors).toEqual(['navy #14215C', '#FFDD00']);
  });
});

describe('wording the coach already added', () => {
  const look = (t: string) => find(t, terms, { triggers, recipes, guides, level: 'balanced', max: 4 });
  it('is not suggested again, and neither is the phrase it belongs to', () => {
    expect(look('The circle morphs, using shape morph from a circle to a star, in teal and pink, at a fast, snappy pace, when it lands.')).toEqual([]);
    expect(look('The ball bounces, using ease out bounce with one small bounce.')).toEqual([]);
    expect(look('I want them to look powerful (low-angle hero shot).')).toEqual([]);
  });
  it('still leaves the rest of the prompt open', () => {
    expect(look('The ball squishes, using squash and stretch when it lands, and the letters show up one by one.').map(h => h.terms[0]!.id)).toEqual(['stagger']);
  });
  it('spots a circle turning into a star', () => {
    expect(look('The circle turns into a star.')[0]!.terms[0]!.id).toBe('morph');
  });
});

describe('terms the prompt already names', () => {
  it('offers the open questions and puts the answer after the name', () => {
    const text = 'Open on a shape morph between the two screens.';
    const [s] = namedTerms(text, terms, questions);
    expect(s!.term.id).toBe('morph');
    expect(addDetails(text, s!, 'from a circle to a star')).toBe('Open on a shape morph from a circle to a star between the two screens.');
  });
  it('ignores plain words that happen to be term names', () => {
    expect(namedTerms('Hold on, I need to score the fade and tilt the table.', terms, questions)).toEqual([]);
  });
  it('skips terms already dealt with and phrases that have a suggestion', () => {
    const text = 'Open on a shape morph.';
    expect(namedTerms(text, terms, questions, { skip: ['morph'] })).toEqual([]);
    expect(namedTerms(text, terms, questions, { taken: [{ start: 8, end: 21 }] })).toEqual([]);
  });
});
