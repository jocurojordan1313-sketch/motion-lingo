// Generated from the prototype, then edited by hand. Keep ids stable: other apps refer to them.
import type { Triggers } from './types.ts';

export const triggers: Triggers = {
  "media": {
    "game": [
      "game(?:play)?",
      "player",
      "enem(?:y|ies)",
      "boss",
      "combat",
      "level",
      "sprite",
      "unity",
      "unreal",
      "roblox",
      "godot",
      "npc",
      "rpg",
      "platformer",
      "fighting game",
      "controller",
      "hp"
    ],
    "video": [
      "video",
      "film",
      "movie",
      "shot",
      "scene",
      "edit(?:ing)?",
      "footage",
      "trailer",
      "music video",
      "reel",
      "tiktok",
      "youtube",
      "commercial",
      "ad",
      "documentary",
      "vlog",
      "premiere",
      "cinematic",
      "clip",
      "camera",
      "lens",
      "angle"
    ],
    "ui": [
      "website",
      "site",
      "web",
      "app",
      "ui",
      "ux",
      "button",
      "page",
      "landing",
      "menu",
      "hover",
      "dashboard",
      "interface",
      "figma",
      "onboarding",
      "toggle"
    ],
    "illustration": [
      "illustration",
      "drawing",
      "comic",
      "manga",
      "anime",
      "cartoon",
      "sketch",
      "frame[- ]by[- ]frame",
      "hand[- ]drawn",
      "procreate",
      "poster"
    ]
  },
  "catMedium": {
    "Web & UI motion": [
      "ui",
      "video"
    ],
    "Animation principles": null,
    "Editing transitions": [
      "video"
    ],
    "Kinetic type": [
      "video",
      "ui"
    ],
    "Illustration": [
      "illustration",
      "game",
      "video"
    ],
    "Game animation": [
      "game"
    ],
    "Camera and shots": [
      "video"
    ],
    "Lenses and equipment": [
      "video"
    ],
    "Composition": [
      "video",
      "illustration"
    ],
    "Lighting": [
      "video",
      "illustration",
      "game"
    ],
    "Color and grade": [
      "video",
      "illustration"
    ],
    "VFX and compositing": [
      "video",
      "game"
    ],
    "Sound effects": [
      "video",
      "game",
      "ui"
    ],
    "Music and rhythm": [
      "video",
      "game"
    ]
  },
  "terms": {
    "parallax": {
      "pairs": [
        [
          [
            "background",
            "layers?",
            "foreground"
          ],
          [
            "slower",
            "different speeds?",
            "depth"
          ]
        ]
      ],
      "ctx": [
        "scroll(?:ing)?",
        "landing",
        "layers"
      ]
    },
    "stagger": {
      "pairs": [
        [
          [
            "items?",
            "cards?",
            "letters?",
            "words?",
            "icons?",
            "elements?",
            "buttons?"
          ],
          [
            "one after",
            "in turn",
            "cascade",
            "after each other",
            "one by one"
          ]
        ]
      ],
      "ctx": [
        "list",
        "menu",
        "cards",
        "grid"
      ]
    },
    "skeleton": {
      "pairs": [
        [
          [
            "loading",
            "loads"
          ],
          [
            "placeholders?",
            "gr[ae]y",
            "shimmer",
            "boxes"
          ]
        ]
      ],
      "ctx": [
        "feed",
        "app"
      ]
    },
    "marquee": {
      "pairs": [
        [
          [
            "text",
            "logos?",
            "words?",
            "banner"
          ],
          [
            "loops?",
            "looping",
            "forever",
            "endless(?:ly)?"
          ]
        ]
      ],
      "ctx": [
        "banner",
        "header"
      ]
    },
    "morph": {
      "pairs": [
        [
          [
            "shapes?",
            "icons?",
            "buttons?",
            "blobs?",
            "circles?|squares?|triangles?|stars?|hearts?|dots?",
            "logo"
          ],
          [
            "turns? into",
            "transforms?",
            "changes? into",
            "becomes?"
          ]
        ]
      ],
      "ctx": [
        "icon",
        "logo"
      ]
    },
    "squash": {
      "pairs": [
        [
          [
            "ball",
            "character",
            "jelly",
            "blob",
            "slime"
          ],
          [
            "lands?",
            "hits the ground",
            "jumps?",
            "bounces?"
          ]
        ]
      ],
      "ctx": [
        "cartoon",
        "cute",
        "playful"
      ],
      "not": [
        "email",
        "bounce rate",
        "audio",
        "bounce (?:the )?(?:track|mix)"
      ]
    },
    "anticipation": {
      "pairs": [
        [
          [
            "before"
          ],
          [
            "jumps?",
            "punch(?:es)?",
            "throws?",
            "swings?",
            "attacks?",
            "dash(?:es)?",
            "leaps?"
          ]
        ]
      ],
      "ctx": [
        "character",
        "attack",
        "jump"
      ]
    },
    "easing": {
      "pairs": [
        [
          [
            "smooth(?:er|ly)?",
            "natural",
            "gradual(?:ly)?",
            "gentle"
          ],
          [
            "stops?",
            "starts?",
            "slows?",
            "speeds?",
            "movement"
          ]
        ]
      ],
      "ctx": [
        "transition",
        "animation"
      ]
    },
    "overshoot": {
      "pairs": [
        [
          [
            "pops?",
            "springs?",
            "bounces?",
            "snaps?"
          ],
          [
            "into place",
            "back",
            "settles?"
          ]
        ]
      ],
      "ctx": [
        "button",
        "icon",
        "toggle",
        "modal"
      ]
    },
    "followthrough": {
      "pairs": [
        [
          [
            "hair",
            "cape",
            "tail",
            "cloth",
            "ears?",
            "skirt",
            "scarf",
            "coat"
          ],
          [
            "keeps? moving",
            "swings?",
            "flows?",
            "lags?",
            "follows?",
            "flutters?"
          ]
        ]
      ],
      "ctx": [
        "character",
        "run(?:s|ning)?"
      ]
    },
    "dissolve": {
      "pairs": [
        [
          [
            "scenes?",
            "shots?",
            "images?",
            "clips?"
          ],
          [
            "fades?",
            "blends?",
            "melts?"
          ]
        ]
      ],
      "ctx": [
        "memory",
        "montage"
      ],
      "not": [
        "music",
        "audio",
        "song",
        "volume"
      ]
    },
    "wipe": {
      "pairs": [
        [
          [
            "next (?:scene|shot)",
            "scene",
            "shot"
          ],
          [
            "slides? in",
            "pushes? (?:in|across)",
            "sweeps? across"
          ]
        ]
      ],
      "ctx": [
        "retro",
        "star wars"
      ]
    },
    "iris": {
      "pairs": [
        [
          [
            "circle",
            "hole",
            "spotlight"
          ],
          [
            "closes?",
            "opens?",
            "shrinks?",
            "ending"
          ]
        ]
      ],
      "ctx": [
        "cartoon",
        "retro",
        "the end"
      ]
    },
    "whip": {
      "pairs": [
        [
          [
            "camera"
          ],
          [
            "spins?",
            "whips?",
            "swings? fast",
            "fast turn",
            "turns? fast"
          ]
        ]
      ],
      "ctx": [
        "transition",
        "energy"
      ]
    },
    "glitch": {
      "pairs": [
        [
          [
            "distorted",
            "broken",
            "corrupted",
            "vhs",
            "rgb",
            "pixelated"
          ],
          [
            "screen",
            "video",
            "image",
            "text",
            "logo"
          ]
        ]
      ],
      "ctx": [
        "tech",
        "cyber(?:punk)?",
        "hacker",
        "horror"
      ]
    },
    "typewriter": {
      "pairs": [
        [
          [
            "text",
            "letters?",
            "words?",
            "message",
            "code"
          ],
          [
            "appears? one",
            "typed",
            "types? (?:itself|out)"
          ]
        ]
      ],
      "ctx": [
        "terminal",
        "computer",
        "message"
      ]
    },
    "kinetic": {
      "pairs": [
        [
          [
            "words?",
            "text",
            "lyrics",
            "captions?",
            "titles?"
          ],
          [
            "moves?",
            "animates?",
            "dances?",
            "to the (?:beat|music)"
          ]
        ]
      ],
      "ctx": [
        "music",
        "lyric",
        "promo",
        "reel",
        "podcast"
      ]
    },
    "maskreveal": {
      "pairs": [
        [
          [
            "text",
            "title",
            "words?",
            "logo",
            "headline"
          ],
          [
            "slides? up",
            "rises?",
            "revealed",
            "appears? from behind"
          ]
        ]
      ],
      "ctx": [
        "intro",
        "title card"
      ]
    },
    "lineboil": {
      "pairs": [
        [
          [
            "lines?",
            "outlines?",
            "drawing"
          ],
          [
            "wobbles?",
            "jitters?",
            "alive",
            "shaky",
            "vibrates?"
          ]
        ]
      ],
      "ctx": [
        "hand[- ]drawn",
        "sketch",
        "doodle"
      ]
    },
    "drawon": {
      "pairs": [
        [
          [
            "line",
            "logo",
            "signature",
            "path",
            "route",
            "outline"
          ],
          [
            "draws? (?:on|itself|in)",
            "being drawn",
            "traced",
            "writes? (?:on|itself)"
          ]
        ]
      ],
      "ctx": [
        "map",
        "logo"
      ]
    },
    "shake": {
      "pairs": [
        [
          [
            "screen",
            "camera",
            "ground",
            "world",
            "everything"
          ],
          [
            "shakes?",
            "trembles?",
            "rattles?",
            "vibrates?"
          ]
        ]
      ],
      "ctx": [
        "explosion",
        "impact",
        "hit",
        "earthquake",
        "boss"
      ]
    },
    "hitstop": {
      "pairs": [
        [
          [
            "freezes?",
            "pauses?",
            "stops?",
            "frozen"
          ],
          [
            "hits?",
            "impact",
            "contact",
            "punch(?:es)?",
            "strikes?"
          ]
        ]
      ],
      "ctx": [
        "combat",
        "fight",
        "attack",
        "sword"
      ]
    },
    "idle": {
      "pairs": [
        [
          [
            "character",
            "player",
            "hero"
          ],
          [
            "standing",
            "waiting",
            "not moving",
            "doing nothing"
          ]
        ]
      ],
      "ctx": [
        "menu",
        "character select"
      ]
    },
    "smear": {
      "pairs": [
        [
          [
            "fast",
            "quick"
          ],
          [
            "swings?",
            "punch(?:es)?",
            "kicks?",
            "swipes?",
            "slash(?:es)?",
            "stretch(?:es)?"
          ]
        ]
      ],
      "ctx": [
        "cartoon",
        "anime",
        "attack"
      ]
    },
    "arcs": {
      "pairs": [
        [
          [
            "arms?",
            "swings?",
            "jumps?",
            "throws?",
            "path",
            "motion"
          ],
          [
            "curved?",
            "arcs?",
            "arcing",
            "round(?:ed)?"
          ]
        ]
      ],
      "ctx": [
        "character"
      ]
    },
    "spacing": {
      "pairs": [
        [
          [
            "moves?",
            "movement",
            "animation",
            "motion"
          ],
          [
            "mechanical",
            "robotic",
            "lifeless",
            "floaty",
            "stiff",
            "unnatural"
          ]
        ]
      ],
      "ctx": [
        "character",
        "walk"
      ]
    },
    "twos": {
      "pairs": [
        [
          [
            "frame ?rate",
            "frames"
          ],
          [
            "choppy",
            "lower",
            "anime",
            "12"
          ]
        ]
      ],
      "ctx": [
        "anime",
        "hand[- ]drawn",
        "spider-?verse"
      ]
    },
    "matchcut": {
      "pairs": [
        [
          [
            "transition",
            "cuts?"
          ],
          [
            "same shape",
            "similar",
            "matches?",
            "mirrors?"
          ]
        ]
      ],
      "ctx": [
        "montage",
        "time"
      ]
    },
    "jumpcut": {
      "pairs": [
        [
          [
            "cuts?",
            "cutting"
          ],
          [
            "skips?",
            "jumps?",
            "quick",
            "choppy"
          ]
        ]
      ],
      "ctx": [
        "vlog",
        "youtube",
        "talking head"
      ]
    },
    "jlcut": {
      "pairs": [
        [
          [
            "audio",
            "sound",
            "dialogue",
            "voice"
          ],
          [
            "before the (?:cut|shot)",
            "carries? over",
            "continues? (?:into|over)",
            "early"
          ]
        ]
      ],
      "ctx": [
        "interview",
        "conversation"
      ]
    },
    "smashcut": {
      "pairs": [
        [
          [
            "cuts?"
          ],
          [
            "sudden(?:ly)?",
            "abrupt(?:ly)?",
            "immediately",
            "hard"
          ]
        ]
      ],
      "ctx": [
        "comedy",
        "scream",
        "silence"
      ]
    },
    "hero": {
      "pairs": [
        [
          [
            "shot",
            "camera",
            "angle"
          ],
          [
            "below",
            "low",
            "looking up",
            "upwards?"
          ]
        ]
      ],
      "ctx": [
        "hero",
        "villain",
        "boss",
        "power(?:ful)?"
      ]
    },
    "highangle": {
      "pairs": [
        [
          [
            "shot",
            "camera",
            "angle"
          ],
          [
            "above",
            "looking down",
            "high"
          ]
        ]
      ],
      "ctx": [
        "weak",
        "small",
        "defeat"
      ],
      "not": [
        "straight down",
        "overhead",
        "top[- ]down"
      ]
    },
    "dutch": {
      "pairs": [
        [
          [
            "camera",
            "shot",
            "frame",
            "horizon"
          ],
          [
            "tilted",
            "tilts?",
            "angled",
            "crooked",
            "slanted"
          ]
        ]
      ],
      "ctx": [
        "tense",
        "horror",
        "thriller"
      ]
    },
    "establishing": {
      "pairs": [
        [
          [
            "shot",
            "opening",
            "start"
          ],
          [
            "wide",
            "whole (?:city|place|area)",
            "skyline",
            "overview"
          ]
        ]
      ],
      "ctx": [
        "city",
        "location",
        "opening"
      ]
    },
    "ecu": {
      "pairs": [
        [
          [
            "close(?: ?up)?",
            "tight"
          ],
          [
            "eyes?",
            "lips",
            "mouth",
            "sweat",
            "tears?"
          ]
        ]
      ],
      "ctx": [
        "emotion",
        "tense"
      ]
    },
    "ots": {
      "pairs": [
        [
          [
            "shoulder"
          ],
          [
            "behind",
            "over",
            "looking past"
          ]
        ]
      ],
      "ctx": [
        "dialogue",
        "conversation",
        "interview"
      ]
    },
    "birdseye": {
      "pairs": [
        [
          [
            "camera",
            "shot",
            "view"
          ],
          [
            "overhead",
            "from the sky",
            "above",
            "top"
          ]
        ]
      ],
      "ctx": [
        "map",
        "city",
        "pattern"
      ]
    },
    "dollyzoom": {
      "pairs": [
        [
          [
            "background",
            "room",
            "hallway",
            "world"
          ],
          [
            "stretch(?:es)?",
            "warps?",
            "pulls? away",
            "closes? in"
          ]
        ]
      ],
      "ctx": [
        "vertigo",
        "shock",
        "realization"
      ]
    },
    "rackfocus": {
      "pairs": [
        [
          [
            "focus"
          ],
          [
            "shifts?",
            "changes?",
            "pulls?",
            "moves?",
            "switches?"
          ]
        ]
      ],
      "ctx": [
        "reveal",
        "foreground"
      ]
    },
    "tracking": {
      "pairs": [
        [
          [
            "camera",
            "shot"
          ],
          [
            "follows?",
            "alongside",
            "behind (?:him|her|them)",
            "with (?:him|her|them)"
          ]
        ]
      ],
      "ctx": [
        "chase",
        "running",
        "walk"
      ]
    },
    "handheld": {
      "pairs": [
        [
          [
            "camera",
            "footage",
            "shot"
          ],
          [
            "shaky",
            "handheld",
            "wobbly",
            "unsteady",
            "raw"
          ]
        ]
      ],
      "ctx": [
        "documentary",
        "war",
        "chase"
      ]
    },
    "wide": {
      "pairs": [
        [
          [
            "wide",
            "fit",
            "whole"
          ],
          [
            "room",
            "lens",
            "everything",
            "scene"
          ]
        ]
      ],
      "ctx": [
        "interior",
        "room"
      ]
    },
    "tele": {
      "pairs": [
        [
          [
            "far away",
            "distance",
            "zoomed"
          ],
          [
            "flat(?:ter)?",
            "compress(?:ed)?",
            "close together",
            "huge"
          ]
        ]
      ],
      "ctx": [
        "crowd",
        "sun",
        "moon"
      ]
    },
    "dof": {
      "pairs": [
        [
          [
            "background"
          ],
          [
            "blur(?:ry|red)?",
            "soft",
            "out of focus",
            "bokeh"
          ]
        ]
      ],
      "ctx": [
        "portrait",
        "product"
      ]
    },
    "fisheye": {
      "pairs": [
        [
          [
            "lens",
            "image",
            "shot"
          ],
          [
            "curved",
            "bulging",
            "distorted",
            "round"
          ]
        ]
      ],
      "ctx": [
        "skate",
        "music video",
        "90s"
      ]
    },
    "anamorphic": {
      "pairs": [
        [
          [
            "lens",
            "light",
            "flares?"
          ],
          [
            "streaks?",
            "horizontal",
            "blue",
            "cinematic"
          ]
        ]
      ],
      "ctx": [
        "sci-?fi",
        "night",
        "neon"
      ]
    },
    "tiltshift": {
      "pairs": [
        [
          [
            "looks?",
            "city",
            "people",
            "cars"
          ],
          [
            "tiny",
            "toy",
            "miniature"
          ]
        ]
      ],
      "ctx": [
        "timelapse",
        "city"
      ]
    },
    "macro": {
      "pairs": [
        [
          [
            "close",
            "details?",
            "detailed"
          ],
          [
            "tiny",
            "small",
            "insects?",
            "texture",
            "drops?"
          ]
        ]
      ],
      "ctx": [
        "product",
        "food",
        "nature"
      ]
    },
    "thirds": {
      "pairs": [
        [
          [
            "subject",
            "person",
            "horizon"
          ],
          [
            "side",
            "off[- ]cent(?:er|re)",
            "corner"
          ]
        ]
      ],
      "ctx": [
        "portrait",
        "landscape"
      ]
    },
    "leading": {
      "pairs": [
        [
          [
            "lines?",
            "road",
            "path",
            "rails",
            "hallway",
            "fence"
          ],
          [
            "leads?",
            "points?",
            "draws?",
            "guides?"
          ]
        ]
      ],
      "ctx": [
        "landscape",
        "architecture"
      ]
    },
    "symmetry": {
      "pairs": [
        [
          [
            "frame",
            "shot",
            "composition"
          ],
          [
            "symmetrical",
            "balanced",
            "cent(?:er|re)d",
            "mirrored"
          ]
        ]
      ],
      "ctx": [
        "architecture",
        "hallway"
      ]
    },
    "negative": {
      "pairs": [
        [
          [
            "empty",
            "space",
            "emptiness"
          ],
          [
            "around",
            "frame",
            "alone",
            "lots of"
          ]
        ]
      ],
      "ctx": [
        "lonely",
        "minimal",
        "calm"
      ]
    },
    "framewithin": {
      "pairs": [
        [
          [
            "through",
            "framed by"
          ],
          [
            "windows?",
            "doorways?",
            "doors?",
            "arch",
            "mirror"
          ]
        ]
      ],
      "ctx": [
        "watching",
        "spy",
        "trapped"
      ]
    },
    "silhouette": {
      "pairs": [
        [
          [
            "dark",
            "black",
            "shadow"
          ],
          [
            "shape",
            "figure",
            "outline",
            "against (?:the )?(?:sky|light|sun)"
          ]
        ]
      ],
      "ctx": [
        "sunset",
        "mystery",
        "backlit"
      ]
    },
    "hitflash": {
      "pairs": [
        [
          [
            "flash(?:es)?",
            "blinks?",
            "turns? (?:white|red)"
          ],
          [
            "hit",
            "damage[ds]?",
            "struck"
          ]
        ]
      ],
      "ctx": [
        "enemy",
        "combat"
      ]
    },
    "debris": {
      "pairs": [
        [
          [
            "pieces",
            "rocks",
            "sparks",
            "dust",
            "chunks",
            "shards",
            "fragments",
            "glass"
          ],
          [
            "fly",
            "flies",
            "scatter",
            "burst",
            "breaks?",
            "everywhere"
          ]
        ]
      ],
      "ctx": [
        "explosion",
        "impact",
        "destruction"
      ]
    },
    "knockback": {
      "pairs": [
        [
          [
            "enemy",
            "target",
            "character",
            "player",
            "opponent"
          ],
          [
            "flies? back",
            "pushed",
            "knocked",
            "launched"
          ]
        ]
      ],
      "ctx": [
        "punch",
        "combat"
      ]
    },
    "dmgnum": {
      "pairs": [
        [
          [
            "numbers?",
            "damage"
          ],
          [
            "pops?",
            "floats?",
            "fly",
            "appears?",
            "shows?"
          ]
        ]
      ],
      "ctx": [
        "rpg",
        "enemy",
        "crit(?:ical)?"
      ]
    },
    "impactframe": {
      "pairs": [
        [
          [
            "frame",
            "screen",
            "flash"
          ],
          [
            "inverted",
            "black and white",
            "negative",
            "anime"
          ]
        ]
      ],
      "ctx": [
        "anime",
        "fight",
        "punch"
      ]
    },
    "crashzoom": {
      "pairs": [
        [
          [
            "zoom(?:s)?"
          ],
          [
            "sudden(?:ly)?",
            "quick",
            "fast",
            "snap",
            "crash"
          ]
        ]
      ],
      "ctx": [
        "comedy",
        "reaction",
        "reality"
      ]
    },
    "speedlines": {
      "pairs": [
        [
          [
            "lines"
          ],
          [
            "speed",
            "motion",
            "streak(?:s|ing)?",
            "whoosh",
            "fast"
          ]
        ]
      ],
      "ctx": [
        "anime",
        "manga",
        "race"
      ]
    }
  }
};
