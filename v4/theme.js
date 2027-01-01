// THEME PACK — everything brand-specific lives here.
// The engine (engine.js) reads only QB_THEME. A re-skin for a new brand
// replaces this file: hero, vehicle, enemies, friend, quips, colors.
window.QB_THEME_V4 = {
  title: "GRAND THEFT SLOP",
  heroName: "Asmongold",
  vehicleName: "Judgment Coupe",
  tagline: "The submissions escaped onto the street. Run them down. Mind the rats.",
  startLabel: "Start the engine",

  colors: {
    road: "#333338",
    roadEdge: "#e8e4da",
    laneLine: "#f7c948",
    sidewalk: "#6b6f76",
    grass: "#3f5a34",
    carBody: "#b03a2e",
    carRoof: "#7e271c",
    accent: "#ffb35e",
    hudText: "#f3e9d2",
    buildings: ["#5a4632", "#4c5a6e", "#6e4c5a", "#54604a", "#6b5433", "#445566"]
  },

  // Street types. hp = rams to splat. drift = lateral lane-seeking, px per second.
  enemies: [
    { id: "slop", name: "AI Slop", color: "#7fae4c", hp: 1, drift: 0, score: 100, radius: 17 },
    { id: "flip", name: "Asset Flip", color: "#b06fc0", hp: 1, drift: 42, score: 150, radius: 16 },
    { id: "grift", name: "Crypto Grift Van", color: "#4c7fae", hp: 2, drift: 14, score: 300, radius: 24 }
  ],

  // The hero loves rats. Rats cross the street & are never targets.
  // Run one down & the law notices: one wanted star per rat. Three stars, busted.
  friend: { id: "rat", name: "Rat", color: "#9a8a74", radius: 11 },
  ratHitQuip: "NOT THE RATS. The law saw that. +1 star.",
  ratSafeQuip: "Rat crossed safe. +50",
  starQuips: [
    "One star. The neighborhood watch has questions.",
    "Two stars. Sirens, somewhere behind you.",
    "Three stars. That is a bust."
  ],

  levelQuips: [
    "Alright. Let us see what garbage is loose on my street.",
    "More submissions. Wonderful. My favorite.",
    "Is that so? You shipped this? On my road?",
    "Chat, look at this. Look at what I have to deal with.",
    "Every single one of these thinks it is the next big thing."
  ],
  hitQuips: ["Flattened.", "Denied, permanently.", "Road judgment.", "Next.", "That is a no from me."],
  bustedQuip: "BUSTED. The rats testified. Final score stands as your record.",
  wreckedQuip: "WRECKED. The coupe gave everything. The slop dances on the hood.",
  doorQuip: "Checkpoint cleared. The street resets. It always resets.",

  run: {
    baseSpeed: 305,        // road scroll, px per second, level 1
    speedPerLevel: 26,
    steerSpeed: 430,       // px per second
    levelDistance: 6000,   // px of street per level
    spawnEvery: 0.62,      // seconds between spawns at level 1
    spawnTighten: 0.045,   // per level
    checkpointHeal: 15,
    griftRamDamage: 8
  }
};
