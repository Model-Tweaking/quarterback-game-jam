// THEME PACK — everything brand-specific lives here.
// The engine (engine.js) reads only QB_THEME. A re-skin for a new brand
// replaces this file: hero, enemies, quips, colors, floor plan.
window.QB_THEME = {
  title: "SLOP HUNT",
  heroName: "Asmongold",
  weaponName: "Gavel of Judgment",
  tagline: "The submissions are coming. Most of them are garbage. You are the judge.",
  startLabel: "Enter the corridor",

  colors: {
    ceiling: "#14100a",
    floor: "#241b12",
    floorAlt: "#2b2015",
    wallA: "#5a4632",
    wallB: "#7a2e2e",
    wallGold: "#a97b1f",
    hudText: "#f3e9d2",
    accent: "#ffb35e"
  },

  // Enemy types. hp = gavels to drop. speed in tiles per second.
  enemies: [
    { id: "slop", name: "AI Slop", color: "#7fae4c", hp: 1, speed: 0.85, score: 100, radius: 0.32 },
    { id: "flip", name: "Asset Flip", color: "#b06fc0", hp: 1, speed: 1.45, score: 150, radius: 0.30 },
    { id: "grift", name: "Crypto Grift", color: "#4c7fae", hp: 3, speed: 0.6, score: 300, radius: 0.38 }
  ],

  waveQuips: [
    "Alright. Let us see what garbage the portal brought in.",
    "More submissions. Wonderful. My favorite.",
    "Is that so? You made this in a weekend? It shows.",
    "Chat, look at this. Look at what I have to deal with.",
    "Every single one of these thinks it is the next big thing."
  ],
  hitQuips: ["Denied.", "Absolutely not.", "Garbage.", "Next.", "That is a no from me."],
  breachQuip: "One got past the gavel. Unacceptable.",
  gameOverQuip: "The slop wins this round. Run it back — the corridor is not going to judge itself.",

  // Floor plan. 0 = open, 1 = office wall, 2 = red wall, 3 = the Gatekeeper door (solid, golden).
  // S = spawn portal tile (open floor, enemies pour from here).
  map: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,1,0,2,2,0,0,1,0,0,3,0,1],
    [1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1],
    [1,1,1,0,1,1,0,2,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,0,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,0,1,1,0,1,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,0,1,1,0,2,0,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1],
    [1,0,0,0,1,0,2,2,0,0,1,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  playerStart: { x: 7.5, y: 12.5, dir: -Math.PI / 2 },
  spawns: [ { x: 7.5, y: 2.5 }, { x: 2.5, y: 7.5 }, { x: 12.5, y: 7.5 } ]
};
