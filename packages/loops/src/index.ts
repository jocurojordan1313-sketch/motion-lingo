// Every finished loop. Add a category file here; add a loop in that file.
import type { Loop } from './engine.ts';
import animation from './loops/animation.ts';
import camera from './loops/camera.ts';
import color from './loops/color.ts';
import composition from './loops/composition.ts';
import essentials from './loops/essentials.ts';
import editing from './loops/editing.ts';
import game from './loops/game.ts';
import illustration from './loops/illustration.ts';
import kinetic from './loops/kinetic.ts';
import lenses from './loops/lenses.ts';
import lighting from './loops/lighting.ts';
import music from './loops/music.ts';
import sound from './loops/sound.ts';
import ui from './loops/ui.ts';
import ui2 from './loops/ui2.ts';
import ui3 from './loops/ui3.ts';
import animation2 from './loops/animation2.ts';
import animation3 from './loops/animation3.ts';
import editing2 from './loops/editing2.ts';
import editing3 from './loops/editing3.ts';
import kinetic2 from './loops/kinetic2.ts';
import kinetic3 from './loops/kinetic3.ts';
import vfx from './loops/vfx.ts';

export { compile, still, type Loop } from './engine.ts';
export const loops: Loop[] = [essentials, ui, ui2, ui3, animation, animation2, animation3, editing, editing2, editing3, kinetic, kinetic2, kinetic3, illustration, game, camera, lenses, composition, lighting, color, vfx, sound, music].flat();
