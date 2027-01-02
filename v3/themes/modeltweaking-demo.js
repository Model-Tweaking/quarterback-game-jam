// DEMO THEME PACK: SaaS Slop Hunt (ModelTweaking Cycle 3 proof-of-chassis skin).
// Runs on the exact same v3/engine.js with zero engine edits.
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
    var w = size * 1.35, h = size * 0.72;
    var x0 = g.screenX - w / 2, topY = groundY - h;
    if (d.type === "rack") {
      ctx.fillStyle = C.decorRack;
      ctx.fillRect(x0 + w * 0.16, topY - h * 0.2, w * 0.68, h * 1.2);
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? C.accent : C.decorLed;
        ctx.fillRect(x0 + w * 0.24, topY + i * h * 0.22, w * 0.52, h * 0.06);
      }
    } else if (d.type === "kiosk") {
      ctx.fillStyle = C.wallA;
      ctx.fillRect(x0 + w * 0.2, topY, w * 0.6, h);
      ctx.fillStyle = C.decorLed;
      ctx.fillRect(x0 + w * 0.28, topY + h * 0.12, w * 0.44, h * 0.36);
    } else {
      // Stacked renewal invoices
      ctx.fillStyle = C.decorPaper;
      ctx.fillRect(x0 + w * 0.14, groundY - h * 0.5, w * 0.72, h * 0.5);
      ctx.fillStyle = C.accent;
      ctx.fillRect(x0 + w * 0.22, groundY - h * 0.38, w * 0.4, h * 0.06);
      ctx.fillRect(x0 + w * 0.22, groundY - h * 0.24, w * 0.55, h * 0.06);
    }
  }

  function drawFriend(ctx, e, g, wob, C, labelText) {
    var size = g.size;
    var cx = g.screenX, groundY = g.y0 + size;
    var boxW = size * 0.56, boxH = size * 0.42;
    var by = groundY - boxH + wob;
    ctx.fillStyle = e.flash > 0 ? C.flash : e.type.color;
    ctx.fillRect(cx - boxW / 2, by, boxW, boxH);
    ctx.fillStyle = C.eyeDark;
    ctx.fillRect(cx - boxW * 0.38, by + boxH * 0.16, boxW * 0.76, boxH * 0.68);
    ctx.fillStyle = C.accent;
    ctx.fillRect(cx - boxW * 0.26, by + boxH * 0.32, boxW * 0.38, boxH * 0.1);
    ctx.fillRect(cx - boxW * 0.26, by + boxH * 0.52, boxW * 0.52, boxH * 0.1);
    if (g.dist < 7) {
      ctx.fillStyle = C.hudText;
      ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labelText, cx, by - size * 0.08);
    }
  }

  window.QB_THEME = {
    id: "modeltweaking-demo",
    title: "SAAS SLOP HUNT",
    pageTitle: "SaaS Slop Hunt: ModelTweaking Chassis Demo",
    heroName: "Human Quarterback",
    weaponName: "Audit Stamp",
    tagline: "Cycle 3 slate & amber demo skin. Zero engine edits. Cut the seat bloat.",
    startLabel: "Start the audit",

    colors: {
      pageBg: "#0d111a",
      surfaceBg: "#131722",
      border: "#2f384f",
      barBg: "#22293b",
      healthFill: "#43d692",
      ceiling: "#0f131d",
      floor: "#1a2030",
      stripe: "#101521",
      wallA: "#252c40",
      wallB: "#3a2d4f",
      wallGold: "#d99226",
      hudText: "#e6edf3",
      accent: "#f5a524",
      mutedText: "#8b98b8",
      btnText: "#131722",
      btnHover: "#ffba42",
      quipText: "#c5cde0",
      overlayBg: "rgba(13, 17, 26, 0.86)",
      white: "#ffffff",
      shadow: "#000000",
      flash: "#ffffff",
      eyeDark: "#131722",
      weaponHandle: "#384158",
      weaponShade: "rgba(0,0,0,0.35)",
      decorRack: "#1d2436",
      decorLed: "#6c4bf4",
      decorPaper: "#cfd6e6"
    },

    ui: {
      scoreLabel: "Savings",
      stageLabel: "Renewal",
      healthLabel: "Budget",
      goalLabel: "Cutover",
      meterLabel: "Seat bloat",
      finalBadge: "Q4",
      muteLabel: "Mute",
      unmuteLabel: "Unmute",
      switcherLabel: "Back to Asmongold Office",
      switcherHref: "index.html",
      enterPrompt: "Click or tap to start the renewal audit",
      bannerHeading: "FISCAL AUDIT: RENEWAL {level} OF {runLength}",
      bannerSubPrefix: "Now reviewing: ",
      verdictHeading: "RENEWAL {level} OF {runLength}: CFO VERDICT",
      verdictSubmissionPrefix: "Vendor pitch: ",
      verdictJudgePrefix: "Quarterback: ",
      verdictNextLabel: "Next renewal",
      verdictFinalistPrefix: "Enter ",
      winTitlePrefix: "AUDIT COMPLETE: ",
      loseTitle: "BUDGET BURNED",
      winBody: "The renewal cleared. Redundant seats deprecated.",
      retryLabel: "Audit again",
      killToast: "{quip} {name} cut. +{score}",
      friendLabel: "OPEN SCRIPT (KEEP)",
      touchLeftLabel: "<",
      touchRightLabel: ">",
      controlsNote: "A / D or arrow keys steer · aim & click SaaS bloat · Space strikes your lane · M mutes · touch: tap targets & hold < / > to steer",
      statsLabels: {
        score: "Savings",
        stages: "Renewals cleared",
        kills: "Tools cut",
        spared: "Open scripts kept",
        hit: "Scripts nuked",
        accuracy: "Audit accuracy"
      },
      summaryCard: {
        heading: "AUDIT RECEIPT",
        formatLine: "Reviewed {cleared} renewals · cut {kills} tools · kept {spared} open scripts · nuked {hit}\nSeat bloat left: {meter}% · {closer}",
        closerClean: "Zero collateral damage. Lean stack shipped.",
        closerRough: "You deprecated your own working script.",
        closerHighMeter: "Too many seat add-ons slipped past review.",
        closerDefault: "Ready for the next quarter."
      }
    },

    enemies: [
      { id: "seat", name: "Seat Tax", color: "#6c4bf4", hp: 1, drift: 0, score: 100, radius: 0.32, minLevel: 1, weight: 5 },
      { id: "dash", name: "Dashboard Bloat", color: "#e85d75", hp: 1, drift: 0.52, score: 150, radius: 0.30, minLevel: 2, weight: 3 },
      { id: "lockin", name: "Annual Lock-In", color: "#f5a524", hp: 3, drift: 0.2, score: 300, radius: 0.38, minLevel: 3, weight: 2 }
    ],

    pickEnemy: function (level, roll) {
      if (level >= 3 && roll > 0.78) return window.QB_THEME.enemies[2];
      if (level >= 2 && roll < 0.34) return window.QB_THEME.enemies[1];
      return window.QB_THEME.enemies[0];
    },

    friend: {
      id: "openscript",
      name: "Open Script",
      color: "#43d692",
      tailColor: "#43d692",
      hp: 1,
      score: 0,
      radius: 0.22,
      hitQuip: "Do not cut the open script that already works. -150",
      safeQuip: "Open script preserved. +50",
      hitFloat: "-150",
      safeFloat: "+50"
    },

    quips: {
      level: [
        "Another quarter, another stack of redundant invoices.",
        "They renamed the same dashboard again. Check the price.",
        "Let us see which per-seat tax survives review.",
        "Keep the workflow. Deprecate the bloat.",
        "One human quarterback beats ten overlapping tools."
      ],
      hit: ["Cut.", "Deprecated.", "Cancelled.", "Replaced.", "Denied."],
      dodge: "Dodged that renewal trap.",
      breach: "Auto-renewal slipped through.",
      door: "Signed off. Moving to the next vendor.",
      gameOver: "Annual lock-in won this quarter. Audit again."
    },

    runLength: 8,
    finalistName: "Board Renewal Round",
    verdicts: {
      great: [
        "Clean cutover. Finance is smiling.",
        "Tight stack. Zero wasted seats.",
        "Every redundant tab is gone."
      ],
      ok: [
        "Savings hold. Watch the auto-renewals.",
        "It passes review. Room to trim more.",
        "Acceptable margin. Next vendor."
      ],
      rough: [
        "You cut a working open script. Ouch.",
        "Too much seat bloat made it through.",
        "Heavy quarter. Tighten the audit next round."
      ]
    },
    ranks: [
      { min: 12000, name: "Lean Stack Legend" },
      { min: 8500, name: "CFO Favorite" },
      { min: 5000, name: "Mostly Trimmed" },
      { min: 0, name: "Still Paying Seat Tax" }
    ],

    pitches: [
      "Enterprise AI Suite: Contact Sales for Pricing",
      "Dashboard Hub Pro: Unlimited Sub-Dashboards",
      "Workflow Sync Plus: Annual Only, 50 Seat Minimum",
      "Alert Copilot Cloud: Now With AI Badges",
      "Quarterly Forecast Add-On Tier",
      "Seat Manager for Your Seat Manager",
      "Executive Summary Generator v9",
      "Legacy Connector Bridge Fee"
    ],

    run: {
      baseSpeed: 2.8,
      speedPerLevel: 0.35,
      steerSpeed: 4.5,
      spawnEveryTiles: 3.3,
      spawnTighten: 0.22,
      finalistSpawnGap: 1.25,
      minSpawnGap: 1.55,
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
      fireCooldown: 0.26
    },

    map: map,
    playerStart: { x: 4.5, y: L - 2.5 },
    doorY: 2.3,
    decorTypes: ["rack", "kiosk", "invoices"],
    drawDecor: drawDecor,
    drawFriend: drawFriend
  };
})();
