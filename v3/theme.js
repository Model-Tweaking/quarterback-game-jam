// THEME PACK — everything brand-specific lives here.
// The engine (engine.js) reads only QB_THEME. A re-skin for a new brand
// replaces this file: hero, enemies, quips, colors, floor plan.
(function () {
  // Corridor builder: a long straight run, walled both sides, golden door at the far end.
  // Wall bands alternate tile types so the walls visibly stream past at speed.
  var W = 9, L = 64;
  var map = [];
  for (var y = 0; y < L; y++) {
    var row = [];
    for (var x = 0; x < W; x++) {
      var v = 0;
      if (y === 0) v = 1;
      else if (y === 1) v = 3;                    // the Gatekeeper door spans the end
      else if (x === 0 || x === W - 1) v = (Math.floor(y / 4) % 2 === 0) ? 1 : 2;
      row.push(v);
    }
    map.push(row);
  }

  window.QB_THEME_V3 = {
    title: "SLOP HUNT",
    heroName: "Asmongold",
    weaponName: "Gavel of Judgment",
    tagline: "The corridor runs itself. You steer. The slop is standing in your lane.",
    startLabel: "Start the run",

    colors: {
      ceiling: "#14100a",
      floor: "#241b12",
      stripe: "#120d06",
      wallA: "#5a4632",
      wallB: "#7a2e2e",
      wallGold: "#a97b1f",
      hudText: "#f3e9d2",
      accent: "#ffb35e"
    },

    // Enemy types. hp = gavels to drop. drift = lane-seeking speed (tiles per second).
    enemies: [
      { id: "slop", name: "AI Slop", color: "#7fae4c", hp: 1, drift: 0, score: 100, radius: 0.32 },
      { id: "flip", name: "Asset Flip", color: "#b06fc0", hp: 1, drift: 0.55, score: 150, radius: 0.30 },
      { id: "grift", name: "Crypto Grift", color: "#4c7fae", hp: 3, drift: 0.18, score: 300, radius: 0.38 }
    ],

    // The hero loves rats. Rats cross the corridor & are never targets:
    // gavel one & it costs you. Let one cross & it pays a little respect.
    friend: { id: "rat", name: "Rat", color: "#8a7a63", hp: 1, score: 0, radius: 0.2 },
    ratHitQuip: "NOT THE RATS. Never the rats. —150",
    ratSafeQuip: "Rat respected. +50",

    levelQuips: [
      "Alright. Let us see what garbage the corridor brought in.",
      "More submissions. Wonderful. My favorite.",
      "Is that so? You made this in a weekend? It shows.",
      "Chat, look at this. Look at what I have to deal with.",
      "Every single one of these thinks it is the next big thing."
    ],
    hitQuips: ["Denied.", "Absolutely not.", "Garbage.", "Next.", "That is a no from me."],
    dodgeQuip: "Stepped around that one. Smart.",
    breachQuip: "One got through. Unacceptable.",
    doorQuip: "Judged. The corridor resets. It always resets.",
    gameOverQuip: "The slop wins this round. Run it back — the corridor is not going to judge itself.",

    // Run structure (locked Jan 1, 2027): runLength corridors, then one finalist round.
    // Every door gives a verdict picked from the tier the corridor earned.
    runLength: 8,
    finalistName: "The Finalist Round",
    verdicts: {
      great: [
        "Clean. Almost suspiciously clean.",
        "That is how you do it. Every time.",
        "Chat is actually impressed. Rare."
      ],
      ok: [
        "It passes. Barely, but it passes.",
        "Good enough. The door does not grade style points.",
        "Acceptable. Move on before I look closer."
      ],
      rough: [
        "You hit a rat. We all saw it.",
        "Sloppy. The door opened out of pity.",
        "That was rough. I am being generous."
      ]
    },
    ranks: [
      { min: 12000, name: "Certified Banger" },
      { min: 8500, name: "Solid Stream" },
      { min: 5000, name: "Mid, Respectfully" },
      { min: 0, name: "Chat Is Disappointed" }
    ],

    // The Rat Room layer (merged Jan 1, 2027, Chris's call): every corridor judges
    // one bloated submission, & the stream chat watches it happen.
    pitches: [
      "Open World Tower Climber IX: Deluxe Battle Pass Edition",
      "Crypto Kartz Nitro: Wallet Required",
      "Tower Defense: Season Pass Royale",
      "Ultimate Card Empire 27",
      "Idle Clicker Tycoon: Premium Idle Pack",
      "Horse Armor: The Game",
      "Grimdark Souls-like #441",
      "A beloved PC classic, now on mobile with timers",
      "Grand Theft Slop"
    ],
    chat: {
      start: [["clipper99", "HE IS LIVE"], ["lurker_prime", "day 412 of the corridor"], ["donofan", "snacks ready"]],
      kill: [["clipper99", "DENIED"], ["mod_mara", "correct"], ["lurker_prime", "he does not miss"], ["donofan", "CLIP IT"]],
      dodge: [["backseater", "stepped around it??"], ["clipper99", "movement diff"], ["mod_mara", "smart. boring, but smart"]],
      breach: [["xXraiderXx", "IT GOT THROUGH"], ["mod_mara", "unacceptable, his words"], ["lurker_prime", "the slop is winning"]],
      ratSafe: [["donofan", "RAT RESPECTED"], ["clipper99", "the rat lives. we ride"], ["mod_mara", "correct priorities"]],
      ratHit: [["backseater", "HE HIT THE RAT"], ["donofan", "unforgivable"], ["xXraiderXx", "calling the rat's lawyer"]],
      verdictGreat: [["clipper99", "the door loves him"], ["mod_mara", "clean corridor. rare"]],
      verdictOk: [["lurker_prime", "it passes. barely"], ["donofan", "mid corridor, honest work"]],
      verdictRough: [["backseater", "the door saw the rat thing"], ["mod_mara", "rough. generous door"]],
      win: [["clipper99", "CERTIFIED BANGER"], ["mod_mara", "the run stands"], ["donofan", "the rat is crying (proud)"]],
      lose: [["backseater", "the slop prevails"], ["lurker_prime", "run it back"], ["mod_mara", "the corridor resets. it always resets"]]
    },

    run: {
      baseSpeed: 2.7,        // tiles per second, level 1
      speedPerLevel: 0.35,
      steerSpeed: 4.4,
      spawnEveryTiles: 3.4,  // distance between spawns at level 1
      spawnTighten: 0.22,    // per level
      doorHeal: 15
    },

    map: map,
    playerStart: { x: 4.5, y: L - 2.5 },
    doorY: 2.3
  };
})();
