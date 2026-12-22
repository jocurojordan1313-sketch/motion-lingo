import { describe, expect, it } from 'vitest';
import { terms } from '../../catalog/src/index.ts';
import { compile, loops, still } from '../src/index.ts';

const ids = new Set(terms.map(t => t.id));
describe('loops', () => {
  it('has at most one loop per term, and only for real terms', () => {
    expect(new Set(loops.map(l => l.id)).size).toBe(loops.length);
    expect(loops.filter(l => !ids.has(l.id)).map(l => l.id)).toEqual([]);
  });
  it.each(loops.map(l => [l.id, l] as const))('%s draws cleanly and moves', (_, loop) => {
    const svg = compile(loop);
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    expect(svg).toContain('<animate');
    expect(svg.length).toBeLessThan(260_000);
    expect(still(loop)).not.toMatch(/<animate|NaN|undefined/);
  });
});
