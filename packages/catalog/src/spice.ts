/* "Spice it up": effects that lift a whole animation, offered in twos that work well together.
   Plain data, so a native app can read it from exports/native. The matching is in packages/coach/src/spice.ts.

   Each pair belongs to an action the writer already described (`cues`), and each effect carries the wording
   that ties it to that action: "a ball drops in" -> "a ball drops in with a smear frame and a burst of dust". */
import type { Medium, Pattern } from './types.ts';

export interface SpiceEffect {
  term: string;
  /** What reads after "with": "a short screen shake on impact". */
  with: string;
}
export interface SpicePair {
  id: string;
  /** Short name on the card. */
  name: string;
  /** What the two do together, in one line. */
  why: string;
  /** Actions in the prompt this pair suits, best place first: the earliest pattern that matches wins. */
  cues: Pattern[];
  effects: [SpiceEffect, SpiceEffect];
  /** Only for prompts about these (a prompt that doesn't say is fine). */
  medium?: Medium[];
  /** Words in the same sentence that rule the pair out. */
  not?: Pattern[];
  /** 'soft' pairs are the only ones offered in a calm sentence, and are never offered in a loud one. */
  mood?: 'loud' | 'soft';
}

/** How much can be added before it counts as a recipe. `unit: 'pair'` would make the limit 3 pairs (6 effects). */
export const spiceLimit: { count: number; unit: 'effect' | 'pair' } = { count: 3, unit: 'effect' };
/** Pairs shown at once. */
export const spiceShown = 3;

/** Words that make a sentence calm, or loud. */
export const spiceMoods: { calm: Pattern[]; loud: Pattern[] } = {
  calm: ['calm(?:ly|ing)?', 'gentl[ey]', 'soft(?:ly)?', 'slow(?:ly)?', 'subtle', 'subtly', 'quiet(?:ly)?', 'lonely', 'dreamy', 'peaceful(?:ly)?', 'delicate(?:ly)?', 'elegant(?:ly)?', 'sad(?:ly)?', 'melanchol(?:y|ic)', 'tender(?:ly)?', 'minimal', 'relax(?:ed|ing)', 'intimate', 'serene'],
  loud: ['hard', 'fast', 'quick(?:ly)?', 'heavy', 'hits?', 'punch(?:es|y|ing)?', 'slams?', 'smash(?:es|ing)?', 'crash(?:es|ing)?', 'explo(?:des?|ding|sions?)', 'epic', 'aggressive(?:ly)?', 'crazy', 'intense', 'wild', 'energetic', 'powerful', 'hype']
};
/** Words just before an action that mean the writer does not want it. */
export const spiceNegations: Pattern[] = ['no', 'not', 'never', 'without', 'avoid', "don['’]?t", "doesn['’]?t", "shouldn['’]?t", "won['’]?t", "isn['’]?t", 'stop', 'instead of'];
/** Words that end the phrase an action belongs to ("punches the robot | and ..."). Punctuation ends it too. */
export const spiceStops: string[] = ['and', 'then', 'when', 'whenever', 'while', 'as', 'before', 'after', 'but', 'so', 'with', 'which', 'that', 'where', 'until', 'because', 'using', 'if', 'i', 'we', 'or', 'like', 'to'];

