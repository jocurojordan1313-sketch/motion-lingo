// All library terms, one file per category. Add a file here to add a category batch.
import type { Term, TermTriggers } from '../types.ts';
import animation from './animation.ts';
import camera from './camera.ts';
import editing from './editing.ts';
import game from './game.ts';
import illustration from './illustration.ts';
import kinetic from './kinetic.ts';
import lenses from './lenses.ts';
import composition from './composition.ts';
import lighting from './lighting.ts';
import color from './color.ts';
import vfx from './vfx.ts';
import sound from './sound.ts';
import ui from './ui.ts';

const batches = [ui, animation, editing, kinetic, illustration, game, camera, lenses, composition, lighting, color, vfx, sound];
export const libraryTerms: Term[] = batches.flatMap(b => b.terms);
export const libraryTriggers: Record<string, TermTriggers> = Object.assign({}, ...batches.map(b => b.triggers));
