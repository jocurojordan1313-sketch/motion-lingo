// Follow-up questions: the details a term needs before a prompt is precise ("What shape to what shape?").
// Plain data, read by the coach, the Claude connector and the native export. Answering is always optional.
//
// `say` is the wording an answer adds straight after the term, so it has to read well there:
//   "shape morph" + "from {a} to {b}" -> "shape morph from a circle to a star"
// {x} is the one answer; {a} and {b} are the two halves of a from/to question.
// `have` lists patterns that mean the writer already said it in that sentence, so the question is not asked.
// In the exported data each is a complete pattern (word boundaries included), matched case-insensitively.
// Like every pattern in the catalog they must run in Rust's regex crate too: no lookaround, no backreferences.
import type { FollowUp } from './types.ts';

const COLOR = 'red|orange|yellow|green|teal|cyan|blue|navy|purple|violet|pink|magenta|gold(?:en)?|silver|black|white|gr[ae]y|brown|beige|cream|turquoise|crimson|amber';
const HEX = '#[0-9a-f]{3,8}';
const FAST = 'fast|quick(?:ly)?|slow(?:ly)?|gradual(?:ly)?|sudden(?:ly)?|snappy|rapid(?:ly)?|instant(?:ly)?|gently';
const SECS = '[0-9.]+ ?(?:s|secs?|seconds?|ms|frames?)|(?:half|one|two|three|four|five|ten) (?:a )?seconds?|for a second';
const SIDE = 'left|right|up(?:wards?)?|down(?:wards?)?|from (?:the )?(?:top|bottom|above|below|side)';

