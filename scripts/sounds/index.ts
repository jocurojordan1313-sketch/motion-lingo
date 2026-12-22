import type { Out } from './kit.ts';
import first from './first.ts';
import sfx from './sfx.ts';
import sfx2 from './sfx2.ts';

/** Every sound by term id. Each gets the length of its loop in seconds. */
const sounds: Record<string, (dur: number) => Out> = { ...first, ...sfx, ...sfx2 };
export default sounds;
