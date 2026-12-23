import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { terms } from '../../catalog/src/index.ts';
import { loops } from '../src/index.ts';
import { SHARDS } from './check.ts';

const ids = new Set(terms.map(t => t.id));
describe('loops', () => {
  it('has at most one loop per term, and only for real terms', () => {
    expect(new Set(loops.map(l => l.id)).size).toBe(loops.length);
    expect(loops.filter(l => !ids.has(l.id)).map(l => l.id)).toEqual([]);
  });
  it('has a drawing test file for every shard', () => {
    expect(readdirSync(new URL('.', import.meta.url)).filter(f => /^draw\d+\.test\.ts$/.test(f))).toHaveLength(SHARDS);
  });
});