type Opt = string | [label: string, value: string];
/** Whole words only, except where a pattern starts or ends with a quote mark, a space or a #. */
const whole = (p: string) => (/^[["#]/.test(p) ? '' : '\\b') + '(?:' + p + ')' + (/[\]\s]$/.test(p) ? '' : '\\b');
const q = (id: string, ask: string, say: string, options: Opt[], more: { type?: string; type2?: string; have?: string[]; project?: FollowUp['project'] } = {}): FollowUp => ({
  id, ask, say,
  options: options.map(o => (typeof o === 'string' ? { label: o[0]!.toUpperCase() + o.slice(1), value: o } : { label: o[0], value: o[1] })),
  placeholder: more.type, placeholder2: more.type2, have: more.have?.map(whole), project: more.project
});

const list: FollowUp[] = [
  // from one thing to another
  q('shapes', 'What shape to what shape?', 'from {a} to {b}', [], { type: 'a circle', type2: 'a star', have: ['(?:circle|square|triangle|star|heart|blob|logo|ball|dot|cube|sphere|line|rectangle|hexagon|drop|arrow|letter)s?\\b[^.!?]{0,40}\\b(?:into|to|becom(?:es?|ing))\\b'] }),
  q('icons', 'Which icon to which icon?', 'from {a} to {b}', [], { type: 'play', type2: 'pause', have: ['(?:play|menu|hamburger|plus|heart|arrow|lock)\\b[^.!?]{0,30}\\b(?:into|to)\\b'] }),
  q('words', 'Which words change into which?', 'from “{a}” to “{b}”', [], { type: 'BEFORE', type2: 'AFTER', have: ['["“][^"”]+["”][^.!?]{0,30}(?:into|to)\\b'] }),
  q('things', 'What turns into what?', 'from {a} to {b}', [], { type: 'a seed', type2: 'a tree' }),
  q('outfits', 'From which outfit to which?', 'from {a} to {b}', [], { type: 'pyjamas', type2: 'a suit' }),
  q('faces', 'Whose face to whose face?', 'from {a} to {b}', [], { type: 'the boy', type2: 'the old man' }),
  q('colorsft', 'Which colour to which colour?', 'from {a} to {b}', [], { type: 'cool blue', type2: 'warm orange', have: [`from (?:${COLOR}) to`, `(?:${COLOR})\\b[^.!?]{0,20}\\b(?:into|to)\\b[^.!?]{0,12}\\b(?:${COLOR})`] }),
  q('matching', 'What lines up with what?', 'from {a} to {b}', [], { type: 'a spinning wheel', type2: 'a spinning record' }),
  q('scenes', 'Between which two scenes?', 'between {a} and {b}', [], { type: 'the bank robbery', type2: 'the birthday party', have: ['between [^.!?]+ and'] }),
  q('focus', 'Focus moves from what to what?', 'from {a} to {b}', [], { type: 'the glass in front', type2: 'her face', have: ['from [^.!?]+ to'] }),
  q('numbers', 'From what number to what number?', 'from {a} to {b}', [], { type: '0', type2: '10,000', have: ['[0-9][0-9,.]*[^.!?]{0,20}\\bto\\b[^.!?]{0,8}[0-9]', '(?:to|reach(?:es)?|hits?) [$€£]?[0-9]'] }),

  // colour
  q('colors', 'Which colours?', 'in {x}', [], { type: 'teal and pink', project: 'colors', have: [COLOR, HEX] }),
  q('lightcolor', 'What colour is the light?', 'in {x}', ['warm amber', 'cool blue', 'pink and teal', 'clean white'], { type: 'your own', have: [COLOR, HEX, 'warm|cool'] }),
  q('glowcolor', 'What colour is the glow?', 'in {x}', ['electric blue', 'hot orange', 'toxic green'], { type: 'your own', project: 'color', have: [COLOR, HEX] }),
  q('keepcolor', 'Which colour stays?', 'keeping only {x} in colour', ['red', 'yellow', 'blue'], { type: 'the red coat', project: 'color', have: [COLOR, HEX] }),
  q('basecolor', 'Built around which colour?', 'built around {x}', ['blue', 'orange', 'green', 'pink'], { type: 'your own', project: 'color', have: [COLOR, HEX] }),

  // pace, length and strength
  q('speed', 'How fast?', '{x}', [['Slow and smooth', 'at a slow, smooth pace'], ['Steady', 'at a steady pace'], ['Fast and snappy', 'at a fast, snappy pace']], { have: [FAST, SECS] }),
  q('length', 'How long does it take?', 'over {x}', [['Quick', 'about 0.3 seconds'], ['One second', 'about 1 second'], ['Long', 'about 3 seconds']], { type: '2 seconds', have: [FAST, SECS] }),
  q('holdfor', 'How long does it hold?', 'held for {x}', [['A blink', 'about 0.2 seconds'], ['Half a second', 'half a second'], ['Two seconds', '2 seconds']], { type: '1 second', have: [SECS] }),
  q('freeze', 'How long is the freeze?', 'for {x}', [['Light, 3 frames', '3 frames'], ['Heavy, 6 frames', '6 frames'], ['Huge, 12 frames', '12 frames']], { have: [SECS] }),
  q('strength', 'How strong?', '{x}', [['Subtle', 'kept subtle'], ['Noticeable', 'at medium strength'], ['Extreme', 'pushed to the extreme']], { have: ['subtl[ey]|slight(?:ly)?|a (?:little|bit)|gentl[ey]|extreme(?:ly)?|intense(?:ly)?|violent(?:ly)?|really|very|super|strong(?:ly)?|heav(?:y|ily)'] }),
  q('gap', 'How far apart?', 'with {x} between each', [['Tight', '0.05 seconds'], ['Relaxed', '0.15 seconds'], ['Slow', '0.4 seconds']], { have: [SECS, FAST] }),
  q('ramp', 'Where does the speed change?', '{x}', [['Slow at the hit', 'from fast to slow right on the impact'], ['Fast after a pause', 'from slow to fast as the action starts'], ['Slow in the middle', 'fast at both ends and slow in the middle']], { type: 'as she jumps', have: ['slow[^.!?]{0,40}fast|fast[^.!?]{0,40}slow|speeds? up|slows? down'] }),
  q('slowness', 'How slow?', 'at {x}', [['Half speed', '50% speed'], ['Very slow', '25% speed'], ['Almost frozen', '10% speed']], { have: ['[0-9]+ ?(?:%|percent|fps)', 'super slow'] }),
  q('span', 'How much time passes?', 'covering {x}', ['one hour', 'a whole day', 'a full year'], { type: 'your own', have: ['hours?|days?|nights?|weeks?|months?|years?|seasons?|sunrise|sunset'] }),
  q('bounces', 'How much bounce?', 'with {x}', [['One small bounce', 'one small bounce'], ['Two or three', 'two or three shrinking bounces'], ['Rubbery', 'a long, rubbery wobble']], { have: ['once|twice|(?:one|two|three|a few) times'] }),
  q('looplen', 'How long is the loop?', 'lasting {x}', ['2 seconds', '4 seconds', '8 seconds'], { type: 'your own', have: [SECS] }),

  // direction and order
  q('direction', 'Which way does it move?', 'moving {x}', ['left', 'right', 'up', 'down'], { have: [SIDE, 'across|sideways|forwards?|backwards?|toward'] }),
  q('panway', 'Which way?', 'to the {x}', ['left', 'right'], { have: ['left|right'] }),
  q('tiltway', 'Up or down?', '{x}', [['Up', 'from bottom to top'], ['Down', 'from top to bottom']], { have: ['up(?:wards?)?|down(?:wards?)?'] }),
  q('wipeway', 'From which side?', 'from {x}', [['Left', 'left to right'], ['Right', 'right to left'], ['Top', 'top to bottom'], ['Bottom', 'bottom to top']], { have: [SIDE] }),
  q('orbitway', 'How far around?', '{x}', [['Quarter turn', 'through a quarter turn'], ['Half circle', 'through a half circle'], ['Full circle', 'through a full circle']], { have: ['full circle|360|180|all the way|half'] }),
  q('zoomway', 'In or out?', '{x}', [['In', 'zooming in'], ['Out', 'zooming out']], { have: ['zoom(?:s|ing)? (?:in|out)|closer|away|into'] }),
  q('unit', 'What comes in at a time?', '{x}', [['Letters', 'letter by letter'], ['Words', 'word by word'], ['Lines', 'line by line']], { have: ['letters?|words?|lines?|characters?'] }),
  q('items', 'What appears one after another?', 'on {x}', ['the letters', 'the cards', 'the menu items'], { type: 'your own', have: ['letters?|words?|cards?|items?|icons?|buttons?|images?|photos?|tiles?|logos?|lines?|boxes'] }),
  q('order', 'In what order?', '{x}', [['Left to right', 'from left to right'], ['Centre out', 'from the centre out'], ['Random', 'in random order']], { have: ['left|right|cent(?:re|er)|middle|random|top|bottom'] }),

  // what it is about
  q('ending', 'Where does it end up?', 'ending on {x}', ['their eyes', 'the whole room', 'the logo'], { type: 'your own', have: ['(?:in)?to (?:the|his|her|their|a|an|my|our)|(?:end|land)(?:s|ing)? on|on (?:the|his|her|their|a|my) |reveal'] }),
  q('subject', 'What should fill the shot?', 'on {x}', ['their face', 'their eyes', 'their hands'], { type: 'the ring on the table', have: ['faces?|eyes?|hands?|mouth|lips|of (?:the|a|an|his|her|their|my)|on (?:the|a|an|his|her|their|my)'] }),
  q('follow', 'Who or what does it follow?', 'following {x}', ['the main character', 'the car'], { type: 'the dog', have: ['follow(?:s|ing)?|chas(?:es|ing)|alongside|behind|with (?:the|him|her|them)|(?:runs?|walks?|drives?)(?:ing)?'] }),
  q('whoseeyes', 'Through whose eyes?', 'seen through the eyes of {x}', ['the hero', 'the villain', 'an animal'], { type: 'your own', have: ['eyes of'] }),
  q('around', 'Around what?', 'around {x}', ['the hero', 'the product', 'the couple'], { type: 'your own', have: ['around'] }),
  q('place', 'What place do we see?', 'of {x}', ['a city skyline', 'a small town', 'a wide desert'], { type: 'your own', have: ['city|town|street|desert|forest|ocean|sea|mountains?|house|building|room|school|castle|village|island|space|planet|beach|cliff|valley'] }),
  q('object', 'What is it on?', 'on {x}', ['the title', 'the logo', 'the main object'], { type: 'your own', have: ['titles?|logos?|text|ball|box|letters?|words?|character|cards?|icons?|buttons?|product'] }),
  q('drawing', 'What gets drawn?', 'of {x}', ['the logo', 'a signature', 'a route on a map'], { type: 'your own', have: ['logo|signature|map|route|icon|title|text|line|outline|arrow|name'] }),
  q('footage', 'What plays inside it?', 'showing {x}', ['city footage', 'moving clouds', 'clips of the product'], { type: 'your own' }),
  q('screens', 'What is in each part?', 'with {x}', [['Two people talking', 'one person on each side'], ['Before and after', 'before on the left and after on the right'], ['Four views', 'four angles of the same action']], { type: 'your own', have: ['before[^.!?]+after|left[^.!?]+right|(?:two|three|four) '] }),
  q('foreground', 'What is close to the camera?', 'with {x} in the foreground', ['leaves', 'a door frame', 'a shoulder'], { type: 'your own', have: ['foreground|through|behind|leaves|door|window|branches|fence'] }),
  q('frame', 'What makes the frame?', 'made by {x}', ['a doorway', 'a window', 'a mirror'], { type: 'your own', have: ['door(?:way)?|window|mirror|arch|tunnel|hole|fence'] }),
  q('surface', 'Reflected in what?', 'in {x}', ['a mirror', 'a puddle', 'a shop window'], { type: 'your own', have: ['mirror|puddle|water|window|glass|glasses|eyes?'] }),
  q('layers', 'What is in each layer?', 'with {x}', [['City', 'street lights in front, buildings in the middle and sky behind'], ['Nature', 'grass in front, trees in the middle and mountains behind'], ['Interface', 'text in front, cards in the middle and shapes behind']], { type: 'your own', have: ['foreground|background[^.!?]+(?:foreground|front)|in front'] }),
  q('logo', 'How does it arrive?', '{x}', [['Draws itself', 'drawing itself on line by line'], ['Pieces join', 'with its pieces flying together'], ['Particles', 'forming out of particles'], ['Pops in', 'popping in with a small bounce']], { type: 'your own', have: ['draws?|drawn|pieces|particles|pops?|drops?|slides?|fades?|spins?'] }),
  q('clips', 'What are the clips of?', 'of {x}', ['training sessions', 'behind-the-scenes moments', 'travel highlights'], { type: 'your own' }),
  q('product', 'What is the object?', 'of {x}', ['a bottle', 'a phone', 'a pair of shoes'], { type: 'your own', have: ['bottles?|phones?|shoes?|watch(?:es)?|box|cups?|products?|food|bags?|cans?|cars?'] }),
  q('background', 'What is behind it?', 'over {x}', [['Plain colour', 'a plain coloured background'], ['Blurred scene', 'a blurred scene'], ['Dark', 'a dark background']], { type: 'your own', have: ['background|behind|over (?:a|the)|on (?:a|black|white)'] }),

  // words on screen
  q('text', 'What does it say?', 'reading “{x}”', [], { type: 'your words', have: ['["“][^"”]+["”]', '(?:says?|saying|reads?|reading) '] }),
  q('names', 'What name and role?', 'reading “{x}”', [], { type: 'Ana Ruiz, Head Chef', have: ['["“][^"”]+["”]'] }),
  q('font', 'What kind of lettering?', 'set in {x}', ['a bold sans-serif', 'an elegant serif', 'a handwritten script'], { type: 'your own', project: 'fonts', have: ['font|typeface|serif|sans|script|handwrit(?:ten|ing)|bold|italic|mono(?:space)?'] }),
  q('emphasis', 'Which words stand out?', 'on {x}', [['Key words only', 'the key words only'], ['Every word', 'every word as it is spoken'], ['Numbers', 'the numbers and prices']], { type: 'your own' }),
  q('textpos', 'Where on screen?', '{x}', [['Centre', 'in the centre of the frame'], ['Lower third', 'in the lower third'], ['Top', 'at the top of the frame']], { have: ['cent(?:re|er)|middle|bottom|top|corner|lower|upper|left|right'] }),

  // interface
  q('trigger', 'What sets it off?', '{x}', [['On scroll', 'as you scroll'], ['On hover', 'on hover'], ['On click', 'on click'], ['On load', 'when the page loads']], { have: ['scroll(?:s|ing)?|hover(?:s|ing)?|click(?:s|ed|ing)?|tap(?:s|ped|ping)?|loads?|press(?:es|ed)?|opens?'] }),
  q('element', 'On which part of the page?', 'on {x}', ['the main button', 'the cards', 'the images', 'the whole section'], { type: 'your own', have: ['buttons?|cards?|images?|photos?|links?|menus?|sections?|headers?|hero|icons?|tiles?|panels?|forms?'] }),
  q('rowof', 'What is in the row?', 'of {x}', ['client logos', 'photos', 'big words', 'reviews'], { type: 'your own', have: ['logos?|photos?|images?|words?|text|reviews?|cards?|products?|quotes?'] }),
  q('screen', 'From where to where?', 'from {a} to {b}', [], { type: 'the product card', type2: 'the full product page', have: ['from [^.!?]+ to', 'into (?:a|the)'] }),
  q('placeholder', 'What is loading?', 'shaped like {x}', ['cards in a grid', 'a list of rows', 'a profile page'], { type: 'your own', have: ['cards?|list|rows?|profile|feed|images?|table'] }),
  q('message', 'What does the message say?', 'reading “{x}”', ['Saved', 'Link copied', 'Something went wrong'], { type: 'your own', have: ['["“][^"”]+["”]', '(?:says?|saying) '] }),
  q('spinstyle', 'What does the loader look like?', 'as {x}', ['a thin ring', 'three pulsing dots', 'the logo drawing itself'], { type: 'your own', have: ['dots?|ring|circle|logo|bar'] }),

  // feel and material
  q('feel', 'What should it feel like?', 'like {x}', ['a rubber ball', 'soft jelly', 'a heavy water balloon'], { type: 'your own', have: ['like (?:a|an) |rubber|jelly|heavy|water balloon|slime'] }),
  q('walk', 'What is their mood?', 'with a {x} attitude', ['confident', 'tired', 'sneaky', 'joyful'], { type: 'your own', have: ['happy|happily|sad(?:ly)?|tired|angry|angrily|proud(?:ly)?|confident(?:ly)?|sneak(?:y|ily|s)|scared|drunk|cheerful|nervous(?:ly)?'] }),
  q('emotion', 'Which emotion?', 'showing {x}', ['shock', 'joy', 'fear', 'sadness'], { type: 'your own', have: ['happy|sad|angry|shocked|surprised|scared|afraid|fear|joy|shock|crying|smil(?:es?|ing)|laugh(?:s|ing)?|cry'] }),
  q('creature', 'What does the character do in it?', 'with {x}', ['slow breathing and a small sway', 'a look around', 'a restless fidget'], { type: 'your own', have: ['breath(?:es?|ing)?|sway(?:s|ing)?|looks? around|fidgets?'] }),
  q('bits', 'What are the bits made of?', 'made of {x}', ['glowing dots', 'dust', 'petals', 'sparks'], { type: 'your own', have: ['dots?|dust|petals?|sparks?|snow|leaves|ash|glitter|stars?|sand|paper|bubbles?|feathers?'] }),
  q('debris', 'What flies off?', 'made of {x}', ['rock and dust', 'sparks', 'splinters of wood', 'broken glass'], { type: 'your own', have: ['rocks?|dust|sparks?|wood|glass|metal|concrete|dirt|stone|ice|splinters?'] }),
  q('breaks', 'What breaks?', 'of {x}', ['glass', 'stone', 'ice', 'the logo'], { type: 'your own', have: ['glass|stone|ice|wall|logo|window|mirror|building|rock|title|text|screen'] }),
  q('amount', 'How much?', '{x}', [['A few', 'scattered lightly'], ['Plenty', 'in a steady stream'], ['Everywhere', 'filling the whole frame']], { have: ['a few|lots|tons|hundreds|thousands|everywhere|many|some|full of|light(?:ly)?|heavy'] }),
  q('rainkind', 'How heavy?', '{x}', [['Light', 'falling lightly'], ['Steady', 'falling steadily'], ['Storm', 'driving sideways in a storm']], { have: ['light(?:ly)?|heav(?:y|ily)|storm(?:y)?|gentl[ey]|pouring|blizzard|drizzle'] }),
  q('trail', 'What is the trail like?', 'as {x}', ['thin light streaks', 'fading copies', 'a smoky ribbon'], { type: 'your own', have: ['streaks?|copies|ghost(?:s|ly)?|ribbon|smoke|glow(?:s|ing)?'] }),
  q('spell', 'What kind of magic?', 'made of {x}', ['fire', 'ice', 'lightning', 'light'], { type: 'your own', have: ['fire|flames?|ice|frost|lightning|electric(?:ity)?|water|dark|shadow|nature|holy|light'] }),
  q('status', 'Which effect?', 'for {x}', ['poison', 'burning', 'frozen', 'stunned'], { type: 'your own', have: ['poison(?:ed)?|burn(?:s|ing)?|frozen|freez(?:e|es|ing)|stun(?:s|ned)?|bleed(?:s|ing)?|heal(?:s|ing)?|shield'] }),
  q('weapon', 'Which weapon or move?', 'from {x}', ['a sword', 'a hammer', 'a kick', 'a pistol'], { type: 'your own', have: ['swords?|hammer|axe|kick(?:s|ed)?|punch(?:es|ed)?|pistol|rifle|gun|bow|staff|blade|katana|knife'] }),
  q('look', 'What should the lines be like?', 'with {x}', ['thin, clean lines', 'thick, bold outlines', 'rough, sketchy lines'], { type: 'your own', have: ['thin|thick|rough|sketchy|bold|clean'] }),
  q('pixels', 'How chunky?', 'at {x}', [['Very chunky', '16-bit sprite size with big pixels'], ['Classic', '32-pixel sprites'], ['Fine', '64-pixel sprites with more detail']], { have: ['[0-9]+ ?(?:-| )?(?:bit|pixels?|px)|x ?[0-9]+'] }),
  q('screenlook', 'How worn is it?', '{x}', [['Clean', 'with light wear'], ['Worn', 'with tracking lines and noise'], ['Wrecked', 'with heavy dropouts and warped colour']], { have: ['noise|noisy|worn|damaged|clean|heavy|light(?:ly)?|lines'] }),
  q('glitchlook', 'What kind of glitch?', 'with {x}', ['RGB colour splits', 'sliced, shifting blocks', 'digital noise and dropouts'], { type: 'your own', have: ['rgb|split|slices?|blocks?|noise|static|pixels?|scan ?lines?'] }),
  q('substance', 'What does it look like?', 'like {x}', ['thick paint', 'melting wax', 'liquid metal', 'water'], { type: 'your own', have: ['paint|wax|metal|water|oil|honey|lava|ink|slime|mercury|blood'] }),
  q('smoke', 'What kind of smoke?', 'as {x}', ['thin wisps', 'a thick, dark cloud', 'coloured smoke'], { type: 'your own', have: ['thin|thick|dark|colou?red|wisps?|cloud|black|white'] }),
  q('portal', 'What do we see through it?', 'opening onto {x}', ['another world', 'deep space', 'the next scene'], { type: 'your own', have: ['into|onto|world|space|dimension'] }),
  q('holo', 'What does it show?', 'showing {x}', ['a rotating planet', 'a person speaking', 'floating data'], { type: 'your own', have: ['of (?:a|an|the|his|her)|showing|planet|person|map|data|face'] }),

  // light
  q('lightside', 'Where does the light come from?', 'coming from {x}', [['Left', 'the left'], ['Right', 'the right'], ['Behind', 'behind them'], ['Above', 'above']], { have: ['left|right|behind|above|below|side|under(?:neath)?|top|window|front'] }),
  q('source', 'What is the light source?', 'from {x}', ['a desk lamp', 'candles', 'a neon sign', 'a phone screen'], { type: 'your own', have: ['lamps?|candles?|neon|signs?|phone|screen|tv|fire|bulbs?|lanterns?|torch(?:es)?'] }),
  q('gobo', 'What pattern does it throw?', 'shaped like {x}', ['window panes', 'leaves', 'venetian blinds'], { type: 'your own', have: ['window|leaves|leaf|blinds?|trees?|bars?|branches'] }),
  q('rays', 'Where do the rays come through?', 'coming through {x}', ['trees', 'a high window', 'clouds', 'dust in the air'], { type: 'your own', have: ['trees?|windows?|clouds?|dust|smoke|leaves|forest|church'] }),
  q('rhythm', 'What is the rhythm?', '{x}', [['On the beat', 'in time with the music'], ['Random', 'at random moments'], ['Constant', 'in a constant fast pulse']], { have: ['beat|music|random(?:ly)?|constant(?:ly)?|once|every'] }),
  q('when', 'When does it happen?', '{x}', [['At the start', 'at the start'], ['On the impact', 'right on the impact'], ['At the end', 'at the very end']], { type: 'when she looks up', have: ['when|as (?:the|he|she|they|it)|after|before|start|end|beginning|on (?:the )?(?:impact|hit|beat)|during'] }),

  // sound and music
  q('soundfeel', 'What should it sound like?', 'with a {x} feel', ['light, airy', 'deep, heavy', 'sharp, metallic', 'soft, warm'], { type: 'your own', have: ['deep|heavy|light|airy|sharp|soft|metallic|warm|bright|dark|loud|quiet|low|high'] }),
  q('walkon', 'Walking on what?', 'on {x}', ['wood', 'gravel', 'snow', 'wet pavement', 'metal'], { type: 'your own', have: ['wood(?:en)?|gravel|snow|pavement|metal|grass|sand|tiles?|marble|concrete|leaves|water|mud|floor'] }),
  q('ambience', 'What place should we hear?', 'of {x}', ['a busy street', 'a quiet forest', 'a crowded café', 'an empty room'], { type: 'your own', have: ['street|city|forest|cafe|restaurant|room|office|beach|ocean|rain|market|station|school|park|night'] }),
  q('foleywhat', 'Which sounds matter most?', 'of {x}', ['clothes and footsteps', 'cutlery and glasses', 'keys and doors'], { type: 'your own', have: ['clothes|footsteps?|steps|glass(?:es)?|keys?|doors?|paper|leather|plates?'] }),
  q('material', 'What is it made of?', 'of {x}', ['metal', 'wood', 'glass', 'stone'], { type: 'your own', have: ['metal|wood(?:en)?|glass|stone|concrete|plastic|bone|ice'] }),
  q('builds', 'What does it lead into?', 'leading into {x}', ['the drop', 'the logo', 'the next cut'], { type: 'your own', have: ['drop|logo|cut|title|reveal|into|before|until'] }),
  q('buildtime', 'How long does it build?', 'building over {x}', ['2 seconds', '4 seconds', '8 seconds'], { type: 'your own', have: [SECS, 'slow(?:ly)?|quick(?:ly)?'] }),
  q('bpm', 'What tempo?', 'at {x}', [['Slow, 80 BPM', '80 BPM'], ['Mid, 110 BPM', '110 BPM'], ['Fast, 140 BPM', '140 BPM']], { type: '128 BPM', project: 'bpm', have: ['[0-9]+ ?bpm', FAST] }),
  q('beatwhat', 'What lands on the beat?', 'with {x} on the beat', ['every cut', 'the text', 'the camera moves'], { type: 'your own', have: ['cuts?|text|titles?|words?|camera|clips?|transitions?'] }),
  q('music', 'What kind of music?', 'with a {x} feel', ['tense', 'hopeful', 'playful', 'dreamy'], { type: 'your own', have: ['tense|hopeful|sad|happy|playful|dreamy|epic|dark|calm|upbeat|scary|romantic|jazz|rock|techno|orchestral|piano'] }),
  q('voice', 'What kind of voice?', 'in a {x} voice', ['warm, friendly', 'deep, dramatic', 'young, energetic', 'calm, neutral'], { type: 'your own', have: ['warm|deep|friendly|calm|energetic|male|female|man|woman|young|old|dramatic|whisper(?:s|ed|ing)?'] }),
  q('creaturekind', 'What kind of creature?', 'of {x}', ['a huge beast', 'a small, cute creature', 'an alien insect'], { type: 'your own', have: ['dragon|wolf|alien|monster|beast|dinosaur|insect|bird|zombie|cute|huge'] }),

  // lens, format and look
  q('blurwhat', 'What stays sharp?', 'keeping {x} sharp', ['the face', 'the product', 'the eyes'], { type: 'your own', have: ['faces?|eyes?|product|her|him|them|subject|character'] }),
  q('ratio', 'Which shape of frame?', 'at {x}', [['Tall, 9:16', '9:16'], ['Square, 1:1', '1:1'], ['Wide, 16:9', '16:9'], ['Cinema, 2.39:1', '2.39:1']], { project: 'ratio', have: ['[0-9.]+ ?[:x] ?[0-9]+|vertical|square|widescreen|portrait|landscape'] }),
  q('flarelook', 'What kind of flare?', 'as {x}', ['long blue streaks', 'soft round ghosts', 'a warm golden wash'], { type: 'your own', have: ['blue|streaks?|gold(?:en)?|warm|round|horizontal'] }),
  q('filmstock', 'How far should the look go?', '{x}', [['A hint', 'as a light touch'], ['Clearly film', 'clearly visible in grain and colour'], ['Found in an attic', 'worn, scratched and faded']], { have: ['subtl[ey]|slight(?:ly)?|worn|scratch(?:ed|es)|faded|heavy|heavily|a (?:little|bit)'] }),
  q('scaleref', 'Next to what?', 'next to {x}', ['a tiny person', 'a car', 'a building'], { type: 'your own', have: ['next to|beside|behind|person|people|car|building|city|human|tower(?:s|ing)?'] })
];

/** Every question, by id. */
export const questions: Record<string, FollowUp> = Object.fromEntries(list.map(x => [x.id, x]));

// Which terms ask what. Only terms where the answer changes the result are here: craft, workflow and
// one-meaning terms stay silent. Most important question first, three at most.
const groups: [questions: string, terms: string][] = [
  // Web & UI motion
  ['shapes colors speed', 'morph'],
  ['icons speed', 'morphicon'],
  ['layers', 'parallax'],
  ['items order gap', 'stagger'],
  ['placeholder', 'skeleton aishimmer'],
  ['rowof direction speed', 'marquee'],
  ['element trigger', 'cardflip shimmer gooey imagereveal'],
  ['screen speed', 'containertransform sharedelement magicmove'],
  ['trail colors', 'cursortrail'],
  ['element strength', 'hovereffect tilthover magnetic microinteraction ripple dropshadow'],
  ['spinstyle colors', 'spinner preloader'],
  ['element direction', 'revealonscroll swipe'],
  ['numbers length', 'numberticker counterup'],
  ['wipeway speed', 'pagetransition pushtransition'],
  ['wipeway', 'pageflip pagecurl'],
  ['drawing length', 'pathanim'],
  ['message', 'toast'],
  ['footage trigger', 'textscrub'],
  ['colors speed', 'gradientmesh ambientui'],
  ['unit order', 'textreveal randomorder perchar3d'],
  ['colorsft length', 'colormorph'],
  ['element strength', 'popin spring'],
  ['colors', 'likeburst'],
  ['colors', 'progressbar glassmorphism neumorphism focusring notificationbadge'],
  ['strength', 'noisegrain'],
  ['rowof', 'carousel coverflow cardstack'],
  // Animation principles
  ['feel strength', 'squash'],
  ['object strength', 'overshoot'],
  ['strength', 'anticipation exaggeration'],
  ['object speed', 'easing'],
  ['bounces', 'easeoutbounce easeoutelastic doublebounce'],
  ['walk speed', 'walkcycle runcycle personalitywalk sneakcycle'],
  ['holdfor', 'hold movinghold'],
  ['emotion', 'take facialanim thoughtprocess doubletake'],
  ['strength', 'vibration secondaryaction followthrough'],
  ['logo colors length', 'logoreveal'],
  ['looplen', 'looping'],
  ['colors speed', 'mograph shapelayers'],
  // Editing transitions
  ['length', 'dissolve fadetoblack diptowhite fade lumafade wash textdissolve'],
  ['wipeway length', 'wipe gradientwipe barndoor'],
  ['ending', 'iris'],
  ['panway speed', 'whip jumptowhip'],
  ['glitchlook strength', 'glitch glitchtext'],
  ['matching', 'matchcut matchdissolve'],
  ['scenes', 'crosscut contrastcut'],
  ['clips speed', 'montage sizzle'],
  ['clips', 'supercut broll'],
  ['holdfor when', 'freezeframe'],
  ['when', 'flashframe jumpscare'],
  ['lightcolor strength', 'lightleak'],
  ['zoomway speed', 'zoomtransition crosszoom'],
  ['foreground', 'naturalwipe maskingtransition'],
  ['colors speed', 'inktransition brushreveal'],
  ['shapes colors', 'shapetransition'],
  ['strength', 'warptransition shaketransition stretchtransition'],
  ['ending', 'punchin'],
  ['when', 'smashcut cuttoblack stutteredit'],
  ['things', 'metamorphosis'],
  ['outfits', 'outfitchange'],
  ['footage', 'multipleexposure'],
  // Kinetic type
  ['text speed', 'typewriter terminal textscramble'],
  ['unit font speed', 'kinetic'],
  ['wipeway length', 'maskreveal'],
  ['font colors', 'extrudedtype outlinefill retrotitle typestretch neontype'],
  ['colors', 'animunderline highlightersweep gradienttext karaoke chrometype sticker'],
  ['emphasis colors', 'captionpop wordpop keywordemphasis'],
  ['names font', 'lowerthird'],
  ['words length', 'textmorph'],
  ['text font', 'titlecard chaptertitle locationtitle interstitial quotecard splitflap handwriting'],
  ['footage font', 'textmask'],
  ['unit speed', 'typebounce wavetext letterspin blurin wigglyselector'],
  ['text strength', 'textslam'],
  ['beatwhat', 'stomp'],
  ['text textpos', 'callout trackedtext'],
  ['font length', 'trackinganim trackingout'],
  ['text direction', 'tickertape'],
  ['font background', 'opentype lyricvideo'],
  ['text', 'circulartext endcrawl textonpath'],
  ['font textpos', 'subtitlestyle'],
  ['colors', 'audiovisualizer'],
  ['substance colors', 'liquidtext'],
  ['text font', 'textbehind'],
  // Illustration
  ['drawing length', 'drawon'],
  ['colors when', 'impactframe'],
  ['direction strength', 'speedlines'],
  ['colors', 'flatdesign isometric lowpoly infographic voxel papercraft popart silhouetteart isotiles risograph halftone duotone feltcraft geometricshapes toylook watercolor inkwash gouache oilpaint storybook comicbook collage'],
  ['look', 'lineart doodle pencilsketch whiteboard'],
  ['pixels', 'pixelart'],
  ['colors', 'gridfloor brutalist bauhaus artdeco y2k hologramart'],
  ['trail', 'motiontrail ghosting'],
  ['strength', 'lineboil grainshading papertexture'],
  ['layers', 'multiplane parallaxbg'],
  // Game animation
  ['strength length', 'shake camerapunch'],
  ['freeze', 'hitstop'],
  ['creature', 'idle idlebreak'],
  ['weapon strength', 'smear slashtrail'],
  ['colors', 'hitflash dmgnum crit combocounter lootdrop'],
  ['debris amount', 'debris'],
  ['strength', 'knockback rumble uishake spriteshake viewbob recoil hurtvignette'],
  ['trail colors', 'afterimage dashtrail'],
  ['bits colors', 'collectburst levelup'],
  ['colors amount', 'confetti'],
  ['colors', 'xpgain'],
  ['glowcolor strength', 'shockwave chargeattack enemyspawn'],
  ['amount', 'dustpuff hitsparks'],
  ['status', 'statuseffect'],
  ['slowness', 'slowmofinisher'],
  ['weapon', 'muzzleflash tracer'],
  // Camera and shots
  ['subject', 'ecu closeup insertshot detailshot cutin choker mediumcloseup'],
  ['place', 'establishing extremewide wideshot aerial birdseye drone droneflyover'],
  ['strength', 'dutch handheld'],
  ['ending speed', 'pushin pullout crane'],
  ['zoomway speed', 'dollyzoom zoomshot'],
  ['focus speed', 'rackfocus'],
  ['follow speed', 'tracking steadicam gimbal chasecam lowtracking reversetracking overheadtracking fpvdrone'],
  ['ending', 'crashzoom reveal revealshot'],
  ['around orbitway speed', 'orbit arcshot'],
  ['panway speed', 'pan slider crabshot'],
  ['tiltway speed', 'tilt whiptilt'],
  ['span', 'timelapse hyperlapse'],
  ['screens', 'splitscreen'],
  ['follow', 'oner'],
  ['whoseeyes', 'pov'],
  ['around', 'bullettime'],
  ['product background', 'packshot flatlay'],
  ['emotion', 'reactionshot'],
  ['orbitway speed', 'cameraroll'],
  ['background', 'talkinghead'],
  // Lenses
  ['blurwhat', 'dof swirlybokeh'],
  ['subject', 'macro probelens'],
  ['flarelook strength', 'anamorphic lensflare streakfilter'],
  ['place', 'tiltshift'],
  ['strength', 'fisheye blackpromist chromaticaberration filmgrain halation vignette softfocus motionblur diffusion prismfx'],
  ['ratio', 'aspectratio letterbox reframe'],
  ['slowness', 'overcrank slowmo'],
  ['ramp', 'speedramp'],
  ['filmstock', 'film16 super8 vintagelens fadedfilm filmemulation'],
  ['lightcolor', 'bokehballs'],
  // Composition
  ['frame', 'framewithin'],
  ['foreground', 'foregroundframing'],
  ['layers', 'deepspace layering'],
  ['scaleref', 'scalecontrast scale kaiju'],
  ['colors', 'colorblock colorcontrast'],
  ['surface', 'reflections mirrorshot'],
  ['ending length', 'kenburns'],
  ['background', 'negative'],
  // Lighting
  ['lightcolor lightside', 'backlight sidelight keylight hardlight softlight rimlight edgelight splitlight volumetric'],
  ['lightside', 'chiaroscuro rembrandt lowkey windowlight'],
  ['source lightcolor', 'practical motivated'],
  ['colors', 'neon chromaticlight'],
  ['gobo', 'gobo cucoloris'],
  ['rays strength', 'godrays'],
  ['strength', 'bloom flicker firelight glowfx bloomgrade'],
  ['rhythm lightcolor', 'strobelight'],
  ['rhythm', 'lightning'],
  ['glowcolor', 'bioluminescence emissive tvglow forcefield lightsaber energybeam lasers trailsfx'],
  // Colour
  ['basecolor', 'analogous complementary triadic monochromatic splitcomplementary'],
  ['colors', 'colorpalette pastel neonpalette jeweltones earthtones'],
  ['keepcolor', 'selectivecolor'],
  ['colorsft', 'colorshift'],
  ['strength', 'desaturated saturated bleachbypass tealorange crushedblacks liftedblacks sepia warmgrade coolgrade greengrade magentagrade'],
  // VFX
  ['bits colors amount', 'particles sparkles'],
  ['bits speed', 'disintegrate deathdissolve'],
  ['breaks strength', 'shatter destruction'],
  ['trail', 'echoeffect'],
  ['substance speed', 'fluidsim meltfx'],
  ['smoke', 'smokesim'],
  ['strength', 'atmosfx crt scanlines dustscratches'],
  ['holo glowcolor', 'hologram'],
  ['portal glowcolor', 'portal'],
  ['glowcolor', 'teleport'],
  ['spell colors', 'magicfx'],
  ['faces length', 'morphface'],
  ['rainkind', 'rain snow'],
  ['amount', 'embers'],
  ['screenlook', 'vhs'],
  ['strength', 'datamosh pixelsort heathaze displacement turbulentdisplace zoomblur twirl liquify pixelate explosion'],
  ['footage', 'cinemagraph infinitezoom'],
  ['colors speed', 'kaleidoscope tunnel fractalnoise'],
  // Sound effects
  ['soundfeel', 'whoosh swish swoosh popsfx dingsfx uisounds notifsfx transitionsfx logosting textsfx magicsfx scifisfx impacthit punchsfx explosionsfx gunshotsfx swordsfx braam'],
  ['walkon', 'footsteps'],
  ['ambience', 'ambiencebed soundscape establishingsound'],
  ['foleywhat', 'foley propsfoley asmr'],
  ['material', 'debrissfx'],
  ['builds buildtime', 'riser reversecymbal buildup suckback'],
  ['builds', 'stinger subdrop'],
  ['voice', 'voiceover aivoice'],
  ['creaturekind', 'creaturesfx'],
  ['speed', 'heartbeat countdownsfx'],
  ['when', 'silencecut tinnitus recordscratch silencebeat'],
  // Music
  ['beatwhat', 'beatsync bassdrop musiccut'],
  ['bpm', 'tempo clicktrack doubletime halftime'],
  ['music', 'score musicbed swell'],
  ['length', 'musicfade musiccrossfade']
];

/** Term id -> the questions it asks, most important first. */
export const asks: Record<string, string[]> = {};
/** Goal wording that already carries a made-up detail ("melting like wax"). Once the writer gives their own,
    the plain term name is used instead so the two don't clash. */
export const plainWhenDetailed = new Set('crosscut freezeframe tracking anamorphic gobo godrays meltfx collectburst'.split(' '));
export const askProblems: string[] = [];
for (const [qs, ts] of groups) for (const id of ts.split(' ')) {
  if (asks[id]) askProblems.push(`${id} is listed twice in followups.ts`);
  asks[id] = qs.split(' ');
}