export const spices: SpicePair[] = [
  // --- impacts and landings
  { id: 'freeze-and-shake', name: 'Freeze and shake', why: 'A tiny pause, then the whole frame takes the blow.', mood: 'loud',
    cues: ['punch(?:es|ed|ing)?', 'kick(?:s|ed|ing)?', 'hits', 'smash(?:es|ed|ing)?', 'slam(?:s|med|ming)?', 'strik(?:es|ing)', 'crash(?:es|ed|ing)?', 'collid(?:es?|ing)', 'attack(?:s|ed|ing)'],
    not: ['credit card', 'the beat', 'spam', 'sales', 'word count', 'target', 'deadline', 'goals?', 'budget'],
    effects: [{ term: 'hitstop', with: 'a few frames of hit stop on contact' }, { term: 'shake', with: 'a short screen shake' }] },
  { id: 'sparks-and-shove', name: 'Sparks and shove', why: 'You see where it landed and how much force it had.', mood: 'loud',
    cues: ['punch(?:es|ed|ing)?', 'kick(?:s|ed|ing)?', 'smash(?:es|ed|ing)?', 'slash(?:es|ed|ing)?', 'attack(?:s|ed|ing)'],
    effects: [{ term: 'hitsparks', with: 'hit sparks at the point of contact' }, { term: 'knockback', with: 'a hard knockback' }] },
  { id: 'dust-and-thump', name: 'Dust and thump', why: 'The ground reacts, so the landing has weight.',
    cues: ['lands?', 'landing', 'landed', 'drops? (?:in|down|onto|into|from)', 'falls? (?:in|down|onto|into|from|to)', 'touch(?:es)? down', 'stomps?', 'thuds?'],
    not: ['landing page', 'snow', 'rain', 'leaf', 'leaves', 'petals?', 'feathers?', 'asleep', 'in love'],
    effects: [{ term: 'dustpuff', with: 'a dust puff at the base' }, { term: 'impacthit', with: 'a deep impact hit' }] },
  { id: 'windup-and-wobble', name: 'Wind-up and wobble', why: 'It leans in before it goes and jiggles after it stops, so it feels alive.',
    cues: ['jump(?:s|ed|ing)?', 'leap(?:s|ed|ing)?', 'hop(?:s|ped|ping)?', 'bounc(?:es?|ed|ing)', 'drops? (?:in|down|onto|into|from)'],
    not: ['jump cuts?', 'bounce rate', 'jumps? to the next', 'leans? back', 'crouch(?:es|ing)?', 'winds? up'],
    effects: [{ term: 'anticipation', with: 'a quick anticipation beat first' }, { term: 'overshoot', with: 'an overshoot and settle' }] },
  { id: 'crack-and-ring', name: 'Shockwave and flash', why: 'One bright frame, then a ring that pushes outward.', mood: 'loud',
    cues: ['explod(?:es?|ed|ing)', 'explosions?', 'blows? up', 'bursts? (?:open|out|into|through)', 'goes off', 'detonat(?:es?|ed|ing)', 'erupts?'],
    not: ['alarms?', 'bursts? into (?:tears|laughter|song)'],
    effects: [{ term: 'shockwave', with: 'a shockwave ring' }, { term: 'flashframe', with: 'a single white flash frame' }] },
  { id: 'pieces-in-slowmo', name: 'Pieces in slow motion', why: 'Time stretches so every fragment gets its moment.',
    cues: ['shatter(?:s|ed|ing)?', 'break(?:s|ing)? (?:apart|into|open)', 'smash(?:es|ed|ing)? (?:through|into)', 'crumbl(?:es?|ing)', 'explod(?:es?|ed|ing)'],
    not: ['news', 'commercial break', 'slow[- ]mo(?:tion)?'],
    effects: [{ term: 'speedramp', with: 'a speed ramp into slow motion' }, { term: 'debris', with: 'debris flying past the camera' }] },

  // --- fast moves
  { id: 'smear-and-whoosh', name: 'Smear and whoosh', why: 'The fastest frame stretches and you hear it pass.',
    cues: ['fl(?:y|ies|ying) (?:in|out|past|by|across|through|up|off|away|over)', 'zoom(?:s|ing)? (?:past|by|across|off)', 'shoots? (?:up|across|past|out|off|through)', 'dash(?:es|ed|ing)?', 'rush(?:es|ing) (?:in|past|by|across|toward|towards)', 'races? (?:past|by|across|toward|towards)', 'swoop(?:s|ing)?', 'throws?', 'swings?', 'zip(?:s|ping)? (?:past|by|across|in|off)'],
    not: ['mood swings?', 'dashboard'],
    effects: [{ term: 'smear', with: 'a smear frame at top speed' }, { term: 'whoosh', with: 'a sharp whoosh' }] },
  { id: 'lines-and-ramp', name: 'Speed lines and ramp', why: 'It lunges, hangs, then lunges again.', mood: 'loud',
    cues: ['runs? (?:in|past|by|across|toward|towards|through|away|up|down)', 'running', 'sprint(?:s|ing)?', 'dash(?:es|ed|ing)?', 'speed(?:s|ing) (?:past|by|across|off|up|through|away)', 'races? (?:past|by|across|toward|towards|through)', 'driv(?:es|ing) (?:past|by|through|across|fast)', 'chas(?:es|ing)'],
    not: ['running (?:late|out|shoes?|total|gag|costs?)'],
    effects: [{ term: 'speedlines', with: 'speed lines around it' }, { term: 'speedramp', with: 'a speed ramp on the fastest beat' }] },
  { id: 'chase-the-turn', name: 'Orbit and trails', why: 'The camera spins one way while light streaks the other.',
    cues: ['spin(?:s|ning)?(?: around)?', 'twirl(?:s|ing)?', 'whirl(?:s|ing)?', 'rotat(?:es|ing)'],
    not: ['spinners?', 'spin class', 'camera'],
    effects: [{ term: 'orbit', with: 'an orbit shot around it' }, { term: 'trailsfx', with: 'light trails tracing the spin' }] },

  // --- things arriving on screen
  { id: 'blur-and-settle', name: 'Blur in and settle', why: 'It arrives fast and soft, then clicks into place.',
    cues: ['slid(?:es?|ing) (?:in|up|down|on|across|over|into|from|out)', 'swip(?:es|ing) (?:in|up|down|across)', 'glid(?:es|ing) (?:in|up|down|across|into)', 'com(?:es|ing) in from', 'enters?(?: the (?:frame|screen|shot))'],
    not: ['camera', 'slideshow', 'house'],
    effects: [{ term: 'motionblur', with: 'motion blur on the move' }, { term: 'overshoot', with: 'a small overshoot and settle' }] },
  { id: 'pop-and-burst', name: 'Pop and burst', why: 'It springs up and throws off a little celebration.',
    cues: ['pop(?:s|ping)? (?:up|in|out|on)', 'collects?', 'unlocks?', 'wins?', 'levels? up', 'celebrat(?:es?|ing)', 'gets? (?:a|the|an) (?:coin|star|point|reward|badge|trophy|prize)'],
    not: ['pop-?up window', 'windows', 'win rate', 'data', 'phone'],
    effects: [{ term: 'spring', with: 'a quick spring in size' }, { term: 'confetti', with: 'a small confetti burst' }] },
  { id: 'letters-with-attitude', name: 'Letters with attitude', why: 'Each letter lands on its own beat with a little weight.', medium: ['video', 'illustration'],
    cues: ['(?:letters?|words?|text|title|lyrics) (?:\\w+ )?(?:show|come|pop|appear|drop|fly|land|animate|fall)(?:s|ing)?(?: (?:up|in|on|down|out))?(?: (?:one by one|letter by letter|word by word|one at a time))?', 'kinetic (?:type|typography|text)'],
    not: ['text messages?', 'in other words'],
    effects: [{ term: 'typebounce', with: 'a little bounce on every letter' }, { term: 'popsfx', with: 'a soft pop sound on each' }] },
  { id: 'title-slam', name: 'Title slam', why: 'The words hit the frame and the room feels it.', medium: ['video', 'game'],
    cues: ['(?:title|logo|name|wordmark|headline)(?: \\w+)? (?:shows? up|appears?|comes? (?:in|up|on)|drops?(?: in)?|lands?|reveals?|pops? (?:up|in|on)|flies in|hits)', 'reveals? (?:the |our |my )?(?:title|logo|name)', 'logo (?:intro|reveal|animation|sting)', 'title card'],
    not: ['job title', 'page title'],
    effects: [{ term: 'textslam', with: 'a text slam into frame' }, { term: 'subdrop', with: 'a sub drop underneath' }], mood: 'loud' },
  { id: 'glint-and-sting', name: 'Glint and sting', why: 'Light runs across the mark while the sound signs it off.', medium: ['video'],
    cues: ['(?:logo|title|wordmark|name)(?: \\w+)? (?:shows? up|appears?|comes? (?:in|up|on)|slides? (?:in|up|down)|fades? in|forms?|draws?)', 'reveals? (?:the |our |my )?(?:title|logo|name)', 'logo (?:intro|reveal|animation|sting)', 'end ?card', 'end ?screen'],
    not: ['job title', 'page title'],
    effects: [{ term: 'shimmer', with: 'a shimmer sweep across it' }, { term: 'logosting', with: 'a short logo sting' }] },

  // --- cuts and transitions
  { id: 'whip-the-cut', name: 'Whip the cut', why: 'The camera flings itself from one shot to the next.',
    cues: ['(?:cuts?|cutting|goes|moves|switch(?:es)?|jumps?|transitions?) (?:to|into|between) (?:the |a |an |another |each )?(?:next |new |other |different )?(?:shots?|scenes?|clips?|locations?|places?)', 'next (?:shot|scene|clip)', 'between (?:the )?(?:shots|scenes|clips)'],
    effects: [{ term: 'jumptowhip', with: 'a whip pan transition' }, { term: 'transitionsfx', with: 'a transition sound on the cut' }], mood: 'loud' },
  { id: 'melt-between', name: 'Light and air', why: 'Warm light washes over the change never feels like a cut.', mood: 'soft', medium: ['video', 'game'],
    cues: ['fad(?:es?|ing) (?:in|out|into|to|away)', 'dissolv(?:es?|ing)', 'melts? into', 'blends? into', 'drifts? into'],
    not: ['audio', 'music', 'sound', 'to silence'],
    effects: [{ term: 'lightleak', with: 'a warm light leak' }, { term: 'reverbtail', with: 'a long reverb tail' }] },
  { id: 'montage-pulse', name: 'Cut on the pulse', why: 'Pictures and music land together, quicker and quicker.', medium: ['video'],
    cues: ['montage', 'series of (?:shots|clips|photos)', 'quick (?:cuts|shots|clips)', 'shots? of (?:\\w+ ){0,3}(?:people|products?|food|places)', 'to the (?:beat|music)', 'highlights?'],
    not: ['highlight(?:s|ed)? (?:the )?(?:text|word|colou?r)'],
    effects: [{ term: 'beatsync', with: 'cuts on every beat' }, { term: 'acceleratedmontage', with: 'shots that get shorter as it builds' }] },

  // --- camera and scale
  { id: 'low-and-loud', name: 'Hero treatment', why: 'You look up at them while the music swells.', medium: ['video', 'game'],
    cues: ['(?:hero|villain|boss|character|king|warrior|athlete|team|monster|robot)s?(?: \\w+)? (?:stands?|walks? (?:in|out|up|forward|toward|towards)|arrives?|appears?|enters?|steps? (?:in|out|forward|up)|rises?|poses?)', 'we (?:first )?see the (?:hero|villain|boss|monster|robot|king)', 'look(?:s|ing)? (?:powerful|strong|heroic|tough|badass)', 'introduc(?:e|es|ing) the (?:hero|villain|boss|team)'],
    not: ['hero (?:section|image|banner)', 'project team'],
    effects: [{ term: 'hero', with: 'a low-angle hero shot' }, { term: 'swell', with: 'a rising music swell' }] },
  { id: 'size-it-up', name: 'Size it up', why: 'A tiny start and a huge finish make the scale land.', medium: ['video', 'game', 'illustration'],
    cues: ['(?:how |so |really )?(?:huge|massive|enormous|gigantic|giant|vast)', 'how big'],
    not: ['huge (?:fan|deal|sale|discount|thanks|button|text|font)', 'tech giants?'],
    effects: [{ term: 'pullout', with: 'a slow pull out' }, { term: 'braam', with: 'a single braam' }] },
  { id: 'punch-the-look', name: 'Punch the look', why: 'The camera notices it at the same moment they do.', medium: ['video', 'game'],
    cues: ['(?:realiz|realis)(?:es?|ing)', 'notic(?:es|ing)', 'sees? (?:the|a|an|it|him|her|them|something)', 'looks? (?:up|over|back|shocked|surprised|scared)', 'turns? around', 'reacts?', 'gasps?', 'stares?'],
    not: ['we (?:first |then )?see', 'you see', 'feedback', 'camera', 'users?'],
    effects: [{ term: 'crashzoom', with: 'a crash zoom on the face' }, { term: 'silencebeat', with: 'a beat of dead silence' }], mood: 'loud' },
  { id: 'dread', name: 'Creeping dread', why: 'Something is off, and you feel it before you see it.', medium: ['video', 'game'],
    cues: ['(?:feels?|be|looks?|gets?|is|are) (?:\\w+ )?(?:scary|creepy|tense|eerie|uneasy|spooky|terrifying)', 'horror', 'suspense(?:ful)?', 'lurk(?:s|ing)?', 'creep(?:s|ing) (?:up|in|toward|towards|closer)', 'dark (?:hallway|corridor|alley|forest|room)'],
    effects: [{ term: 'dutch', with: 'a slight dutch angle' }, { term: 'dronetone', with: 'a deep drone tone' }] },

  // --- quiet scenes
  { id: 'air-and-light', name: 'Air and light', why: 'Drifting specks and soft beams give a still moment some life.', mood: 'soft', medium: ['video', 'game', 'illustration'],
    cues: ['(?:feels?|be|looks?|is|are) (?:\\w+ )?(?:lonely|dreamy|peaceful|calm|sad|nostalgic|magical|cozy|cosy|serene|melancholic|quiet|romantic|intimate)(?: and (?:a little |a bit |kind of |very |so )?(?:lonely|dreamy|peaceful|calm|sad|nostalgic|magical|cozy|cosy|serene|melancholic|quiet|romantic|intimate))?', '(?:sits?|stands?|walks?) alone', 'sunset', 'sunrise', 'gaz(?:es|ing)'],
    not: ['sunset (?:clause|date)', 'alone together'],
    effects: [{ term: 'godrays', with: 'soft god rays' }, { term: 'atmosfx', with: 'dust drifting in the air' }] },
  { id: 'slow-breath', name: 'One slow breath', why: 'The camera barely moves in, and the sound thins out around it.', mood: 'soft', medium: ['video', 'game'],
    cues: ['(?:feels?|be|looks?|is|are) (?:\\w+ )?(?:lonely|sad|intimate|quiet|melancholic|tender|emotional|heartbreaking)(?: and (?:a little |a bit |kind of |very |so )?(?:lonely|dreamy|peaceful|calm|sad|nostalgic|magical|cozy|cosy|serene|melancholic|quiet|romantic|intimate))?', '(?:sits?|stands?|walks?) alone', 'cr(?:y|ies|ying)', 'hugs?', 'says goodbye', 'whispers?'],
    not: ['hug (?:the )?(?:edge|corner)'],
    effects: [{ term: 'pushin', with: 'a very slow push in' }, { term: 'roomtone', with: 'only room tone underneath' }] },

  // --- interfaces
  { id: 'press-and-ripple', name: 'Press and ripple', why: 'The button gives way and the touch spreads out from the finger.', medium: ['ui'],
    cues: ['(?:click|tap|press|push|hover)(?:s|ed|es|ing)?(?: (?:on|over))?(?: (?:it|the (?:\\w+ )?(?:button|card|icon)|a (?:button|card|icon)))?', 'buttons? (?:bounces?|grows?|lights? up|changes?|glows?)'],
    not: ['press release', 'push notifications?', 'keyboard', 'punch', 'camera'],
    effects: [{ term: 'presstate', with: 'a squashy press state' }, { term: 'ripple', with: 'a ripple from the touch point' }] },
  { id: 'cards-in-step', name: 'Cards in step', why: 'They arrive in a wave and lean toward the pointer.', medium: ['ui'],
    cues: ['(?:cards?|tiles?|items?|images?|sections?|photos?|products?) (?:\\w+ )?(?:appear|show up|come in|slide in|slide up|fade in|load|pop up|pop in|animate)s?(?: (?:one by one|one at a time|in))?', 'page loads?'],
    not: ['credit cards?', 'load (?:time|speed)'],
    effects: [{ term: 'stagger', with: 'a staggered reveal' }, { term: 'tilthover', with: 'a gentle tilt on hover' }] },
  { id: 'open-and-dim', name: 'Open from the source', why: 'It grows out of what was tapped, so nobody gets lost.', medium: ['ui'],
    cues: ['(?:menu|modal|panel|drawer|dialog|sidebar|card|details?|popup|pop-up) (?:\\w+ )?(?:opens?|expands?|slides? (?:in|out|up|over)|appears?|pops? up|comes? (?:in|up))(?: up| out)?', 'opens? (?:the|a) (?:menu|modal|panel|drawer|dialog|card)'],
    effects: [{ term: 'containertransform', with: 'a container transform from the tapped element' }, { term: 'spring', with: 'a soft spring at the end' }] },
  { id: 'scroll-depth', name: 'Depth on scroll', why: 'Layers slide at different speeds, so the page feels deep.', medium: ['ui'],
    cues: ['scroll(?:s|ed|ing)?(?: (?:down|up|through|past))?(?: the page)?'],
    not: ['doom', 'scroll(?:s|ing)? (?:tiktok|instagram)', 'medieval', 'camera'],
    effects: [{ term: 'parallax', with: 'parallax between the layers' }, { term: 'maskreveal', with: 'mask reveals on the headlines' }] },
  { id: 'bend-between', name: 'Bend between', why: 'It stretches like jelly on the way and glows when it arrives.',
    cues: ['(?:turns?|morphs?|transforms?|chang(?:es?|ing)|becomes?) into', 'morph(?:s|ing)?', 'transform(?:s|ing)'],
    not: ['turns? into (?:a )?(?:sale|lead|customer)', 'digital transform'],
    effects: [{ term: 'gooey', with: 'a gooey stretch in between' }, { term: 'glowfx', with: 'a glow as the new shape locks in' }] }
];
