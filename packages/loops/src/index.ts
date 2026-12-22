// Every finished loop. Add a category file here; add a loop in that file.
import type { Loop } from './engine.ts';
import animation from './loops/animation.ts';
import camera from './loops/camera.ts';
import color from './loops/color.ts';
import composition from './loops/composition.ts';
import editing from './loops/editing.ts';
import game from './loops/game.ts';
import illustration from './loops/illustration.ts';
import kinetic from './loops/kinetic.ts';
import lenses from './loops/lenses.ts';
import lighting from './loops/lighting.ts';
import music from './loops/music.ts';
import sound from './loops/sound.ts';
import ui from './loops/ui.ts';
import vfx from './loops/vfx.ts';

export { compile, still, type Loop } from './engine.ts';
export const loops: Loop[] = [ui, animation, editing, kinetic, illustration, game, camera, lenses, composition, lighting, color, vfx, sound, music].flat();
