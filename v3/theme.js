// THEME PACK: Asmongold Office (Asmongold AI Game Jam entry).
// Everything brand-specific lives here. engine.js reads only window.QB_THEME.
(function () {
  var W = 9, L = 64;
  var map = [];
  for (var y = 0; y < L; y++) {
    var row = [];
    for (var x = 0; x < W; x++) {
      var v = 0;
      if (y === 0) v = 1;
      else if (y === 1) v = 3;
      else if (x === 0 || x === W - 1) v = (Math.floor(y / 4) % 2 === 0) ? 1 : 2;
      row.push(v);
    }
    map.push(row);
  }

  function drawDecor(ctx, d, g, C) {
    var size = g.size;
    var groundY = g.y0 + size;
    var w = size * 1.45, h = size * 0.62;
    var x0 = g.screenX - w / 2, topY = groundY - h;
    if (d.type === "bed") {
      ctx.fillStyle = C.decorSheet;
      ctx.fillRect(x0, groundY - h * 0.42, w, h * 0.42);
      ctx.fillStyle = C.wallB;
      ctx.fillRect(x0 + w * 0.3, groundY - h * 0.42, w * 0.7, h * 0.3);
      ctx.fillStyle = C.hudText;
      ctx.fillRect(x0 + w * 0.04, groundY - h * 0.52, w * 0.2, h * 0.16);
      ctx.fillStyle = C.border;
      ctx.fillRect(x0, groundY - h * 0.06, w, h * 0.06);
    } else if (d.type === "desk") {
      ctx.fillStyle = C.wallA;
      ctx.fillRect(x0, groundY - h * 0.5, w, h * 0.09);
      ctx.fillRect(x0 + w * 0.05, groundY - h * 0.5, w * 0.06, h * 0.5);
      ctx.fillRect(x0 + w * 0.89, groundY - h * 0.5, w * 0.06, h * 0.5);
      ctx.fillStyle = C.ceiling;
      ctx.fillRect(g.screenX - w * 0.21, topY, w * 0.42, h * 0.52);
      ctx.fillStyle = C.decorMonitor;
      ctx.fillRect(g.screenX - w * 0.18, topY + h * 0.05, w * 0.36, h * 0.42);
    } else if (d.type === "chair") {
      ctx.fillStyle = C.decorChair;
      ctx.fillRect(x0 + w * 0.22, groundY - h * 0.38, w * 0.56, h * 0.38);
      ctx.fillRect(x0 + w * 0.22, topY + h * 0.1, w * 0.56, h * 0.3);
      ctx.fillStyle = C.decorLaundryA;
      ctx.beginPath(); ctx.arc(g.screenX - w * 0.08, groundY - h * 0.42, w * 0.13, 0, 6.29); ctx.fill();
      ctx.fillStyle = C.decorLaundryB;
      ctx.beginPath(); ctx.arc(g.screenX + w * 0.1, groundY - h * 0.46, w * 0.11, 0, 6.29); ctx.fill();
    } else if (d.type === "fridge") {
      ctx.fillStyle = C.decorFridge;
      ctx.fillRect(x0 + w * 0.18, topY - h * 0.25, w * 0.64, h * 1.25);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(x0 + w * 0.18, topY + h * 0.18, w * 0.64, h * 0.04);
      ctx.fillRect(x0 + w * 0.72, topY + h * 0.28, w * 0.04, h * 0.3);
    } else {
      ctx.fillStyle = C.decorCan;
      [-0.26, -0.09, 0.08, 0.25].forEach(function (o, i) {
        var cw = w * 0.13, ch = h * (0.3 + (i % 3) * 0.09);
        ctx.fillRect(g.screenX + o * w - cw / 2, groundY - ch, cw, ch);
      });
      ctx.fillStyle = C.accent;
      ctx.fillRect(g.screenX + w * 0.3, groundY - h * 0.07, w * 0.16, h * 0.07);
    }
  }

  function drawFriend(ctx, e, g, wob, C, labelText) {
    var size = g.size;
    var cx = g.screenX, groundY = g.y0 + size;
    var bodyW = size * 0.62, bodyH = size * 0.24;
    var by = groundY - bodyH + wob;
    var facing = e.vx > 0 ? 1 : -1;
    ctx.strokeStyle = e.flash > 0 ? C.flash : e.type.tailColor;
    ctx.lineWidth = Math.max(2, size * 0.035);
    ctx.beginPath();
    ctx.moveTo(cx - facing * bodyW * 0.5, by + bodyH * 0.45);
    ctx.quadraticCurveTo(cx - facing * bodyW * 0.95, by + bodyH * 0.1, cx - facing * bodyW * 1.15, by + bodyH * 0.55);
    ctx.stroke();
    ctx.fillStyle = e.flash > 0 ? C.flash : e.type.color;
    ctx.beginPath();
    ctx.ellipse(cx, by + bodyH / 2, bodyW / 2, bodyH / 2, 0, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.52, by + bodyH * 0.42, bodyH * 0.42, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.34, by + bodyH * 0.02, bodyH * 0.2, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = C.eyeDark;
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.62, by + bodyH * 0.36, Math.max(1.4, bodyH * 0.07), 0, 6.29);
    ctx.fill();
    if (g.dist < 7) {
      ctx.fillStyle = C.hudText;
      ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labelText, cx, by - size * 0.08);
    }
  }

  window.QB_THEME = {
    id: "slop-hunt",
    title: "ASMONGOLD OFFICE",
    pageTitle: "Asmongold Office: Quarterback Chassis",
    heroName: "Asmongold",
    weaponName: "Gavel of Judgment",
    tagline: "His office. His stream. The slop is standing in your lane.",
    startLabel: "Start the run",

    colors: {
      pageBg: "#0d0a06",
      surfaceBg: "#1a1409",
      border: "#4a3a1c",
      barBg: "#3a2c14",
      healthFill: "#7fae4c",
      ceiling: "#14100a",
      floor: "#241b12",
      stripe: "#120d06",
      wallA: "#5a4632",
      wallB: "#7a2e2e",
      wallGold: "#a97b1f",
      hudText: "#f3e9d2",
      accent: "#ffb35e",
      mutedText: "#9b8c68",
      btnText: "#1a1409",
      btnHover: "#ffa02e",
      quipText: "#d8c9a3",
      overlayBg: "rgba(10, 8, 4, 0.82)",
      white: "#ffffff",
      shadow: "#000000",
      flash: "#ffffff",
      eyeDark: "#14100a",
      weaponHandle: "#6b4a2a",
      weaponShade: "rgba(0,0,0,0.3)",
      decorSheet: "#cfc4a8",
      decorMonitor: "#bfe6ff",
      decorChair: "#4c7fae",
      decorLaundryA: "#b06fc0",
      decorLaundryB: "#7fae4c",
      decorFridge: "#d8d8d8",
      decorCan: "#8a8f96"
    },

    ui: {
      scoreLabel: "Score",
      stageLabel: "Crossing",
      healthLabel: "Health",
      goalLabel: "Door",
      meterLabel: "Office mess",
      finalBadge: "FINAL",
      muteLabel: "Mute",
      unmuteLabel: "Unmute",
      switcherLabel: "Try SaaS Demo Skin",
      switcherHref: "?theme=demo",
      enterPrompt: "Click or tap to enter the office",
      bannerHeading: "ASMONGOLD OFFICE: CROSSING {level} OF {runLength}",
      bannerSubPrefix: "Now judging: ",
      verdictHeading: "CROSSING {level} OF {runLength}: DOOR VERDICT",
      verdictSubmissionPrefix: "Submission judged: ",
      verdictJudgePrefix: "The Gatekeeper: ",
      verdictNextLabel: "Next crossing",
      verdictFinalistPrefix: "Enter ",
      winTitlePrefix: "RUN COMPLETE: ",
      loseTitle: "THE SLOP PREVAILS",
      winBody: "The Gatekeeper nods. The run stands.",
      retryLabel: "Run it again",
      killToast: "{quip} {name} removed. +{score}",
      friendLabel: "RAT (FRIEND)",
      touchLeftLabel: "<",
      touchRightLabel: ">",
      controlsNote: "A / D or arrow keys steer · aim the gavel & click slop · Space swings at your lane · M mutes · touch: tap slop directly & hold < / > to steer",
      statsLabels: {
        score: "Score",
        stages: "Crossings cleared",
        kills: "Slop cleared",
        spared: "Rats spared",
        hit: "Rats hit",
        accuracy: "Gavel accuracy"
      },
      summaryCard: {
        heading: "CLIP CARD",
        formatLine: "Judged {cleared} submissions · cleared {kills} slop · spared {spared} rats · hit {hit}\nOffice mess at the end: {meter}% · {closer}",
        closerClean: "A clean stream. The rat is proud.",
        closerRough: "The rat has notes. The rat always has notes.",
        closerHighMeter: "The office looks like the run felt.",
        closerDefault: "Chat is already asking for the next one."
      }
    },

    enemies: [
      { id: "slop", name: "AI Slop", color: "#7fae4c", hp: 1, drift: 0, score: 100, radius: 0.32, minLevel: 1, weight: 5 },
      { id: "flip", name: "Asset Flip", color: "#b06fc0", hp: 1, drift: 0.55, score: 150, radius: 0.30, minLevel: 2, weight: 3 },
      { id: "grift", name: "Crypto Grift", color: "#4c7fae", hp: 3, drift: 0.18, score: 300, radius: 0.38, minLevel: 3, weight: 2 }
    ],

    pickEnemy: function (level, roll) {
      if (level >= 3 && roll > 0.8) return window.QB_THEME.enemies[2];
      if (level >= 2 && roll < 0.32) return window.QB_THEME.enemies[1];
      return window.QB_THEME.enemies[0];
    },

    friend: {
      id: "rat",
      name: "Rat",
      color: "#8a7a63",
      tailColor: "#6e5f4c",
      hp: 1,
      score: 0,
      radius: 0.2,
      hitQuip: "NOT THE RATS. Never the rats. -150",
      safeQuip: "Rat respected. +50",
      hitFloat: "-150",
      safeFloat: "+50"
    },

    quips: {
      level: [
        "Alright. Let us see what garbage the office brought in.",
        "More submissions. Wonderful. My favorite.",
        "Is that so? You made this in a weekend? It shows.",
        "Chat, look at this. Look at what I have to deal with.",
        "Every single one of these thinks it is the next big thing."
      ],
      hit: ["Denied.", "Absolutely not.", "Garbage.", "Next.", "That is a no from me."],
      dodge: "Stepped around that one. Smart.",
      breach: "One got through. Unacceptable.",
      door: "Judged. The office resets. It always resets.",
      gameOver: "The slop wins this round. Run it back: the office is not going to judge itself."
    },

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

    run: {
      baseSpeed: 2.7,
      speedPerLevel: 0.35,
      steerSpeed: 4.4,
      spawnEveryTiles: 3.4,
      spawnTighten: 0.22,
      finalistSpawnGap: 1.3,
      minSpawnGap: 1.6,
      enemyDamage: 12,
      friendPenalty: 150,
      friendBonus: 50,
      dodgeBonus: 25,
      doorBonus: 250,
      doorHeal: 15,
      meterPerDoor: 9,
      meterPerBreach: 4,
      meterCap: 100,
      verdictGreatKills: 6,
      verdictRoughDamage: 25,
      friendSpawnMin: 6,
      friendSpawnRand: 6,
      decorSpawnMin: 6,
      decorSpawnRand: 3,
      fireCooldown: 0.28
    },

    map: map,
    playerStart: { x: 4.5, y: L - 2.5 },
    doorY: 2.3,
    decorTypes: ["bed", "desk", "chair", "fridge", "cans"],
    drawDecor: drawDecor,
    drawFriend: drawFriend
  };
})();
