// Generated from the prototype, then edited by hand. Keep ids stable: other apps refer to them.
import type { Term } from './types.ts';

export const terms: Term[] = [
  {
    "id": "parallax",
    "name": "Parallax scrolling",
    "cat": "Web & UI motion",
    "desc": "Background layers move slower than foreground layers, faking depth as you scroll or pan.",
    "aliases": [
      "parallax",
      "depth scroll",
      "multiplane"
    ],
    "tools": [
      "CSS",
      "After Effects",
      "Webflow"
    ],
    "snippet": "Use parallax scrolling: background layers drift slower than the foreground to create depth.",
    "swap": "with parallax layers",
    "cues": [
      "layers? (?:move|moving) at different speeds",
      "background moves slower",
      "depth when (?:you )?scroll(?:s|ing)?"
    ],
    "demo": "<div class=\"px b\"></div><div class=\"px m\"></div><div class=\"px f\"></div>",
    "learn": "https://www.youtube.com/results?search_query=Parallax%20scrolling%20UI%20animation%20explained"
  },
  {
    "id": "stagger",
    "name": "Staggered reveal",
    "cat": "Web & UI motion",
    "desc": "Items animate in one after another with a short offset instead of all at once.",
    "aliases": [
      "stagger",
      "cascade",
      "sequential reveal"
    ],
    "tools": [
      "CSS",
      "GSAP",
      "After Effects"
    ],
    "snippet": "Bring the elements in with a staggered reveal, each offset by about 80 ms.",
    "swap": "in a staggered reveal",
    "goals": [
      "feel (?:polished|premium|slick)"
    ],
    "add": "staggered reveals",
    "cues": [
      "one (?:by|after) (?:one|another)",
      "one at a time",
      "in sequence"
    ],
    "demo": "<div class=\"st\"><i style=\"--i:0\"></i><i style=\"--i:1\"></i><i style=\"--i:2\"></i><i style=\"--i:3\"></i><i style=\"--i:4\"></i></div>",
    "learn": "https://www.youtube.com/results?search_query=Staggered%20reveal%20UI%20animation%20explained"
  },
  {
    "id": "skeleton",
    "name": "Skeleton shimmer",
    "cat": "Web & UI motion",
    "desc": "Grey placeholder shapes with a moving highlight while content loads.",
    "aliases": [
      "skeleton screen",
      "shimmer loader",
      "content placeholder"
    ],
    "tools": [
      "CSS",
      "Figma",
      "React"
    ],
    "snippet": "Show a skeleton screen with a soft shimmer sweep while content loads.",
    "swap": "a skeleton shimmer loader",
    "cues": [
      "loading (?:placeholder|state)s?",
      "gr[ae]y boxes? while (?:it )?loads?"
    ],
    "demo": "<div class=\"sk\"><i class=\"a\"></i><i class=\"b\"></i><i class=\"c\"></i><i class=\"d\"></i></div>",
    "learn": "https://www.youtube.com/results?search_query=Skeleton%20shimmer%20UI%20animation%20explained"
  },
  {
    "id": "marquee",
    "name": "Infinite marquee",
    "cat": "Web & UI motion",
    "desc": "A row of text or logos scrolls sideways forever, looping seamlessly.",
    "aliases": [
      "ticker",
      "logo wall scroll",
      "crawl"
    ],
    "tools": [
      "CSS",
      "Framer",
      "After Effects"
    ],
    "snippet": "Add an infinite marquee of bold text scrolling left in a seamless loop.",
    "swap": "as an infinite marquee",
    "cues": [
      "scroll(?:s|ing)? across (?:forever|endlessly|nonstop)",
      "ticker",
      "endless(?:ly)? scrolling text"
    ],
    "demo": "<div class=\"mq\"><div><span>MOTION · LINGO · LOOP · </span><span>MOTION · LINGO · LOOP · </span></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Infinite%20marquee%20UI%20animation%20explained"
  },
  {
    "id": "morph",
    "name": "Shape morph",
    "cat": "Web & UI motion",
    "desc": "One shape smoothly transforms into another, keeping continuity between states.",
    "aliases": [
      "morphing",
      "shape tween",
      "blob morph"
    ],
    "tools": [
      "After Effects",
      "Rive",
      "CSS",
      "SVG"
    ],
    "snippet": "Shape-morph the circle into a rounded square, then into an organic blob.",
    "swap": "shape-morphs",
    "cues": [
      "(?:turns|changes|transforms) into (?:a |another )?shape",
      "blobby",
      "morphs?(?: into| to)?",
      "(?:circle|square|triangle|blob|dot|shape)s? (?:turns?|changes?|transforms?) into",
      "changes? (?:its )?shapes?",
      "melts? into"
    ],
    "demo": "<div class=\"mo\"><b></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Shape%20morph%20UI%20animation%20explained"
  },
  {
    "id": "squash",
    "name": "Squash and stretch",
    "cat": "Animation principles",
    "desc": "Objects squish on impact and stretch when moving fast, giving weight and elasticity.",
    "aliases": [
      "squash & stretch",
      "S&S"
    ],
    "tools": [
      "After Effects",
      "Blender",
      "Toon Boom",
      "Rive"
    ],
    "snippet": "Animate the ball with exaggerated squash and stretch on every bounce.",
    "swap": "squashes and stretches",
    "goals": [
      "feel (?:bouncy|playful|cartoony|squishy)"
    ],
    "add": "exaggerated squash and stretch",
    "cues": [
      "squish(?:es|y|ing)?",
      "squash(?:es)?",
      "bounc(?:es|y|ing)"
    ],
    "demo": "<div class=\"ss\"><b></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Squash%20and%20stretch%20animation%20principle%20explained"
  },
  {
    "id": "anticipation",
    "name": "Anticipation",
    "cat": "Animation principles",
    "desc": "A small move in the opposite direction before the main action, so the audience reads it coming.",
    "aliases": [
      "wind-up",
      "anticipation pose"
    ],
    "tools": [
      "After Effects",
      "Blender",
      "Spine"
    ],
    "snippet": "Add anticipation: a quick wind-up backwards before the character dashes forward.",
    "swap": "with anticipation",
    "cues": [
      "winds? up",
      "pulls back before",
      "crouch(?:es)? before"
    ],
    "demo": "<div class=\"an\"><b></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Anticipation%20animation%20principle%20explained"
  },
  {
    "id": "easing",
    "name": "Ease in / ease out",
    "cat": "Animation principles",
    "desc": "Motion accelerates and decelerates instead of moving at constant speed. Top dot: linear. Bottom: eased.",
    "aliases": [
      "easing",
      "slow in slow out",
      "ease-out",
      "cubic bezier"
    ],
    "tools": [
      "CSS",
      "After Effects graph editor",
      "Figma"
    ],
    "snippet": "Use a strong ease-out so the motion starts fast and settles gently.",
    "swap": "eases out",
    "cues": [
      "slows? down at the end",
      "speeds? up (?:at the start|gradually)",
      "smooth(?:ly)? (?:starts|stops)"
    ],
    "demo": "<div class=\"ez\"><div><b class=\"l\"></b></div><div><b class=\"e\"></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Ease%20in%20%2F%20ease%20out%20animation%20principle%20explained"
  },
  {
    "id": "overshoot",
    "name": "Overshoot and settle",
    "cat": "Animation principles",
    "desc": "The element goes slightly past its target, then springs back into place.",
    "aliases": [
      "back easing",
      "spring",
      "elastic pop"
    ],
    "tools": [
      "CSS",
      "After Effects",
      "Framer Motion"
    ],
    "snippet": "Pop the card in with a springy overshoot that settles back to its final size.",
    "swap": "pops in with overshoot and settle",
    "goals": [
      "feel (?:fun|playful|snappy|bouncy)"
    ],
    "add": "springy overshoot",
    "cues": [
      "goes? (?:a bit )?too far and (?:comes|settles) back",
      "springy",
      "pops? (?:in|out)"
    ],
    "demo": "<div class=\"ov\"><b></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Overshoot%20and%20settle%20animation%20principle%20explained"
  },
  {
    "id": "followthrough",
    "name": "Follow-through",
    "cat": "Animation principles",
    "desc": "Loose parts like hair, tails or antennas keep moving after the body stops, then catch up.",
    "aliases": [
      "overlapping action",
      "drag",
      "secondary motion"
    ],
    "tools": [
      "After Effects",
      "Blender",
      "Spine"
    ],
    "snippet": "Give the antenna follow-through and overlapping action so it lags and settles after the body stops.",
    "swap": "with follow-through and overlapping action",
    "cues": [
      "keeps (?:moving|swinging) after (?:it )?stops",
      "(?:hair|tail|cape) (?:keeps|lags|drags)",
      "drag(?:s|ging)? behind"
    ],
    "demo": "<div class=\"ft\"><b><i></i></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Follow-through%20animation%20principle%20explained"
  },
  {
    "id": "dissolve",
    "name": "Cross dissolve",
    "cat": "Editing transitions",
    "desc": "One shot fades out while the next fades in over it.",
    "aliases": [
      "crossfade",
      "mix",
      "dissolve"
    ],
    "tools": [
      "Premiere Pro",
      "DaVinci Resolve",
      "Final Cut"
    ],
    "snippet": "Cut to the end card with a slow cross dissolve.",
    "swap": "cross-dissolves into",
    "cues": [
      "fades? into",
      "blends? into the next"
    ],
    "demo": "<div class=\"sh sa\"></div><div class=\"sh sb cd\"></div>",
    "learn": "https://www.youtube.com/results?search_query=Cross%20dissolve%20editing%20technique%20explained"
  },
  {
    "id": "wipe",
    "name": "Linear wipe",
    "cat": "Editing transitions",
    "desc": "A hard or soft edge sweeps across the frame, revealing the next shot behind it.",
    "aliases": [
      "wipe",
      "push wipe",
      "edge wipe"
    ],
    "tools": [
      "Premiere Pro",
      "After Effects",
      "Resolve"
    ],
    "snippet": "Transition with a left-to-right linear wipe.",
    "swap": "wipes across",
    "cues": [
      "slides? over the (?:last|previous) (?:shot|scene)",
      "swipes? across"
    ],
    "demo": "<div class=\"sh sa\"></div><div class=\"sh sb wp\"></div>",
    "learn": "https://www.youtube.com/results?search_query=Linear%20wipe%20editing%20technique%20explained"
  },
  {
    "id": "iris",
    "name": "Iris transition",
    "cat": "Editing transitions",
    "desc": "A circle opens or closes to reveal or hide the shot, classic cartoon ending.",
    "aliases": [
      "iris in",
      "iris out",
      "circle wipe"
    ],
    "tools": [
      "Premiere Pro",
      "After Effects",
      "CapCut"
    ],
    "snippet": "End the scene with an iris out closing on the character.",
    "swap": "irises out",
    "cues": [
      "circle (?:opens|closes|shrinks|grows)",
      "(?:shrinks|closes) to a (?:circle|dot)"
    ],
    "demo": "<div class=\"sh sa\"></div><div class=\"sh sb ir\"></div>",
    "learn": "https://www.youtube.com/results?search_query=Iris%20transition%20editing%20technique%20explained"
  },
  {
    "id": "whip",
    "name": "Whip pan",
    "cat": "Editing transitions",
    "desc": "A very fast camera pan that blurs into the next shot, hiding the cut.",
    "aliases": [
      "swish pan",
      "flash pan",
      "whip transition"
    ],
    "tools": [
      "Premiere Pro",
      "After Effects",
      "In camera"
    ],
    "snippet": "Hide the cut with a whip pan that streaks into the next shot.",
    "swap": "whip pans",
    "cues": [
      "slides? away (?:really |super |very )?fast",
      "fast blurry (?:pan|swipe)",
      "swish"
    ],
    "demo": "<div class=\"wh\"><div class=\"strip\"><div class=\"sh sa\"></div><div class=\"sh sb\"></div></div><i class=\"streak\"></i></div>",
    "learn": "https://www.youtube.com/results?search_query=Whip%20pan%20editing%20technique%20explained"
  },
  {
    "id": "glitch",
    "name": "Glitch transition",
    "cat": "Editing transitions",
    "desc": "The frame tears into offset slices like a broken digital signal before the new shot locks in.",
    "aliases": [
      "datamosh",
      "digital distortion",
      "RGB split"
    ],
    "tools": [
      "After Effects",
      "Premiere Pro",
      "CapCut"
    ],
    "snippet": "Use a quick glitch transition with offset slices and a hard lock-in.",
    "swap": "glitch transitions",
    "cues": [
      "glitch(?:es|y)?",
      "(?:tv|digital) static",
      "bad signal"
    ],
    "demo": "<div class=\"sh sa\"></div><div class=\"sh sb gl\"></div>",
    "learn": "https://www.youtube.com/results?search_query=Glitch%20transition%20editing%20technique%20explained"
  },
  {
    "id": "typewriter",
    "name": "Typewriter text",
    "cat": "Kinetic type",
    "desc": "Text appears one character at a time with a blinking cursor.",
    "aliases": [
      "type-on",
      "typing effect",
      "character reveal"
    ],
    "tools": [
      "After Effects",
      "CSS",
      "Premiere"
    ],
    "snippet": "Type the headline on letter by letter with a blinking cursor.",
    "swap": "types on letter by letter",
    "cues": [
      "typed out",
      "letter by letter",
      "like (?:someone|it's) typing"
    ],
    "demo": "<div class=\"tw\"><span>Make it pop.</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Typewriter%20text%20kinetic%20typography%20explained"
  },
  {
    "id": "kinetic",
    "name": "Kinetic typography",
    "cat": "Kinetic type",
    "desc": "Words appear and move in rhythm with speech or music, each with its own punch.",
    "aliases": [
      "kinetic type",
      "motion type",
      "lyric typography"
    ],
    "tools": [
      "After Effects",
      "Premiere",
      "Cavalry"
    ],
    "snippet": "Use kinetic typography: each word slams in on the beat with scale and position changes.",
    "swap": "with kinetic typography",
    "cues": [
      "words? pop(?:s|ping)? (?:up|on screen)",
      "big bold words",
      "text that moves (?:with|to) the (?:beat|voice)"
    ],
    "demo": "<div class=\"kt\"><span>BIG</span><span>BOLD</span><span>MOVES</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Kinetic%20typography%20kinetic%20typography%20explained"
  },
  {
    "id": "maskreveal",
    "name": "Mask reveal",
    "cat": "Kinetic type",
    "desc": "Text slides up from behind an invisible edge, as if rising out of a slot.",
    "aliases": [
      "line reveal",
      "track matte reveal",
      "slide-up text"
    ],
    "tools": [
      "After Effects",
      "CSS",
      "Figma"
    ],
    "snippet": "Reveal each line with a mask reveal, sliding up from behind a hard edge.",
    "swap": "mask-reveals",
    "cues": [
      "text slides up from (?:behind|nowhere)",
      "rises? up from (?:a|an invisible) line",
      "comes up from below"
    ],
    "demo": "<div class=\"mk\"><span><i>Every frame</i></span><span><i style=\"animation-delay:.15s\">tells a story</i></span></div>",
    "learn": "https://www.youtube.com/results?search_query=Mask%20reveal%20kinetic%20typography%20explained"
  },
  {
    "id": "lineboil",
    "name": "Line boil",
    "cat": "Illustration",
    "desc": "Outlines are redrawn slightly differently every few frames so they gently wobble, hand-drawn style.",
    "aliases": [
      "boil",
      "wiggle lines",
      "jitter"
    ],
    "tools": [
      "Procreate Dreams",
      "After Effects",
      "Toon Boom"
    ],
    "snippet": "Give the illustration a subtle line boil, redrawn on twos, so it feels hand-drawn.",
    "swap": "with a line boil",
    "cues": [
      "wobbly (?:lines|outlines?)",
      "hand[- ]drawn (?:jitter|wiggle)",
      "lines? (?:wiggle|jitter)"
    ],
    "demo": "<div class=\"lb\"><svg viewBox=\"0 0 100 100\"><g><path d=\"M50 12C73 10 90 28 88 50C90 73 71 90 50 88C27 90 10 71 12 50C10 27 29 12 50 12Z\"/><path d=\"M38 44v4M62 44v4M38 64q12 9 24 0\"/></g><g><path d=\"M51 11C72 12 89 27 89 51C88 72 72 89 49 89C28 88 11 72 11 49C12 28 28 11 51 11Z\"/><path d=\"M38 43v5M62 45v4M37 63q13 10 25 1\"/></g><g><path d=\"M49 13C71 11 91 29 87 49C89 71 70 91 51 87C29 89 9 70 13 51C11 29 30 10 49 13Z\"/><path d=\"M39 44v5M61 44v4M38 65q12 8 24-1\"/></g></svg></div>",
    "learn": "https://www.youtube.com/results?search_query=Line%20boil%20illustration%20animation%20explained"
  },
  {
    "id": "drawon",
    "name": "Draw-on stroke",
    "cat": "Illustration",
    "desc": "A line draws itself along its path, like a pen writing in real time.",
    "aliases": [
      "write-on",
      "stroke reveal",
      "line draw"
    ],
    "tools": [
      "After Effects Trim Paths",
      "SVG",
      "Lottie"
    ],
    "snippet": "Animate the logo outline with a draw-on stroke, then fill in.",
    "swap": "draws on",
    "cues": [
      "draws? itself",
      "writes? itself",
      "(?:line|signature) (?:being )?drawn"
    ],
    "demo": "<div class=\"dr\"><svg viewBox=\"0 0 200 100\"><path pathLength=\"1\" d=\"M12 64C30 12 52 108 72 52S112 18 130 58S168 92 188 36\"/></svg></div>",
    "learn": "https://www.youtube.com/results?search_query=Draw-on%20stroke%20illustration%20animation%20explained"
  },
  {
    "id": "shake",
    "name": "Screen shake",
    "cat": "Game animation",
    "desc": "The whole view jolts for a few frames to sell an impact or explosion.",
    "aliases": [
      "camera shake",
      "trauma shake",
      "rumble"
    ],
    "tools": [
      "Unity",
      "Unreal",
      "Godot",
      "After Effects"
    ],
    "snippet": "Trigger a short, sharp screen shake on impact that decays in about 0.2 seconds.",
    "swap": "jolted by screen shake",
    "goals": [
      "impact feels? (?:big|strong)",
      "feel (?:explosive|impactful)"
    ],
    "add": "screen shake on impact",
    "cues": [
      "shak(?:y|es|ing)",
      "rumbles?",
      "camera (?:jolts|jerks)"
    ],
    "demo": "<div class=\"sk2\"><div class=\"scene\"><b class=\"h1\"></b><b class=\"h2\"></b><b class=\"h3\"></b><i class=\"boom\"></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Screen%20shake%20game%20animation%20explained"
  },
  {
    "id": "hitstop",
    "name": "Hit stop",
    "cat": "Game animation",
    "desc": "Everything freezes for a few frames at the moment of impact, making the hit feel heavy.",
    "aliases": [
      "hit pause",
      "freeze frame",
      "hitlag"
    ],
    "tools": [
      "Unity",
      "Unreal",
      "Godot"
    ],
    "snippet": "Add hit stop: freeze both characters for 4 to 6 frames on contact, then knock the target back.",
    "swap": "with hit stop on impact",
    "cues": [
      "freezes? (?:for a )?(?:second|moment|split second) (?:when|on)",
      "pauses? on impact",
      "impact feels? heavy"
    ],
    "demo": "<div class=\"hs\"><b class=\"p1\"></b><b class=\"p2\"></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Hit%20stop%20game%20animation%20explained"
  },
  {
    "id": "idle",
    "name": "Idle loop",
    "cat": "Game animation",
    "desc": "A subtle breathing and blinking cycle that keeps a standing character alive.",
    "aliases": [
      "idle animation",
      "breathing cycle",
      "idle stance"
    ],
    "tools": [
      "Spine",
      "Unity",
      "Blender",
      "Aseprite"
    ],
    "snippet": "Give the character a subtle idle loop with breathing and an occasional blink.",
    "swap": "in a subtle idle loop",
    "cues": [
      "stand(?:s|ing)? (?:still|there) breathing",
      "breathing",
      "(?:moves|sways) slightly while waiting"
    ],
    "demo": "<div class=\"id\"><b><i></i><i></i></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Idle%20loop%20game%20animation%20explained"
  },
  {
    "id": "smear",
    "name": "Smear frame",
    "cat": "Game animation",
    "desc": "One stretched, distorted frame during a very fast move, standing in for motion blur.",
    "aliases": [
      "smear",
      "speed smear",
      "stretch frame"
    ],
    "tools": [
      "Aseprite",
      "Toon Boom",
      "Blender Grease Pencil"
    ],
    "snippet": "Use a single smear frame on the fast dash instead of motion blur.",
    "swap": "with a smear frame",
    "cues": [
      "blurry stretched frame",
      "(?:moves|swings) so fast it stretches",
      "cartoon (?:speed )?blur"
    ],
    "demo": "<div class=\"sm\"><b></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Smear%20frame%20game%20animation%20explained"
  },
  {
    "id": "arcs",
    "name": "Arcs",
    "cat": "Animation principles",
    "desc": "Natural motion travels along curved paths, not straight lines. Ghost dots show the arc.",
    "aliases": [
      "arc of motion",
      "motion path"
    ],
    "tools": [
      "After Effects",
      "Blender",
      "Toon Boom"
    ],
    "snippet": "Move the object along a clean arc rather than a straight line, so the motion feels natural.",
    "swap": "travels along a smooth arc",
    "cues": [
      "moves? in a curve",
      "swings? around",
      "curved path"
    ],
    "goals": [
      "feel (?:natural|organic|alive)"
    ],
    "add": "motion follows clean arcs",
    "demo": "<div class=\"arc\"><div class=\"box\"><i></i><i></i><i></i><i></i><i></i><b></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Arcs%20animation%20principle%20explained"
  },
  {
    "id": "spacing",
    "name": "Timing and spacing",
    "cat": "Animation principles",
    "desc": "Timing is how many frames a move takes; spacing is how far it travels between them. Ticks show favoring the keys.",
    "aliases": [
      "spacing chart",
      "favoring",
      "frame timing"
    ],
    "tools": [
      "After Effects",
      "Toon Boom",
      "Blender"
    ],
    "snippet": "Tighten the spacing near the key poses so the move has weight, with wide spacing in the middle.",
    "swap": "with deliberate timing and spacing",
    "cues": [
      "feels? (?:floaty|robotic|stiff)",
      "moves? at the same speed"
    ],
    "goals": [
      "feel (?:heavy|weighty|light)",
      "have (?:more )?weight"
    ],
    "add": "timing and spacing that sell the weight",
    "demo": "<div class=\"tsp\"><div class=\"rule\"><i style=\"left:0\"></i><i style=\"left:3%\"></i><i style=\"left:10%\"></i><i style=\"left:22%\"></i><i style=\"left:40%\"></i><i style=\"left:60%\"></i><i style=\"left:78%\"></i><i style=\"left:90%\"></i><i style=\"left:97%\"></i><i style=\"left:100%\"></i><b></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Timing%20and%20spacing%20animation%20principle%20explained"
  },
  {
    "id": "twos",
    "name": "Animating on twos",
    "cat": "Illustration",
    "desc": "Each drawing is held for two frames (12 per second), giving a hand-made, snappier feel. Top: on ones. Bottom: on twos.",
    "aliases": [
      "on 2s",
      "on twos",
      "stepped animation",
      "limited animation"
    ],
    "tools": [
      "Toon Boom",
      "Procreate Dreams",
      "After Effects Posterize Time"
    ],
    "snippet": "Animate the characters on twos for a hand-crafted, Spider-Verse style rhythm.",
    "swap": "animated on twos",
    "cues": [
      "choppy like anime",
      "stop[- ]motion (?:look|feel)",
      "lower frame ?rate"
    ],
    "goals": [
      "hand-?made feel",
      "spider-?verse",
      "feel hand-?drawn"
    ],
    "add": "animated on twos",
    "demo": "<div class=\"tws\"><div><b class=\"one\"></b></div><div><b class=\"two\"></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Animating%20on%20twos%20illustration%20animation%20explained"
  },
  {
    "id": "matchcut",
    "name": "Match cut",
    "cat": "Editing transitions",
    "desc": "Cut between two shots that share a shape, motion or position, linking them visually.",
    "aliases": [
      "graphic match",
      "match on action"
    ],
    "tools": [
      "Premiere Pro",
      "DaVinci Resolve",
      "Final Cut"
    ],
    "snippet": "Match cut from the round sun to the round clock face in the same spot of the frame.",
    "swap": "match cuts",
    "cues": [
      "(?:similar|same) shape",
      "turns into the next shot"
    ],
    "goals": [
      "connect (?:the )?two (?:scenes|ideas|shots)"
    ],
    "add": "joined with a match cut",
    "demo": "<div class=\"mc\"><div class=\"sh m1\"><b></b></div><div class=\"sh m2\"><b></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Match%20cut%20editing%20technique%20explained"
  },
  {
    "id": "jumpcut",
    "name": "Jump cut",
    "cat": "Editing transitions",
    "desc": "Cutting within the same shot so the subject skips forward in time, abrupt on purpose.",
    "aliases": [
      "jump cutting",
      "time skip cut"
    ],
    "tools": [
      "Premiere Pro",
      "CapCut",
      "Resolve"
    ],
    "snippet": "Use quick jump cuts on the talking head to keep the pace punchy.",
    "swap": "jump cuts",
    "cues": [
      "skips? ahead",
      "choppy cuts"
    ],
    "goals": [
      "feel (?:fast[- ]paced|energetic|restless)",
      "pass(?:ing)? of time"
    ],
    "add": "paced with jump cuts",
    "demo": "<div class=\"jc\"><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Jump%20cut%20editing%20technique%20explained"
  },
  {
    "id": "jlcut",
    "name": "J-cut and L-cut",
    "cat": "Editing transitions",
    "desc": "Audio leads (J) or trails (L) the picture cut, so sound bridges the two shots. Timeline view.",
    "aliases": [
      "split edit",
      "audio lead",
      "audio overlap"
    ],
    "tools": [
      "Premiere Pro",
      "Resolve",
      "Final Cut"
    ],
    "snippet": "Use a J-cut so we hear the next scene before we see it.",
    "swap": "uses a J-cut",
    "cues": [
      "hear (?:the )?(?:next|sound) before",
      "audio (?:starts|continues) (?:before|over)"
    ],
    "goals": [
      "smoother? (?:transition|conversation|flow)"
    ],
    "add": "J-cuts and L-cuts carry the sound across",
    "demo": "<div class=\"jl\"><div class=\"tr v\"><i class=\"a\">A</i><i class=\"b\">B</i></div><div class=\"tr au\"><i class=\"a\"></i><i class=\"b\"></i></div><b class=\"ph\"></b></div>",
    "learn": "https://www.youtube.com/results?search_query=J-cut%20and%20L-cut%20editing%20technique%20explained"
  },
  {
    "id": "smashcut",
    "name": "Smash cut",
    "cat": "Editing transitions",
    "desc": "An abrupt cut from a quiet moment to a loud, contrasting one, often for shock or comedy.",
    "aliases": [
      "smash to",
      "hard contrast cut"
    ],
    "tools": [
      "Premiere Pro",
      "Resolve",
      "CapCut"
    ],
    "snippet": "Smash cut from the calm bedroom to the chaotic party.",
    "swap": "smash cuts",
    "cues": [
      "suddenly cuts? to",
      "abrupt(?:ly)? cuts?"
    ],
    "goals": [
      "for comedy",
      "comedic",
      "shock the (?:viewer|audience)"
    ],
    "add": "with a smash cut",
    "demo": "<div class=\"smc\"><div class=\"sh calm\"><b></b></div><div class=\"sh loud\"><b></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Smash%20cut%20editing%20technique%20explained"
  },
  {
    "id": "hero",
    "name": "Hero shot (low angle)",
    "cat": "Camera and shots",
    "desc": "Camera below the subject looking up, so they tower over the viewer and read as powerful.",
    "aliases": [
      "low-angle shot",
      "worm's-eye view",
      "power shot"
    ],
    "tools": [
      "Camera",
      "Blender",
      "Unreal",
      "AI video"
    ],
    "snippet": "Low-angle hero shot looking up at the character against the sky, slow push-in.",
    "swap": "shot from a low hero angle",
    "cues": [
      "camera (?:looks|looking) up at",
      "from below"
    ],
    "goals": [
      "look (?:powerful|heroic|strong|epic|intimidating|confident)",
      "feel (?:powerful|heroic|epic)"
    ],
    "add": "low-angle hero shot",
    "demo": "<div class=\"cam hero\"><div class=\"fig\"><i></i></div><span class=\"tag\">low angle</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Hero%20shot%20(low%20angle)%20cinematography%20explained"
  },
  {
    "id": "highangle",
    "name": "High-angle shot",
    "cat": "Camera and shots",
    "desc": "Camera above the subject looking down, making them seem small or vulnerable.",
    "aliases": [
      "high angle",
      "looking down shot"
    ],
    "tools": [
      "Camera",
      "Drone",
      "Blender"
    ],
    "snippet": "High-angle shot looking down on the character, small in the frame.",
    "swap": "seen from a high angle",
    "cues": [
      "camera (?:looks|looking) down (?:at|on)",
      "from above"
    ],
    "goals": [
      "look (?:weak|small|vulnerable|helpless|alone)",
      "feel (?:small|vulnerable|helpless)"
    ],
    "add": "high-angle shot looking down",
    "demo": "<div class=\"cam high\"><div class=\"fig\"><i></i></div><span class=\"tag\">high angle</span></div>",
    "learn": "https://www.youtube.com/results?search_query=High-angle%20shot%20cinematography%20explained"
  },
  {
    "id": "dutch",
    "name": "Dutch angle",
    "cat": "Camera and shots",
    "desc": "The camera is tilted so the horizon slants, creating unease or disorientation.",
    "aliases": [
      "Dutch tilt",
      "canted angle",
      "oblique angle"
    ],
    "tools": [
      "Camera",
      "Gimbal",
      "After Effects"
    ],
    "snippet": "Frame it with a 15 degree Dutch angle to make the moment feel off.",
    "swap": "framed at a Dutch angle",
    "cues": [
      "tilted camera",
      "crooked (?:frame|shot|camera)"
    ],
    "goals": [
      "feel (?:uneasy|off|wrong|tense|disoriented|unsettling)",
      "something is wrong"
    ],
    "add": "Dutch angle",
    "demo": "<div class=\"cam dutch\"><div class=\"world\"><u class=\"hz\"></u><div class=\"fig\"><i></i></div></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Dutch%20angle%20cinematography%20explained"
  },
  {
    "id": "establishing",
    "name": "Establishing shot",
    "cat": "Camera and shots",
    "desc": "An extreme wide shot that shows where we are before moving closer.",
    "aliases": [
      "extreme wide shot",
      "EWS",
      "master shot"
    ],
    "tools": [
      "Camera",
      "Drone",
      "Unreal"
    ],
    "snippet": "Open on a slow-panning establishing shot of the city at dusk.",
    "swap": "opens on an establishing shot",
    "cues": [
      "wide shot of the (?:city|place|building|town)",
      "show where we are"
    ],
    "goals": [
      "show (?:how (?:big|huge|vast)|the scale|the whole place)",
      "sense of (?:scale|place)"
    ],
    "add": "extreme wide establishing shot",
    "demo": "<div class=\"cam est\"><div class=\"city\"></div><div class=\"fig tiny\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Establishing%20shot%20cinematography%20explained"
  },
  {
    "id": "ecu",
    "name": "Extreme close-up",
    "cat": "Camera and shots",
    "desc": "The frame is filled by one detail, such as an eye, for maximum intensity.",
    "aliases": [
      "ECU",
      "XCU",
      "detail shot"
    ],
    "tools": [
      "Camera",
      "Macro lens",
      "AI video"
    ],
    "snippet": "Cut to an extreme close-up of her eye as she realizes.",
    "swap": "in extreme close-up",
    "cues": [
      "really close (?:up )?on (?:the |her |his |their )?(?:eyes?|face|mouth|hands?)"
    ],
    "goals": [
      "show (?:the )?(?:emotion|tension|intensity)",
      "feel (?:intense|tense)"
    ],
    "add": "extreme close-up",
    "demo": "<div class=\"cam ecu\"><div class=\"eye\"><b></b></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Extreme%20close-up%20cinematography%20explained"
  },
  {
    "id": "ots",
    "name": "Over-the-shoulder shot",
    "cat": "Camera and shots",
    "desc": "Framed from behind one person's shoulder toward another, the standard for conversations.",
    "aliases": [
      "OTS",
      "over the shoulder",
      "dirty single"
    ],
    "tools": [
      "Camera",
      "Unreal",
      "AI video"
    ],
    "snippet": "Cover the conversation with over-the-shoulder shots from both sides.",
    "swap": "framed over the shoulder",
    "cues": [
      "behind (?:his|her|their|the) shoulder"
    ],
    "goals": [
      "(?:a |the )?conversation",
      "talking to each other"
    ],
    "add": "over-the-shoulder coverage",
    "demo": "<div class=\"cam ots\"><div class=\"fig far\"><i></i></div><div class=\"shoulder\"></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Over-the-shoulder%20shot%20cinematography%20explained"
  },
  {
    "id": "birdseye",
    "name": "Bird's-eye view",
    "cat": "Camera and shots",
    "desc": "Shot straight down from directly overhead, turning the scene into a pattern or map.",
    "aliases": [
      "top shot",
      "overhead shot",
      "god's-eye view"
    ],
    "tools": [
      "Drone",
      "Camera rig",
      "Blender"
    ],
    "snippet": "Bird's-eye view straight down on the crowd crossing the street.",
    "swap": "from a bird's-eye view",
    "cues": [
      "straight down",
      "directly (?:above|overhead)",
      "top[- ]down"
    ],
    "goals": [
      "see (?:everything|the whole thing)",
      "map[- ]like",
      "like a pattern"
    ],
    "add": "top-down bird's-eye view",
    "demo": "<div class=\"cam bird\"><div class=\"ground\"><i></i><i></i><i></i><i></i><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Bird's-eye%20view%20cinematography%20explained"
  },
  {
    "id": "dollyzoom",
    "name": "Dolly zoom",
    "cat": "Camera and shots",
    "desc": "The camera dollies in while zooming out (or the reverse): the subject stays the same size but the background warps.",
    "aliases": [
      "Vertigo effect",
      "contra-zoom",
      "zolly",
      "trombone shot"
    ],
    "tools": [
      "Camera on dolly",
      "After Effects",
      "Blender"
    ],
    "snippet": "Use a dolly zoom on the character as the realization hits.",
    "swap": "with a dolly zoom",
    "cues": [
      "background (?:stretches|warps|grows)",
      "zooms? (?:in|out) while (?:moving|pulling)"
    ],
    "goals": [
      "reali[sz](?:es|ation)",
      "world closes in",
      "moment of shock"
    ],
    "add": "dolly zoom",
    "demo": "<div class=\"cam dz\"><div class=\"bg\"></div><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Dolly%20zoom%20cinematography%20explained"
  },
  {
    "id": "rackfocus",
    "name": "Rack focus",
    "cat": "Camera and shots",
    "desc": "Focus shifts from one subject to another at a different distance, guiding the eye.",
    "aliases": [
      "focus pull",
      "pull focus",
      "focus shift"
    ],
    "tools": [
      "Camera follow focus",
      "After Effects",
      "Blender"
    ],
    "snippet": "Rack focus from the phone in the foreground to the person in the doorway.",
    "swap": "with a rack focus",
    "cues": [
      "focus (?:shifts|changes|moves) (?:from|to)"
    ],
    "goals": [
      "shift (?:the )?(?:attention|focus)",
      "reveal (?:who|what) is behind"
    ],
    "add": "rack focus",
    "demo": "<div class=\"cam rack\"><b class=\"near s\"></b><b class=\"near f\"></b><b class=\"far s\"></b><b class=\"far f\"></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Rack%20focus%20cinematography%20explained"
  },
  {
    "id": "tracking",
    "name": "Tracking shot",
    "cat": "Camera and shots",
    "desc": "The camera moves alongside the subject, keeping them framed while the world slides by.",
    "aliases": [
      "truck shot",
      "follow shot",
      "dolly shot"
    ],
    "tools": [
      "Dolly",
      "Gimbal",
      "Drone"
    ],
    "snippet": "Side tracking shot following the runner along the street.",
    "swap": "in a tracking shot",
    "cues": [
      "camera (?:follows|moves with|runs alongside)"
    ],
    "goals": [
      "follow (?:them|him|her|the character|the runner)"
    ],
    "add": "tracking shot alongside the subject",
    "demo": "<div class=\"cam track\"><div class=\"trees\"></div><div class=\"fig walk\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Tracking%20shot%20cinematography%20explained"
  },
  {
    "id": "handheld",
    "name": "Handheld camera",
    "cat": "Camera and shots",
    "desc": "Slight organic drift and wobble from a hand-held camera, for a raw documentary feel.",
    "aliases": [
      "handheld",
      "shoulder rig",
      "verite camera"
    ],
    "tools": [
      "Camera",
      "After Effects Wiggle",
      "Unreal camera shake"
    ],
    "snippet": "Shoot it handheld with subtle organic drift, documentary style.",
    "swap": "shot handheld",
    "cues": [
      "shaky camera",
      "wobbly camera"
    ],
    "goals": [
      "feel (?:real|raw|gritty|documentary|urgent)",
      "documentary (?:feel|style|look)"
    ],
    "add": "handheld camera",
    "demo": "<div class=\"cam hand\"><div class=\"world\"><div class=\"fig\"><i></i></div></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Handheld%20camera%20cinematography%20explained"
  },
  {
    "id": "wide",
    "name": "Wide-angle lens",
    "cat": "Lenses and equipment",
    "desc": "A short focal length (about 14 to 24 mm) shows more of the scene and exaggerates depth.",
    "aliases": [
      "wide lens",
      "24mm",
      "short lens"
    ],
    "tools": [
      "Camera",
      "Blender focal length",
      "Unreal CineCamera"
    ],
    "snippet": "Shoot on a 24mm wide-angle lens close to the subject for exaggerated depth.",
    "swap": "on a wide-angle lens",
    "cues": [
      "everything (?:in frame|fits)",
      "see (?:a lot|more) of the room"
    ],
    "goals": [
      "more dynamic",
      "exaggerated perspective",
      "show how (?:big|huge)"
    ],
    "add": "24mm wide-angle lens",
    "demo": "<div class=\"lens wide\"><svg viewBox=\"0 0 160 100\" preserveAspectRatio=\"none\"><path d=\"M0 0L64 38M160 0L96 38M0 100L64 62M160 100L96 62M64 38H96V62H64Z\"/></svg><div class=\"fig\"><i></i></div><span class=\"tag\">24mm</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Wide-angle%20lens%20camera%20lens%20explained"
  },
  {
    "id": "tele",
    "name": "Telephoto compression",
    "cat": "Lenses and equipment",
    "desc": "A long lens (about 85 to 400 mm) flattens distance, stacking the background close behind the subject.",
    "aliases": [
      "long lens",
      "lens compression",
      "200mm"
    ],
    "tools": [
      "Camera",
      "Blender focal length",
      "Unreal CineCamera"
    ],
    "snippet": "Shoot on a 300mm telephoto so the huge moon looms right behind the rider.",
    "swap": "compressed on a telephoto lens",
    "cues": [
      "zoomed in from far away",
      "background (?:looks|feels) (?:huge|close)"
    ],
    "goals": [
      "feel (?:crowded|packed|stacked)"
    ],
    "add": "long telephoto lens compression",
    "demo": "<div class=\"lens tele\"><b class=\"moon\"></b><b class=\"hill\"></b><div class=\"fig\"><i></i></div><span class=\"tag\">300mm</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Telephoto%20compression%20camera%20lens%20explained"
  },
  {
    "id": "dof",
    "name": "Shallow depth of field",
    "cat": "Lenses and equipment",
    "desc": "A wide aperture keeps only the subject sharp and melts the background into soft bokeh.",
    "aliases": [
      "bokeh",
      "f/1.4",
      "blurred background",
      "shallow focus"
    ],
    "tools": [
      "Fast prime lens",
      "Blender DOF",
      "Unreal DOF"
    ],
    "snippet": "Shallow depth of field at f/1.4, subject sharp, background melting into bokeh.",
    "swap": "background blurred with a shallow depth of field",
    "cues": [
      "background (?:is )?blurr?(?:y|ed)",
      "blurr?y background"
    ],
    "goals": [
      "feel (?:intimate|dreamy|cinematic)",
      "dreamy",
      "intimate",
      "make (?:the subject|it|them) stand out"
    ],
    "add": "shallow depth of field, f/1.4 bokeh",
    "demo": "<div class=\"lens dof\"><i style=\"--x:12%;--y:22%;--d:0s\"></i><i style=\"--x:70%;--y:16%;--d:.6s\"></i><i style=\"--x:82%;--y:58%;--d:1.2s\"></i><i style=\"--x:22%;--y:62%;--d:1.8s\"></i><i style=\"--x:46%;--y:8%;--d:2.4s\"></i><div class=\"fig\"><i></i></div><span class=\"tag\">f/1.4</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Shallow%20depth%20of%20field%20camera%20lens%20explained"
  },
  {
    "id": "fisheye",
    "name": "Fisheye lens",
    "cat": "Lenses and equipment",
    "desc": "An ultra-wide lens with heavy barrel distortion that bends straight lines into curves.",
    "aliases": [
      "fisheye",
      "8mm",
      "barrel distortion"
    ],
    "tools": [
      "Camera",
      "GoPro",
      "After Effects Optics Compensation"
    ],
    "snippet": "Fisheye lens, close and low, 90s skate video style.",
    "swap": "through a fisheye lens",
    "cues": [
      "warped (?:edges|lens)",
      "bubble (?:lens|look)"
    ],
    "goals": [
      "skate video",
      "90s music video"
    ],
    "add": "fisheye lens",
    "demo": "<div class=\"lens fish\"><svg viewBox=\"0 0 100 100\"><circle cx=\"50\" cy=\"50\" r=\"46\"/><path d=\"M20 10Q4 50 20 90M35 5Q26 50 35 95M50 4V96M65 5Q74 50 65 95M80 10Q96 50 80 90M10 20Q50 4 90 20M5 35Q50 26 95 35M4 50H96M5 65Q50 74 95 65M10 80Q50 96 90 80\"/></svg><span class=\"tag\">8mm</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Fisheye%20lens%20camera%20lens%20explained"
  },
  {
    "id": "anamorphic",
    "name": "Anamorphic flare",
    "cat": "Lenses and equipment",
    "desc": "Anamorphic lenses give a wide 2.39:1 frame and long horizontal streaks of light.",
    "aliases": [
      "anamorphic lens",
      "lens flare streak",
      "scope"
    ],
    "tools": [
      "Anamorphic lens",
      "After Effects Optical Flares",
      "Unreal"
    ],
    "snippet": "Anamorphic look: 2.39:1 frame with long blue horizontal flares.",
    "swap": "with anamorphic flares",
    "cues": [
      "blue (?:streaks?|flares?)",
      "long lens flares?"
    ],
    "goals": [
      "(?:cinematic|blockbuster|sci-?fi) look",
      "look (?:cinematic|like a movie)"
    ],
    "add": "anamorphic lens, 2.39:1 with streak flares",
    "demo": "<div class=\"lens ana\"><b class=\"dot\"></b><b class=\"streak\"></b><span class=\"tag\">2.39:1</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Anamorphic%20flare%20camera%20lens%20explained"
  },
  {
    "id": "tiltshift",
    "name": "Tilt-shift",
    "cat": "Lenses and equipment",
    "desc": "A tilted focus plane blurs the top and bottom of a wide scene so it looks like a miniature model.",
    "aliases": [
      "miniature effect",
      "tilt shift lens",
      "fake miniature"
    ],
    "tools": [
      "Tilt-shift lens",
      "After Effects",
      "Photoshop"
    ],
    "snippet": "Tilt-shift effect over the city so the cars look like toys.",
    "swap": "with a tilt-shift miniature look",
    "cues": [
      "blurr?y top and bottom"
    ],
    "goals": [
      "look like (?:a )?(?:miniature|toy|model)",
      "tiny world"
    ],
    "add": "tilt-shift miniature effect",
    "demo": "<div class=\"lens tilt\"><div class=\"blocks\"></div><b class=\"car c1\"></b><b class=\"car c2\"></b><i class=\"haze t\"></i><i class=\"haze b\"></i></div>",
    "learn": "https://www.youtube.com/results?search_query=Tilt-shift%20camera%20lens%20explained"
  },
  {
    "id": "macro",
    "name": "Macro shot",
    "cat": "Lenses and equipment",
    "desc": "A macro lens focuses extremely close, making tiny things like a water drop fill the frame.",
    "aliases": [
      "macro lens",
      "1:1 macro",
      "extreme macro"
    ],
    "tools": [
      "Macro lens",
      "Probe lens",
      "Blender"
    ],
    "snippet": "Macro shot of a single water drop sliding down the leaf.",
    "swap": "in a macro shot",
    "cues": [
      "super close (?:to|on) (?:a )?(?:small|tiny)",
      "tiny details"
    ],
    "goals": [
      "show (?:the )?(?:texture|tiny detail)"
    ],
    "add": "macro lens",
    "demo": "<div class=\"lens macro\"><b class=\"leaf\"></b><b class=\"drop\"></b><span class=\"tag\">1:1 macro</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Macro%20shot%20camera%20lens%20explained"
  },
  {
    "id": "thirds",
    "name": "Rule of thirds",
    "cat": "Composition",
    "desc": "Place the subject on the lines or crossings of a 3 by 3 grid instead of dead center.",
    "aliases": [
      "thirds",
      "off-center framing"
    ],
    "tools": [
      "Camera grid",
      "Figma",
      "Photoshop"
    ],
    "snippet": "Compose on the rule of thirds with the subject on the right third.",
    "swap": "framed on the rule of thirds",
    "cues": [
      "off to the side",
      "not (?:in the )?cent(?:er|re)d?"
    ],
    "goals": [
      "feel (?:balanced|natural)"
    ],
    "add": "rule-of-thirds framing",
    "demo": "<div class=\"comp thirds\"><i class=\"g\"></i><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Rule%20of%20thirds%20composition%20explained"
  },
  {
    "id": "leading",
    "name": "Leading lines",
    "cat": "Composition",
    "desc": "Lines in the scene, such as roads or rails, point the viewer's eye toward the subject.",
    "aliases": [
      "lead-in lines",
      "converging lines"
    ],
    "tools": [
      "Camera",
      "Blender",
      "Illustration"
    ],
    "snippet": "Use the road as leading lines that pull the eye to the figure on the horizon.",
    "swap": "with leading lines toward it",
    "cues": [
      "lines pointing (?:to|at)"
    ],
    "goals": [
      "(?:lead|draw|guide) (?:the )?eye",
      "draw attention to"
    ],
    "add": "leading lines",
    "demo": "<div class=\"comp lead\"><svg viewBox=\"0 0 160 100\" preserveAspectRatio=\"none\"><path d=\"M10 100L76 40M150 100L84 40M45 100L79 40M115 100L81 40\"/></svg><div class=\"fig tiny\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Leading%20lines%20composition%20explained"
  },
  {
    "id": "symmetry",
    "name": "Symmetrical framing",
    "cat": "Composition",
    "desc": "The frame mirrors left and right around a center line, feeling orderly or uncanny.",
    "aliases": [
      "symmetry",
      "center framing",
      "one-point perspective"
    ],
    "tools": [
      "Camera",
      "Blender",
      "Figma"
    ],
    "snippet": "Perfectly symmetrical one-point framing down the hallway.",
    "swap": "in symmetrical framing",
    "cues": [
      "perfectly cent(?:er|re)d",
      "mirrored"
    ],
    "goals": [
      "wes anderson",
      "feel (?:orderly|perfect|uncanny)"
    ],
    "add": "symmetrical one-point framing",
    "demo": "<div class=\"comp sym\"><b class=\"col l\"></b><b class=\"col r\"></b><b class=\"door\"></b><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Symmetrical%20framing%20composition%20explained"
  },
  {
    "id": "negative",
    "name": "Negative space",
    "cat": "Composition",
    "desc": "A small subject surrounded by large empty areas, suggesting isolation or calm.",
    "aliases": [
      "empty space",
      "white space"
    ],
    "tools": [
      "Camera",
      "Figma",
      "Illustration"
    ],
    "snippet": "Lots of negative space: a tiny figure in the corner of an empty snowfield.",
    "swap": "surrounded by negative space",
    "cues": [
      "lots of empty space"
    ],
    "goals": [
      "feel (?:lonely|alone|isolated|empty|calm|peaceful)",
      "loneliness"
    ],
    "add": "heavy negative space",
    "demo": "<div class=\"comp neg\"><div class=\"fig tiny\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Negative%20space%20composition%20explained"
  },
  {
    "id": "framewithin",
    "name": "Frame within a frame",
    "cat": "Composition",
    "desc": "A doorway, window or arch frames the subject inside the shot.",
    "aliases": [
      "natural frame",
      "double framing"
    ],
    "tools": [
      "Camera",
      "Blender",
      "Illustration"
    ],
    "snippet": "Frame the character through the doorway, a frame within a frame.",
    "swap": "framed within a doorway",
    "cues": [
      "through a (?:window|doorway|door|gap)"
    ],
    "goals": [
      "feel (?:trapped|watched|boxed in)",
      "peeking"
    ],
    "add": "frame within a frame",
    "demo": "<div class=\"comp fwf\"><div class=\"win\"><div class=\"fig walk\"><i></i></div></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Frame%20within%20a%20frame%20composition%20explained"
  },
  {
    "id": "silhouette",
    "name": "Silhouette",
    "cat": "Composition",
    "desc": "The subject is a dark shape against a bright background, reading by outline alone.",
    "aliases": [
      "backlit",
      "contre-jour"
    ],
    "tools": [
      "Camera",
      "Lighting",
      "Illustration"
    ],
    "snippet": "Silhouette the figure against the setting sun.",
    "swap": "in silhouette",
    "cues": [
      "only (?:the )?outline",
      "dark shape against"
    ],
    "goals": [
      "(?:feel |look )?mysterious",
      "dramatic backlight"
    ],
    "add": "backlit silhouette",
    "demo": "<div class=\"comp sil\"><b class=\"sun\"></b><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Silhouette%20composition%20explained"
  },
  {
    "id": "hitflash",
    "name": "Hit flash",
    "cat": "Game animation",
    "desc": "The struck target flashes pure white (or red) for a frame or two so the hit registers instantly.",
    "aliases": [
      "white flash",
      "damage flash",
      "hurt flash"
    ],
    "tools": [
      "Unity shader",
      "Unreal material",
      "Godot",
      "After Effects"
    ],
    "snippet": "Flash the enemy pure white for 2 frames on every hit.",
    "swap": "flashes white on hit",
    "cues": [
      "flashes? (?:white|red) when (?:hit|it gets hit)",
      "blinks? when (?:hit|damaged)"
    ],
    "goals": [
      "(?:show|know) (?:it|they|the enemy) (?:got|was|were) hit"
    ],
    "add": "hit flash",
    "demo": "<div class=\"hf\"><b></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Hit%20flash%20game%20animation%20explained"
  },
  {
    "id": "debris",
    "name": "Impact debris",
    "cat": "Game animation",
    "desc": "Fragments, sparks and dust burst out from the point of contact, then fall or fade.",
    "aliases": [
      "hit particles",
      "fragments",
      "sparks",
      "impact VFX"
    ],
    "tools": [
      "Unity VFX Graph",
      "Unreal Niagara",
      "After Effects Particular"
    ],
    "snippet": "Burst sparks and small fragments from the contact point, with a quick dust puff.",
    "swap": "bursts into debris",
    "cues": [
      "pieces fly(?:ing)? (?:off|out|everywhere)",
      "breaks? into pieces",
      "sparks fly"
    ],
    "goals": [
      "feel (?:destructive|explosive)"
    ],
    "add": "impact debris and sparks",
    "demo": "<div class=\"db\"><i style=\"--dx:-60px;--dy:-40px;--r:0deg\"></i><i style=\"--dx:-30px;--dy:-60px;--r:47deg\"></i><i style=\"--dx:0px;--dy:-70px;--r:94deg\"></i><i style=\"--dx:34px;--dy:-58px;--r:141deg\"></i><i style=\"--dx:62px;--dy:-36px;--r:188deg\"></i><i style=\"--dx:-50px;--dy:10px;--r:235deg\"></i><i style=\"--dx:52px;--dy:14px;--r:282deg\"></i><i style=\"--dx:-16px;--dy:-30px;--r:329deg\"></i><i style=\"--dx:20px;--dy:-34px;--r:376deg\"></i><b></b></div>",
    "learn": "https://www.youtube.com/results?search_query=Impact%20debris%20game%20animation%20explained"
  },
  {
    "id": "knockback",
    "name": "Knockback",
    "cat": "Game animation",
    "desc": "The target is shoved back by the force of the hit, fast at first, then sliding to a stop.",
    "aliases": [
      "pushback",
      "recoil",
      "stagger"
    ],
    "tools": [
      "Unity",
      "Unreal",
      "Godot",
      "Spine"
    ],
    "snippet": "Knock the enemy back about one body length with a sharp ease-out and a dust trail.",
    "swap": "gets knocked back",
    "cues": [
      "(?:flies|gets pushed|gets thrown) back",
      "pushed backwards?"
    ],
    "goals": [
      "feel (?:forceful|strong)"
    ],
    "add": "knockback",
    "demo": "<div class=\"kb\"><b class=\"p\"></b><b class=\"t\"></b><u></u></div>",
    "learn": "https://www.youtube.com/results?search_query=Knockback%20game%20animation%20explained"
  },
  {
    "id": "dmgnum",
    "name": "Damage numbers",
    "cat": "Game animation",
    "desc": "Hit points pop up from the target with a bounce, rise and fade; critical hits are bigger and brighter.",
    "aliases": [
      "hit numbers",
      "floating combat text",
      "crit popups",
      "hit points"
    ],
    "tools": [
      "Unity",
      "Unreal",
      "Godot"
    ],
    "snippet": "Pop floating damage numbers off each hit, with bigger yellow numbers for critical hits.",
    "swap": "with floating damage numbers",
    "cues": [
      "numbers (?:pop|fly) (?:up|out)",
      "show(?:s)? the damage"
    ],
    "goals": [
      "feel (?:rewarding|satisfying)"
    ],
    "add": "floating damage numbers",
    "demo": "<div class=\"dn\"><b class=\"t\"></b><span class=\"n1\">128</span><span class=\"n2\">CRIT 342</span></div>",
    "learn": "https://www.youtube.com/results?search_query=Damage%20numbers%20game%20animation%20explained"
  },
  {
    "id": "impactframe",
    "name": "Impact frame",
    "cat": "Illustration",
    "desc": "One or two frames of inverted, high-contrast art at the moment of impact, common in anime fights.",
    "aliases": [
      "impact frames",
      "flash frame",
      "inverted frame"
    ],
    "tools": [
      "After Effects",
      "Toon Boom",
      "Procreate Dreams"
    ],
    "snippet": "Cut in two black-and-white impact frames at the moment the punch lands.",
    "swap": "with impact frames",
    "cues": [
      "screen (?:flashes|goes) (?:black and white|white)",
      "anime (?:hit|punch) flash"
    ],
    "goals": [
      "anime (?:fight|style|feel)"
    ],
    "add": "anime impact frames",
    "demo": "<div class=\"if\"><div class=\"sc\"><div class=\"fig\"><i></i></div></div><div class=\"inv\"><div class=\"fig\"><i></i></div></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Impact%20frame%20illustration%20animation%20explained"
  },
  {
    "id": "crashzoom",
    "name": "Crash zoom",
    "cat": "Camera and shots",
    "desc": "A very fast zoom or push-in on the subject that punctuates a beat.",
    "aliases": [
      "snap zoom",
      "punch-in",
      "smash zoom"
    ],
    "tools": [
      "Camera zoom lens",
      "Premiere Pro",
      "After Effects"
    ],
    "snippet": "Crash zoom into the face on the reaction.",
    "swap": "with a crash zoom",
    "cues": [
      "zooms? in (?:really |super |very )?fast",
      "quick zoom"
    ],
    "goals": [
      "punctuate",
      "for emphasis",
      "dramatic beat"
    ],
    "add": "crash zoom",
    "demo": "<div class=\"cz\"><div class=\"sc\"><div class=\"fig\"><i></i></div></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Crash%20zoom%20cinematography%20explained"
  },
  {
    "id": "speedlines",
    "name": "Speed lines",
    "cat": "Illustration",
    "desc": "Streaks behind or around a moving subject that show direction and speed, manga style.",
    "aliases": [
      "action lines",
      "motion lines",
      "zip lines"
    ],
    "tools": [
      "Illustration",
      "After Effects",
      "Procreate Dreams"
    ],
    "snippet": "Add manga-style speed lines streaking past the character as they dash.",
    "swap": "with speed lines",
    "cues": [
      "lines (?:behind|streaking) (?:it|them|past)",
      "whoosh lines"
    ],
    "goals": [
      "feel (?:fast|quick|speedy)",
      "sense of speed"
    ],
    "add": "speed lines",
    "demo": "<div class=\"sl\"><i style=\"top:12%;--d:0.00s;--w:40%\"></i><i style=\"top:24%;--d:0.13s;--w:77%\"></i><i style=\"top:38%;--d:0.26s;--w:64%\"></i><i style=\"top:52%;--d:0.39s;--w:51%\"></i><i style=\"top:66%;--d:0.52s;--w:88%\"></i><i style=\"top:80%;--d:0.65s;--w:75%\"></i><i style=\"top:90%;--d:0.78s;--w:62%\"></i><div class=\"fig\"><i></i></div></div>",
    "learn": "https://www.youtube.com/results?search_query=Speed%20lines%20illustration%20animation%20explained"
  }
];
