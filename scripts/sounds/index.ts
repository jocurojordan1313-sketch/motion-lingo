import type { Out } from './kit.ts';
import first from './first.ts';
import sfx from './sfx.ts';
import sfx2 from './sfx2.ts';
import sfx3 from './sfx3.ts';
import sfx4 from './sfx4.ts';
import tunes from './tunes.ts';
import tunes2 from './tunes2.ts';

/** Every sound by term id. Each gets the length of its loop in seconds. */
const sounds: Record<string, (dur: number) => Out> = { ...first, ...sfx, ...sfx2, ...sfx3, ...sfx4, ...tunes, ...tunes2 };
export default sounds;
