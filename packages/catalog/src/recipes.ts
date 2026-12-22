// Generated from the prototype, then edited by hand. Keep ids stable: other apps refer to them.
import type { Recipe } from './types.ts';

export const recipes: Recipe[] = [
  {
    "id": "hit-hard",
    "goal": "Make a hit feel hard",
    "medium": "Game combat, action animation",
    "cues": [
      "hits? (?:to )?feel (?:hard|heavy|strong|powerful)",
      "hits? (?:hard|harder)",
      "feel (?:the )?impact",
      "punchy (?:hits?|combat|attacks?|punch(?:es)?)",
      "impactful",
      "heavy (?:hits?|punch(?:es)?|attacks?)",
      "crunchy (?:hits?|combat)",
      "hit feels? (?:weak|soft|floaty)"
    ],
    "phases": [
      {
        "name": "Wind-up",
        "items": [
          [
            "anticipation",
            "Pull back before the swing so the player reads it coming."
          ],
          [
            "smear",
            "One stretched frame on the fastest part of the swing."
          ],
          [
            "speedlines",
            "Streaks along the attack direction."
          ]
        ]
      },
      {
        "name": "Contact",
        "items": [
          [
            "hitstop",
            "Freeze attacker and target for 3 to 8 frames."
          ],
          [
            "hitflash",
            "Target flashes white for 1 to 2 frames."
          ],
          [
            "impactframe",
            "Optional anime-style inverted frame."
          ],
          [
            "shake",
            "Short, sharp screen shake that decays fast."
          ],
          [
            "crashzoom",
            "Tiny camera punch-in on big hits only."
          ]
        ]
      },
      {
        "name": "Aftermath",
        "items": [
          [
            "knockback",
            "Shove the target back with a sharp ease-out."
          ],
          [
            "debris",
            "Sparks, fragments and a dust puff from the contact point."
          ],
          [
            "dmgnum",
            "Hit points pop up; crits bigger and brighter."
          ],
          [
            "followthrough",
            "Weapon and cloth keep moving after the strike."
          ]
        ]
      },
      {
        "name": "Sound and feel",
        "items": [
          [
            null,
            "Layered impact sound: a low thump, a mid crack and a high transient, timed to the freeze frame."
          ],
          [
            null,
            "Controller rumble: a short strong pulse on contact, scaled by damage."
          ]
        ]
      }
    ]
  },
  {
    "id": "feel-fast",
    "goal": "Make it feel fast",
    "medium": "Action, sports, game movement",
    "cues": [
      "feel (?:fast|quick|speedy|rapid)",
      "sense of speed",
      "look (?:fast|quick)"
    ],
    "phases": [
      {
        "name": "Motion",
        "items": [
          [
            "smear",
            "Replace motion blur with a smear frame."
          ],
          [
            "speedlines",
            "Lines streaking past the subject."
          ],
          [
            "easing",
            "Sharp ease-out: start explosively, settle quickly."
          ]
        ]
      },
      {
        "name": "Camera",
        "items": [
          [
            "tracking",
            "Track alongside so the world rushes by."
          ],
          [
            "wide",
            "Wide lens close to the subject exaggerates speed."
          ],
          [
            "handheld",
            "A little camera energy."
          ]
        ]
      },
      {
        "name": "Edit",
        "items": [
          [
            "whip",
            "Whip pan between shots."
          ],
          [
            "jumpcut",
            "Cut out the in-between moments."
          ]
        ]
      }
    ]
  },
  {
    "id": "feel-heavy",
    "goal": "Make something feel heavy",
    "medium": "Giant characters, mechs, falling objects",
    "cues": [
      "feel (?:heavy|weighty|massive)",
      "have weight",
      "(?:giant|massive|huge) (?:creature|robot|mech|monster|boss)"
    ],
    "phases": [
      {
        "name": "Timing",
        "items": [
          [
            "spacing",
            "Slow to start, slow to stop; heavy things take time to change direction."
          ],
          [
            "anticipation",
            "A big, slow wind-up before each step or swing."
          ]
        ]
      },
      {
        "name": "Landing",
        "items": [
          [
            "squash",
            "Small squash on landing: heavy objects barely bounce."
          ],
          [
            "hitstop",
            "A brief freeze as the weight lands."
          ],
          [
            "shake",
            "Ground shake on every footstep."
          ],
          [
            "debris",
            "Dust and rubble kicked up."
          ]
        ]
      },
      {
        "name": "Camera",
        "items": [
          [
            "hero",
            "Look up at it from a low angle."
          ],
          [
            "tele",
            "Long lens makes it loom over the background."
          ]
        ]
      }
    ]
  },
  {
    "id": "epic-reveal",
    "goal": "Make a big reveal feel epic",
    "medium": "Trailers, intros, title cards",
    "cues": [
      "(?:epic|big|dramatic) reveal",
      "reveal (?:the )?(?:hero|title|logo|villain|boss)",
      "feel (?:epic|grand|cinematic)"
    ],
    "phases": [
      {
        "name": "Build-up",
        "items": [
          [
            "establishing",
            "Start wide to show the world."
          ],
          [
            "silhouette",
            "Hide details: show only the outline at first."
          ],
          [
            "rackfocus",
            "Pull focus to reveal what was hiding."
          ]
        ]
      },
      {
        "name": "The reveal",
        "items": [
          [
            "hero",
            "Low-angle hero shot with a slow push-in."
          ],
          [
            "dollyzoom",
            "For a shock reveal, a dolly zoom."
          ],
          [
            "anamorphic",
            "A light flare crossing the frame."
          ]
        ]
      },
      {
        "name": "Title",
        "items": [
          [
            "maskreveal",
            "Title slides up from behind a line."
          ],
          [
            "kinetic",
            "Words land on the music hits."
          ]
        ]
      }
    ]
  },
  {
    "id": "cute",
    "goal": "Make it feel cute and playful",
    "medium": "Characters, mascots, stickers, kids content",
    "cues": [
      "feel (?:cute|playful|fun|bouncy|whimsical)",
      "look (?:cute|adorable)",
      "cartoony"
    ],
    "phases": [
      {
        "name": "Body",
        "items": [
          [
            "squash",
            "Generous squash and stretch."
          ],
          [
            "arcs",
            "Everything moves on round arcs."
          ],
          [
            "followthrough",
            "Ears, hair and tails lag and wobble."
          ]
        ]
      },
      {
        "name": "Timing",
        "items": [
          [
            "overshoot",
            "Springy overshoot on every pop."
          ],
          [
            "idle",
            "Never fully still: breathing and blinks."
          ],
          [
            "twos",
            "Animate on twos for a hand-made feel."
          ]
        ]
      }
    ]
  },
  {
    "id": "premium-ui",
    "goal": "Make an interface feel premium",
    "medium": "Apps, websites, product videos",
    "cues": [
      "feel (?:polished|premium|slick|smooth|high[- ]end)",
      "look (?:premium|expensive|polished)"
    ],
    "phases": [
      {
        "name": "Entrances",
        "items": [
          [
            "stagger",
            "Items cascade in with small offsets."
          ],
          [
            "easing",
            "Ease-out on everything; never linear."
          ],
          [
            "overshoot",
            "A tiny overshoot on buttons and toggles."
          ]
        ]
      },
      {
        "name": "States",
        "items": [
          [
            "morph",
            "Shapes morph between states instead of swapping."
          ],
          [
            "skeleton",
            "Shimmer placeholders while loading."
          ],
          [
            "parallax",
            "Subtle depth on scroll."
          ]
        ]
      }
    ]
  },
  {
    "id": "tension",
    "goal": "Build tension or dread",
    "medium": "Horror, thrillers, suspense beats",
    "cues": [
      "build (?:tension|suspense|dread)",
      "feel (?:scary|creepy|tense|eerie|ominous)",
      "unsettling"
    ],
    "phases": [
      {
        "name": "Framing",
        "items": [
          [
            "dutch",
            "Tilt the horizon a little more each shot."
          ],
          [
            "negative",
            "Leave empty space where something could appear."
          ],
          [
            "framewithin",
            "Watch the character through a doorway."
          ]
        ]
      },
      {
        "name": "Camera",
        "items": [
          [
            "handheld",
            "Uneasy, breathing camera."
          ],
          [
            "ecu",
            "Extreme close-ups on eyes and hands."
          ],
          [
            "dollyzoom",
            "The world warps when it hits."
          ]
        ]
      },
      {
        "name": "Edit",
        "items": [
          [
            "smashcut",
            "Hold the quiet, then smash cut."
          ],
          [
            "jlcut",
            "Let the next sound arrive before the picture."
          ]
        ]
      }
    ]
  }
];
