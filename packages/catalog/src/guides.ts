// Generated from the prototype, then edited by hand. Keep ids stable: other apps refer to them.
import type { Area, Guide, Strength } from './types.ts';

export const guides: Guide[] = [
  {
    "id": "bold",
    "word": "bold",
    "cues": [
      "bold(?:er)?",
      "striking",
      "eye[- ]catching",
      "loud",
      "in your face"
    ],
    "options": [
      {
        "label": "Big and loud",
        "hint": "fills the frame, high contrast",
        "phrase": "big, loud and high-contrast",
        "terms": [
          "kinetic",
          "crashzoom",
          "maskreveal",
          "smashcut",
          "ecu"
        ]
      },
      {
        "label": "Confident and heroic",
        "hint": "powerful, looks up to the subject",
        "phrase": "confident and heroic",
        "terms": [
          "hero",
          "tracking",
          "anticipation",
          "maskreveal",
          "anamorphic"
        ]
      },
      {
        "label": "Fast and punchy",
        "hint": "hits hard, quick cuts",
        "phrase": "fast and punchy",
        "terms": [
          "hitstop",
          "shake",
          "whip",
          "jumpcut",
          "overshoot",
          "speedlines"
        ]
      },
      {
        "label": "Graphic and simple",
        "hint": "strong shapes, lots of space",
        "phrase": "graphic, with strong shapes and clean space",
        "terms": [
          "silhouette",
          "negative",
          "symmetry",
          "morph",
          "stagger"
        ]
      }
    ]
  },
  {
    "id": "cool",
    "word": "cool",
    "cues": [
      "cool(?:er)?",
      "awesome",
      "sick",
      "dope",
      "badass",
      "amazing"
    ],
    "options": [
      {
        "label": "Stylish and slick",
        "hint": "smooth, premium, confident",
        "phrase": "slick and stylish",
        "terms": [
          "easing",
          "stagger",
          "maskreveal",
          "dof",
          "matchcut"
        ]
      },
      {
        "label": "Edgy and raw",
        "hint": "gritty, handheld, rough cuts",
        "phrase": "edgy and raw",
        "terms": [
          "handheld",
          "jumpcut",
          "glitch",
          "dutch",
          "fisheye"
        ]
      },
      {
        "label": "Action-packed",
        "hint": "big hits, energy",
        "phrase": "action-packed",
        "terms": [
          "hitstop",
          "impactframe",
          "shake",
          "crashzoom",
          "smear",
          "speedlines"
        ]
      },
      {
        "label": "Mysterious",
        "hint": "holds back, reveals slowly",
        "phrase": "mysterious, revealing things slowly",
        "terms": [
          "silhouette",
          "rackfocus",
          "framewithin",
          "dissolve",
          "negative"
        ]
      }
    ]
  },
  {
    "id": "dynamic",
    "word": "dynamic",
    "cues": [
      "dynamic",
      "energetic",
      "lively",
      "exciting",
      "more energy",
      "pop(?:s|py)?"
    ],
    "options": [
      {
        "label": "Constant movement",
        "hint": "camera and elements never sit still",
        "phrase": "always moving",
        "terms": [
          "tracking",
          "parallax",
          "arcs",
          "followthrough",
          "whip"
        ]
      },
      {
        "label": "Snappy rhythm",
        "hint": "quick timing, cuts on the beat",
        "phrase": "snappy, cut to the beat",
        "terms": [
          "jumpcut",
          "kinetic",
          "overshoot",
          "crashzoom",
          "stagger"
        ]
      },
      {
        "label": "Bouncy and alive",
        "hint": "springy, playful motion",
        "phrase": "bouncy and alive",
        "terms": [
          "squash",
          "overshoot",
          "followthrough",
          "arcs",
          "lineboil"
        ]
      },
      {
        "label": "Big contrasts",
        "hint": "slow then sudden",
        "phrase": "built on contrast between slow and sudden moments",
        "terms": [
          "hitstop",
          "smashcut",
          "easing",
          "dollyzoom",
          "anticipation"
        ]
      }
    ]
  },
  {
    "id": "modern",
    "word": "modern",
    "cues": [
      "modern",
      "fresh",
      "trendy",
      "contemporary",
      "up to date",
      "current"
    ],
    "options": [
      {
        "label": "Clean tech",
        "hint": "precise, minimal, product-style",
        "phrase": "clean and tech-forward",
        "terms": [
          "easing",
          "stagger",
          "morph",
          "skeleton",
          "maskreveal"
        ]
      },
      {
        "label": "Social-first",
        "hint": "fast captions, punchy edits",
        "phrase": "social-first, with fast captions and punchy edits",
        "terms": [
          "kinetic",
          "jumpcut",
          "crashzoom",
          "whip",
          "typewriter"
        ]
      },
      {
        "label": "Editorial",
        "hint": "bold type, considered framing",
        "phrase": "editorial, with bold type and considered framing",
        "terms": [
          "maskreveal",
          "thirds",
          "negative",
          "symmetry",
          "matchcut"
        ]
      },
      {
        "label": "Handmade digital",
        "hint": "mixed media, imperfect lines",
        "phrase": "handmade, with imperfect drawn lines",
        "terms": [
          "lineboil",
          "drawon",
          "twos",
          "squash"
        ]
      }
    ]
  },
  {
    "id": "clean",
    "word": "clean",
    "cues": [
      "clean",
      "simple",
      "minimal(?:ist)?",
      "sleek",
      "not cluttered",
      "tidy"
    ],
    "options": [
      {
        "label": "Calm and spacious",
        "hint": "room to breathe",
        "phrase": "calm and spacious",
        "terms": [
          "negative",
          "easing",
          "dissolve",
          "thirds",
          "dof"
        ]
      },
      {
        "label": "Precise and orderly",
        "hint": "aligned, symmetrical, timed",
        "phrase": "precise and orderly",
        "terms": [
          "symmetry",
          "stagger",
          "easing",
          "birdseye",
          "matchcut"
        ]
      },
      {
        "label": "Premium product",
        "hint": "soft focus, slow reveals",
        "phrase": "premium, like a product film",
        "terms": [
          "dof",
          "macro",
          "rackfocus",
          "maskreveal",
          "easing"
        ]
      }
    ]
  },
  {
    "id": "fun",
    "word": "fun",
    "cues": [
      "fun(?:ny)?",
      "playful",
      "cute",
      "quirky",
      "silly",
      "goofy"
    ],
    "options": [
      {
        "label": "Cartoony bounce",
        "hint": "squishy, springy, exaggerated",
        "phrase": "cartoony and bouncy",
        "terms": [
          "squash",
          "overshoot",
          "anticipation",
          "followthrough",
          "iris"
        ]
      },
      {
        "label": "Comedic timing",
        "hint": "sudden cuts, zooms for jokes",
        "phrase": "comedic, with punchline timing",
        "terms": [
          "smashcut",
          "crashzoom",
          "jumpcut",
          "iris",
          "whip"
        ]
      },
      {
        "label": "Handmade charm",
        "hint": "wobbly lines, lower frame rate",
        "phrase": "charming and handmade",
        "terms": [
          "lineboil",
          "twos",
          "drawon",
          "arcs"
        ]
      },
      {
        "label": "Toy world",
        "hint": "tiny, miniature, colorful",
        "phrase": "like a tiny toy world",
        "terms": [
          "tiltshift",
          "birdseye",
          "macro",
          "squash"
        ]
      }
    ]
  },
  {
    "id": "epic",
    "word": "epic",
    "cues": [
      "epic",
      "grand",
      "massive",
      "huge",
      "legendary",
      "big moment"
    ],
    "options": [
      {
        "label": "Huge scale",
        "hint": "show how big everything is",
        "phrase": "enormous in scale",
        "terms": [
          "establishing",
          "wide",
          "birdseye",
          "tele",
          "tracking"
        ]
      },
      {
        "label": "Heroic power",
        "hint": "the subject looks unstoppable",
        "phrase": "heroic and powerful",
        "terms": [
          "hero",
          "anticipation",
          "hitstop",
          "shake",
          "anamorphic"
        ]
      },
      {
        "label": "Big reveal",
        "hint": "hold back, then show it all",
        "phrase": "built around a big reveal",
        "terms": [
          "silhouette",
          "rackfocus",
          "dollyzoom",
          "maskreveal",
          "establishing"
        ]
      }
    ]
  },
  {
    "id": "smooth",
    "word": "smooth",
    "cues": [
      "smooth(?:er)?",
      "seamless",
      "fluid",
      "flowy",
      "buttery"
    ],
    "options": [
      {
        "label": "Soft motion",
        "hint": "eases in and out, no sudden stops",
        "phrase": "soft, easing in and out",
        "terms": [
          "easing",
          "arcs",
          "followthrough",
          "parallax"
        ]
      },
      {
        "label": "Seamless transitions",
        "hint": "one shot flows into the next",
        "phrase": "with seamless transitions",
        "terms": [
          "matchcut",
          "jlcut",
          "dissolve",
          "whip",
          "morph"
        ]
      },
      {
        "label": "Gliding camera",
        "hint": "steady, floating moves",
        "phrase": "with a gliding, steady camera",
        "terms": [
          "tracking",
          "parallax",
          "rackfocus",
          "dof"
        ]
      }
    ]
  },
  {
    "id": "professional",
    "word": "professional",
    "cues": [
      "professional",
      "polished",
      "high quality",
      "corporate",
      "pro",
      "proper"
    ],
    "options": [
      {
        "label": "Corporate clean",
        "hint": "clear, calm, on brand",
        "phrase": "clean and corporate",
        "terms": [
          "easing",
          "stagger",
          "maskreveal",
          "thirds",
          "dissolve"
        ]
      },
      {
        "label": "Cinematic",
        "hint": "looks like a film",
        "phrase": "cinematic",
        "terms": [
          "anamorphic",
          "dof",
          "rackfocus",
          "tracking",
          "establishing"
        ]
      },
      {
        "label": "Broadcast graphics",
        "hint": "TV-style titles and lower thirds",
        "phrase": "like broadcast TV graphics",
        "terms": [
          "maskreveal",
          "wipe",
          "kinetic",
          "stagger",
          "morph"
        ]
      }
    ]
  },
  {
    "id": "dramatic",
    "word": "dramatic",
    "cues": [
      "dramatic",
      "intense",
      "emotional",
      "moving",
      "powerful moment",
      "impactful"
    ],
    "options": [
      {
        "label": "Tense",
        "hint": "uneasy, something is wrong",
        "phrase": "tense and uneasy",
        "terms": [
          "dutch",
          "ecu",
          "framewithin",
          "handheld",
          "dollyzoom"
        ]
      },
      {
        "label": "Emotional",
        "hint": "close, quiet, lingering",
        "phrase": "quiet and emotional",
        "terms": [
          "ecu",
          "dof",
          "negative",
          "dissolve",
          "jlcut"
        ]
      },
      {
        "label": "Shocking",
        "hint": "sudden turn that hits hard",
        "phrase": "shocking, with a sudden turn",
        "terms": [
          "smashcut",
          "dollyzoom",
          "crashzoom",
          "hitstop",
          "impactframe"
        ]
      }
    ]
  },
  {
    "id": "better",
    "word": "better",
    "cues": [
      "better",
      "nicer",
      "look good",
      "more interesting",
      "engaging",
      "stand out",
      "more professional looking"
    ],
    "options": [
      {
        "label": "More weight and life",
        "hint": "motion that feels real",
        "phrase": "with more weight and life in the motion",
        "terms": [
          "spacing",
          "anticipation",
          "followthrough",
          "arcs",
          "easing"
        ]
      },
      {
        "label": "More energy",
        "hint": "pace, punch and rhythm",
        "phrase": "more energetic",
        "terms": [
          "jumpcut",
          "whip",
          "crashzoom",
          "kinetic",
          "overshoot"
        ]
      },
      {
        "label": "More cinematic",
        "hint": "framing, lens and light",
        "phrase": "more cinematic",
        "terms": [
          "thirds",
          "dof",
          "anamorphic",
          "leading",
          "tracking"
        ]
      },
      {
        "label": "Clearer",
        "hint": "easier to follow",
        "phrase": "clearer and easier to follow",
        "terms": [
          "stagger",
          "leading",
          "negative",
          "easing",
          "establishing"
        ]
      }
    ]
  }
];

export const strength: Strength[] = [
  {
    "label": "Subtle",
    "phrase": "kept subtle"
  },
  {
    "label": "Strong",
    "phrase": ""
  },
  {
    "label": "Over the top",
    "phrase": "pushed over the top"
  }
];

export const areas: Area[] = [
  {
    "label": "Everywhere",
    "cats": null
  },
  {
    "label": "In the motion",
    "cats": [
      "Animation principles",
      "Game animation",
      "Web & UI motion",
      "Illustration"
    ]
  },
  {
    "label": "In the camera",
    "cats": [
      "Camera and shots",
      "Lenses and equipment",
      "Composition"
    ]
  },
  {
    "label": "In the type and graphics",
    "cats": [
      "Kinetic type",
      "Web & UI motion",
      "Illustration"
    ]
  },
  {
    "label": "In the edit",
    "cats": [
      "Editing transitions"
    ]
  }
];
