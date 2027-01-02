// Brand-blind first-person corridor runner chassis v0.11 (ES5, zero dependencies).
// Reads all copy, palette, map, balance, atmosphere & JS/JSON draw definitions from window.QB_THEME.
(function () {
  "use strict";

  var REQUIRED_KEYS = [
    "id", "title", "pageTitle", "heroName", "weaponName", "tagline", "startLabel",
    "colors", "ui", "enemies", "friend", "quips", "runLength", "finalistName",
    "verdicts", "ranks", "pitches", "run", "map", "playerStart", "doorY",
    "decorTypes"
  ];

  var REQUIRED_COLOR_KEYS = [
    "ceiling", "floor", "stripe", "wallA", "wallB", "wallGold",
    "hudText", "accent", "pageBg", "surfaceBg", "border", "barBg",
    "healthFill", "mutedText", "btnText", "btnHover", "quipText",
    "overlayBg", "white", "shadow", "flash", "eyeDark",
    "weaponHandle", "weaponShade"
  ];

  var DEFAULT_COMBO_TIERS = [
    { min: 0, mult: 1 },
    { min: 3, mult: 2 },
    { min: 6, mult: 3 },
    { min: 10, mult: 4 }
  ];

  function validateTheme(theme) {
    if (!theme || typeof theme !== "object") {
      throw new Error("QB_CHASSIS: window.QB_THEME is missing or invalid.");
    }
    var missing = [];
    for (var i = 0; i < REQUIRED_KEYS.length; i++) {
      if (theme[REQUIRED_KEYS[i]] === undefined || theme[REQUIRED_KEYS[i]] === null) {
        missing.push(REQUIRED_KEYS[i]);
      }
    }
    if (theme.colors) {
      for (var c = 0; c < REQUIRED_COLOR_KEYS.length; c++) {
        if (!theme.colors[REQUIRED_COLOR_KEYS[c]]) {
          missing.push("colors." + REQUIRED_COLOR_KEYS[c]);
        }
      }
    }
    if (missing.length > 0) {
      throw new Error("QB_CHASSIS: window.QB_THEME missing required keys: " + missing.join(", "));
    }
    if (!Array.isArray(theme.enemies) || theme.enemies.length === 0) {
      throw new Error("QB_CHASSIS: theme.enemies must be a non-empty array.");
    }
    if (!Array.isArray(theme.map) || theme.map.length < 4 || !Array.isArray(theme.map[0])) {
      throw new Error("QB_CHASSIS: theme.map must be a 2D array.");
    }
    return theme;
  }

  var T = validateTheme(window.QB_THEME);
  var C = T.colors;
  var UI = T.ui;
  var RUN = T.run;
  var MAP = T.map, MW = MAP[0].length, MH = MAP.length;

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var FOV = Math.PI / 3;
  var DIR = -Math.PI / 2;

  var player, enemies, keys, state, zbuf;
  var particles = [], floaters = [];
  var decor = [];
  var mouse = { x: W / 2, y: H * 0.78, seen: false };
  var audioCtx = null;
  var lastTime = 0;
  var wallTextures = {};
  var urlParams = new URLSearchParams(window.location.search);
  var initialEndless = urlParams.get("mode") === "endless";
  var initialDebug = urlParams.get("debug") === "1";

  var perf = {
    fps: 60,
    frameMs: 16.7,
    accMs: 0,
    accFrames: 0,
    lastReport: 0,
    rayCount: 0
  };

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function formatTemplate(tpl, vars) {
    if (!tpl) return "";
    return String(tpl).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined ? vars[k] : "";
    });
  }

  function storageKey(suffix) {
    return "qb_chassis_" + T.id + "_" + suffix;
  }

  function readBestStats() {
    var out = { bestCrossing: 0, highScore: 0 };
    try {
      var bc = parseInt(window.localStorage.getItem(storageKey("best_crossing")), 10);
      var hs = parseInt(window.localStorage.getItem(storageKey("high_score")), 10);
      if (!isNaN(bc) && bc > 0) out.bestCrossing = bc;
      if (!isNaN(hs) && hs > 0) out.highScore = hs;
    } catch (e) { /* localStorage stays optional */ }
    return out;
  }

  function writeBestStats(crossing, score) {
    var best = readBestStats();
    var nextCross = Math.max(best.bestCrossing, crossing || 0);
    var nextScore = Math.max(best.highScore, score || 0);
    try {
      window.localStorage.setItem(storageKey("best_crossing"), String(nextCross));
      window.localStorage.setItem(storageKey("high_score"), String(nextScore));
    } catch (e) { /* localStorage stays optional */ }
    return { bestCrossing: nextCross, highScore: nextScore };
  }

  function getComboTiers() {
    var cfg = RUN.combo;
    if (cfg && Array.isArray(cfg.tiers) && cfg.tiers.length > 0) return cfg.tiers;
    return DEFAULT_COMBO_TIERS;
  }

  function comboMultiplierFor(streak) {
    var tiers = getComboTiers();
    var mult = 1;
    for (var i = 0; i < tiers.length; i++) {
      if (streak >= tiers[i].min) mult = tiers[i].mult;
    }
    return mult;
  }

  function applyCssTheme() {
    var root = document.documentElement.style;
    root.setProperty("--qb-page-bg", C.pageBg);
    root.setProperty("--qb-surface-bg", C.surfaceBg);
    root.setProperty("--qb-border", C.border);
    root.setProperty("--qb-bar-bg", C.barBg);
    root.setProperty("--qb-health", C.healthFill);
    root.setProperty("--qb-door", C.wallGold);
    root.setProperty("--qb-text", C.hudText);
    root.setProperty("--qb-accent", C.accent);
    root.setProperty("--qb-muted", C.mutedText);
    root.setProperty("--qb-btn-text", C.btnText);
    root.setProperty("--qb-btn-hover", C.btnHover);
    root.setProperty("--qb-quip", C.quipText);
    root.setProperty("--qb-overlay-bg", C.overlayBg);
    root.setProperty("--qb-canvas-bg", C.ceiling);
    document.title = T.pageTitle || T.title;

    if ($("label-score")) $("label-score").textContent = UI.scoreLabel;
    if ($("label-stage")) $("label-stage").textContent = UI.stageLabel;
    if ($("label-health")) $("label-health").textContent = UI.healthLabel;
    if ($("label-goal")) $("label-goal").textContent = UI.goalLabel;
    if ($("label-meter")) $("label-meter").textContent = UI.meterLabel;
    if ($("label-combo")) $("label-combo").textContent = UI.comboLabel || "Combo";
    if ($("controls-note")) $("controls-note").textContent = UI.controlsNote;
    if ($("touch-left")) $("touch-left").textContent = UI.touchLeftLabel || "<";
    if ($("touch-right")) $("touch-right").textContent = UI.touchRightLabel || ">";
    if ($("pause-title")) $("pause-title").textContent = UI.pauseTitle || "PAUSED";
    if ($("pause-text")) $("pause-text").textContent = UI.pauseText || "Press P or Esc to resume.";
    if ($("pause-btn")) $("pause-btn").textContent = UI.resumeLabel || "Resume";
    if ($("theme-swap") && UI.switcherHref && UI.switcherLabel) {
      $("theme-swap").setAttribute("href", UI.switcherHref);
      $("theme-swap").textContent = UI.switcherLabel;
    }
    updateMuteButton();
    updateLockButton();
    updateEndlessButtons();
    updateDebugVisibility();
  }

  function parseHexRgb(hex) {
    if (!hex) return { r: 0, g: 0, b: 0 };
    var str = String(hex).trim();
    if (str.indexOf("rgb") === 0) {
      var m = str.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
      if (m) return { r: parseInt(m[1], 10), g: parseInt(m[2], 10), b: parseInt(m[3], 10) };
    }
    var clean = str.replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var n = parseInt(clean, 16);
    if (isNaN(n)) return { r: 0, g: 0, b: 0 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function mixRgb(hexA, hexB, t) {
    var k = clamp(t, 0, 1);
    var a = parseHexRgb(hexA);
    var b = parseHexRgb(hexB);
    return "rgb(" +
      Math.round(lerp(a.r, b.r, k)) + "," +
      Math.round(lerp(a.g, b.g, k)) + "," +
      Math.round(lerp(a.b, b.b, k)) + ")";
  }

  function rgbaFromHex(hex, alpha) {
    var rgb = parseHexRgb(hex);
    return "rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + "," + clamp(alpha, 0, 1) + ")";
  }

  function resolveColor(token, fallback) {
    if (!token) return fallback || C.accent;
    if (C[token]) return C[token];
    var s = String(token);
    if (s.charAt(0) === "#" || s.indexOf("rgb") === 0) return s;
    return fallback || C.accent;
  }

  // Lightweight procedural offscreen canvas grain so walls feel tactile at 60fps with zero assets.
  function makeWallTexture(baseHex, tileId) {
    var off = document.createElement("canvas");
    off.width = 64;
    off.height = 64;
    var octx = off.getContext("2d");
    var rgb = parseHexRgb(baseHex);
    octx.fillStyle = baseHex;
    octx.fillRect(0, 0, 64, 64);

    for (var y = 0; y < 64; y += 16) {
      octx.fillStyle = rgbaFromHex(C.shadow, 0.14);
      octx.fillRect(0, y, 64, 1);
      octx.fillStyle = rgbaFromHex(C.white, 0.05);
      octx.fillRect(0, y + 1, 64, 1);
      var offset = (Math.floor(y / 16) % 2) * 16;
      for (var x = offset; x < 64; x += 32) {
        octx.fillStyle = rgbaFromHex(C.shadow, 0.11);
        octx.fillRect(x, y, 1, 16);
      }
    }

    if (tileId === 3) {
      octx.fillStyle = rgbaFromHex(C.white, 0.16);
      octx.fillRect(30, 0, 4, 64);
      octx.fillStyle = rgbaFromHex(C.shadow, 0.22);
      octx.fillRect(29, 0, 1, 64);
      octx.fillRect(34, 0, 1, 64);
    }

    var seed = tileId * 917 + 13;
    for (var i = 0; i < 220; i++) {
      seed = (seed * 16807) % 2147483647;
      var nx = seed % 64;
      seed = (seed * 16807) % 2147483647;
      var ny = seed % 64;
      seed = (seed * 16807) % 2147483647;
      var delta = ((seed % 21) - 10);
      octx.fillStyle = "rgb(" + clamp(rgb.r + delta, 0, 255) + "," + clamp(rgb.g + delta, 0, 255) + "," + clamp(rgb.b + delta, 0, 255) + ")";
      octx.fillRect(nx, ny, 2, 2);
    }
    return off;
  }

  function buildTextures() {
    wallTextures[1] = makeWallTexture(C.wallA, 1);
    wallTextures[2] = makeWallTexture(C.wallB, 2);
    wallTextures[3] = makeWallTexture(C.wallGold, 3);
  }

  function updateMuteButton() {
    var btn = $("hud-mute");
    if (!btn) return;
    var muted = state && state.muted;
    btn.textContent = muted ? (UI.unmuteLabel || "Unmute") : (UI.muteLabel || "Mute");
    btn.setAttribute("aria-pressed", muted ? "true" : "false");
  }


  function updateLockButton() {
    var btn = $("hud-lock");
    if (!btn) return;
    var active = state && state.pointerLocked;
    btn.textContent = active ? (UI.lockOnLabel || "Lock: On") : (UI.lockOffLabel || "Lock");
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    if (active) btn.classList.add("active");
    else btn.classList.remove("active");
  }

  function updateCursorClass() {
    var showCustom = state && state.mode === "run" && !state.paused && (mouse.seen || state.pointerLocked);
    if (showCustom) canvas.classList.add("aim-custom");
    else canvas.classList.remove("aim-custom");
  }

  function togglePointerLock() {
    if (!state) return;
    if (state.pointerLocked || document.pointerLockElement === canvas) {
      try {
        if (document.exitPointerLock) document.exitPointerLock();
      } catch (e) { /* Ignore */ }
      return;
    }
    if (!canvas.requestPointerLock) {
      state.quip = UI.lockBlockedMsg || "Pointer lock unavailable; staying on free cursor.";
      updateHud();
      return;
    }
    try {
      var res = canvas.requestPointerLock();
      if (res && typeof res.catch === "function") {
        res.catch(function () {
          state.pointerLocked = false;
          state.quip = UI.lockBlockedMsg || "Pointer lock blocked in this view; staying on free cursor.";
          updateLockButton();
          updateHud();
        });
      }
    } catch (e) {
      state.pointerLocked = false;
      state.quip = UI.lockBlockedMsg || "Pointer lock blocked in this view; staying on free cursor.";
      updateLockButton();
      updateHud();
    }
  }

  function updateEndlessButtons() {
    var active = state ? state.endless : initialEndless;
    var btn = $("hud-endless");
    if (btn) {
      btn.textContent = active ? (UI.endlessOnLabel || "Endless: On") : (UI.endlessOffLabel || "Endless");
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      if (active) btn.classList.add("active");
      else btn.classList.remove("active");
    }
  }

  function updatePauseOverlay() {
    var ov = $("pause-overlay");
    if (!ov) return;
    if (state && state.paused && state.mode === "run") ov.classList.remove("hidden");
    else ov.classList.add("hidden");
    var btn = $("hud-pause");
    if (btn) btn.textContent = (state && state.paused) ? (UI.resumeLabel || "Resume") : (UI.pauseLabel || "Pause");
  }

  function updateDebugVisibility() {
    var box = $("debug-overlay");
    if (!box) return;
    var on = state ? state.debug : initialDebug;
    if (on) box.classList.remove("hidden");
    else box.classList.add("hidden");
  }

  function toggleMute() {
    if (!state) return;
    state.muted = !state.muted;
    updateMuteButton();
  }

  function togglePause(forceVal) {
    if (!state || state.mode !== "run") return;
    state.paused = (typeof forceVal === "boolean") ? forceVal : !state.paused;
    if (state.paused) {
      state.touchSteer = 0;
      if (document.pointerLockElement === canvas && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (e) {}
      }
    }
    updatePauseOverlay();
  }

  function toggleEndless() {
    if (!state) return;
    state.endless = !state.endless;
    updateEndlessButtons();
    updateHud();
  }

  function toggleDebug(forceVal) {
    if (!state) return;
    state.debug = (typeof forceVal === "boolean") ? forceVal : !state.debug;
    updateDebugVisibility();
    updateDebugOverlay();
  }

  function sfx(kind, comboCount) {
    if (state && state.muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t0 = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var stepMult = 1 + Math.min(comboCount || 0, 12) * 0.055;
      osc.type = "square";
      if (kind === "kill") {
        osc.frequency.setValueAtTime(310 * stepMult, t0);
        osc.frequency.exponentialRampToValueAtTime(Math.max(55, 62 * stepMult * 0.5), t0 + 0.16);
        gain.gain.setValueAtTime(0.11, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.2);
      } else if (kind === "hit") {
        osc.frequency.setValueAtTime(195 * stepMult, t0);
        gain.gain.setValueAtTime(0.075, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.08);
      } else {
        osc.frequency.setValueAtTime(125, t0);
        gain.gain.setValueAtTime(0.075, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.1);
      }
    } catch (e) { /* Audio stays optional */ }
  }

  function burst(g, color, count, power) {
    var cx = g.screenX, cy = g.y0 + g.size / 2;
    for (var i = 0; i < count; i++) {
      var a = Math.random() * 6.283, sp = (0.3 + Math.random() * 0.7) * power;
      particles.push({
        x: cx + (Math.random() - 0.5) * g.size * 0.5,
        y: cy + (Math.random() - 0.5) * g.size * 0.5,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - power * 0.35,
        life: 0, max: 0.35 + Math.random() * 0.25,
        color: Math.random() < 0.3 ? C.white : color,
        size: 3 + Math.random() * Math.max(4, g.size * 0.09)
      });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  function pitchFor(level) {
    var p = T.pitches || [];
    if (p.length === 0) return "";
    return p[(level - 1) % p.length] || "";
  }

  function isWall(x, y) {
    var mx = Math.floor(x), my = Math.floor(y);
    if (mx < 0 || my < 0 || mx >= MW || my >= MH) return 1;
    return MAP[my][mx];
  }

  function castRay(angle) {
    var dx = Math.cos(angle), dy = Math.sin(angle);
    var mapX = Math.floor(player.x), mapY = Math.floor(player.y);
    var dDX = Math.abs(1 / (dx || 1e-9)), dDY = Math.abs(1 / (dy || 1e-9));
    var stepX, stepY, sideX, sideY;
    if (dx < 0) { stepX = -1; sideX = (player.x - mapX) * dDX; } else { stepX = 1; sideX = (mapX + 1 - player.x) * dDX; }
    if (dy < 0) { stepY = -1; sideY = (player.y - mapY) * dDY; } else { stepY = 1; sideY = (mapY + 1 - player.y) * dDY; }
    var side = 0, tile = 0, guard = 0;
    while (guard++ < 80) {
      if (sideX < sideY) { sideX += dDX; mapX += stepX; side = 0; } else { sideY += dDY; mapY += stepY; side = 1; }
      if (mapX < 0 || mapY < 0 || mapX >= MW || mapY >= MH) { tile = 1; break; }
      tile = MAP[mapY][mapX];
      if (tile > 0) break;
    }
    var dist = Math.max(side === 0 ? sideX - dDX : sideY - dDY, 0.0001);
    var wallX = side === 0 ? player.y + dist * dy : player.x + dist * dx;
    wallX -= Math.floor(wallX);
    return { dist: dist, side: side, tile: tile, wallX: wallX };
  }

  function reset() {
    var wasMuted = state ? state.muted : false;
    var wasEndless = state ? state.endless : initialEndless;
    var wasDebug = state ? state.debug : initialDebug;
    player = { x: T.playerStart.x, y: T.playerStart.y, health: 100, score: 0, recoil: 0, bob: 0, traveled: 0 };
    enemies = [];
    decor = [];
    particles = [];
    floaters = [];
    keys = {};
    state = {
      mode: "title", level: 1, fireCooldown: 0, bannerTimer: 0, spawnIn: 6,
      quip: "", touchSteer: 0, shake: 0, hitstop: 0, friendIn: RUN.friendSpawnMin,
      shots: 0, hits: 0, kills: 0, friendsSpared: 0, friendsHit: 0,
      stageKills: 0, stageFriendHit: false, stageHealthLost: 0,
      meter: 0, decorIn: 3, decorCount: 0,
      combo: 0, maxCombo: 0, comboMult: 1,
      paused: false, endless: wasEndless, debug: wasDebug,
      pointerLocked: false, hitMarker: 0, hitMarkerFriend: false,
      muted: wasMuted
    };
    zbuf = new Array(W);
    updateMuteButton();
    updateLockButton();
    updateEndlessButtons();
    updatePauseOverlay();
    updateDebugVisibility();
  }

  function speed() {
    var capBoost = Math.min(state.level - 1, T.runLength + 8);
    return RUN.baseSpeed + capBoost * RUN.speedPerLevel;
  }

  function spawnGap() {
    if (state.level >= T.runLength + 1) {
      var extra = state.level - (T.runLength + 1);
      return Math.max(RUN.minSpawnGap * 0.72, RUN.finalistSpawnGap - extra * 0.14);
    }
    return Math.max(RUN.minSpawnGap, RUN.spawnEveryTiles - (state.level - 1) * RUN.spawnTighten);
  }

  function rankFor(score) {
    var ranks = T.ranks || [];
    for (var i = 0; i < ranks.length; i++) if (score >= ranks[i].min) return ranks[i].name;
    return "Unranked";
  }

  function runStatsText(cleared, best) {
    var acc = state.shots > 0 ? Math.round((state.hits / state.shots) * 100) : 100;
    var s = UI.statsLabels;
    var stageTotal = state.endless ? "Endless" : (cleared + " of " + (T.runLength + 1));
    var lines = s.score + " " + player.score +
      "\n" + s.stages + ": " + (state.endless ? (cleared + " (" + stageTotal + ")") : stageTotal) +
      "\n" + s.kills + ": " + state.kills +
      "\n" + s.spared + ": " + state.friendsSpared + " · " + s.hit + ": " + state.friendsHit +
      "\n" + (s.maxCombo || "Max combo") + ": " + state.maxCombo + " (" + comboMultiplierFor(state.maxCombo) + "x)" +
      "\n" + s.accuracy + ": " + acc + "%";
    if (best && state.endless) {
      lines += "\nBest crossing: " + best.bestCrossing + " · High score: " + best.highScore;
    }
    return lines;
  }

  function startGame() {
    reset();
    beginLevel();
    $("overlay").classList.add("hidden");
    $("hud").classList.remove("hidden");
  }

  function beginLevel() {
    player.x = T.playerStart.x;
    player.y = T.playerStart.y;
    player.traveled = 0;
    enemies = [];
    decor = [];
    state.spawnIn = 7;
    state.bannerTimer = 2.0;
    state.mode = "run";
    state.paused = false;
    state.quip = pick(T.quips.level);
    state.stageKills = 0;
    state.stageFriendHit = false;
    state.stageHealthLost = 0;
    updatePauseOverlay();
  }

  function levelCleared() {
    player.score += RUN.doorBonus;
    state.meter = Math.min(RUN.meterCap, state.meter + RUN.meterPerDoor);
    if (!state.endless && state.level === T.runLength + 1) { endRun(true); return; }
    var tier = state.stageFriendHit || state.stageHealthLost >= RUN.verdictRoughDamage
      ? "rough"
      : (state.stageKills >= RUN.verdictGreatKills ? "great" : "ok");
    var lines = (T.verdicts && T.verdicts[tier]) || [T.quips.door];
    state.mode = "verdict";
    var head = state.level > T.runLength
      ? ("ENDLESS STAGE " + state.level + " CLEARED")
      : formatTemplate(UI.verdictHeading, { level: state.level, runLength: T.runLength });
    $("overlay-title").textContent = head;
    $("overlay-text").textContent = UI.verdictSubmissionPrefix + "\"" + pitchFor(state.level) + "\"\n" +
      UI.verdictJudgePrefix + "\"" + pick(lines) + "\"\n+" + RUN.doorBonus + " · " + UI.scoreLabel + ": " + player.score;
    $("overlay-btn").textContent = (!state.endless && state.level === T.runLength)
      ? (UI.verdictFinalistPrefix + T.finalistName)
      : UI.verdictNextLabel;
    $("overlay").classList.remove("hidden");
  }

  function nextStage() {
    state.level += 1;
    player.health = Math.min(100, player.health + RUN.doorHeal);
    beginLevel();
    $("overlay").classList.add("hidden");
  }

  function endRun(won) {
    state.mode = "runover";
    state.paused = false;
    updatePauseOverlay();
    var cleared = won ? T.runLength + 1 : Math.max(0, state.level - 1);
    var best = writeBestStats(cleared, player.score);
    var sc = UI.summaryCard;
    var closer = state.friendsHit === 0 && won ? sc.closerClean :
      (state.friendsHit >= 2 ? sc.closerRough :
      (state.meter >= 70 ? sc.closerHighMeter : sc.closerDefault));
    var card = "\n" + sc.heading + "\n" + formatTemplate(sc.formatLine, {
      cleared: cleared,
      kills: state.kills,
      spared: state.friendsSpared,
      hit: state.friendsHit,
      meter: state.meter,
      maxCombo: state.maxCombo,
      closer: closer
    });
    $("overlay-title").textContent = won
      ? (UI.winTitlePrefix + rankFor(player.score).toUpperCase())
      : (state.endless ? "ENDLESS RUN COMPLETE" : UI.loseTitle);
    $("overlay-text").textContent = (won ? UI.winBody : T.quips.gameOver) + "\n" + runStatsText(cleared, best) + card;
    $("overlay-btn").textContent = UI.retryLabel;
    $("overlay").classList.remove("hidden");
  }

  function spawnFriend() {
    var fromLeft = Math.random() < 0.5;
    var dirSign = fromLeft ? 1 : -1;
    enemies.push({
      x: fromLeft ? 1.15 : MW - 1.15,
      y: player.y - (5 + Math.random() * 8),
      hp: T.friend.hp, maxHp: T.friend.hp, type: T.friend, flash: 0, wob: Math.random() * 6.28,
      friend: true, vx: dirSign * (2.0 + Math.random() * 0.9), passed: false
    });
  }

  function spawnDecor() {
    var left = state.decorCount % 2 === 0;
    var types = T.decorTypes;
    decor.push({
      x: left ? 1.02 : MW - 1.02,
      y: player.y - (14 + Math.random() * 3),
      type: types[state.decorCount % types.length]
    });
    state.decorCount += 1;
  }

  function pickEnemyType(level) {
    if (typeof T.pickEnemy === "function") return T.pickEnemy(level, Math.random());
    var eligible = [];
    for (var i = 0; i < T.enemies.length; i++) {
      var e = T.enemies[i];
      if (!e.minLevel || level >= e.minLevel) eligible.push(e);
    }
    if (eligible.length === 0) return T.enemies[0];
    var totalWeight = 0;
    for (var w = 0; w < eligible.length; w++) totalWeight += (eligible[w].weight || 1);
    var r = Math.random() * totalWeight;
    for (var j = 0; j < eligible.length; j++) {
      r -= (eligible[j].weight || 1);
      if (r <= 0) return eligible[j];
    }
    return eligible[0];
  }

  function spawnEnemy() {
    var type = pickEnemyType(state.level);
    var ahead = 15 + Math.random() * 3;
    enemies.push({
      x: 1.6 + Math.random() * (MW - 3.2),
      y: player.y - ahead,
      hp: type.hp,
      maxHp: type.hp,
      type: type,
      flash: 0,
      wob: Math.random() * 6.28,
      passed: false
    });
  }

  function resetCombo() {
    state.combo = 0;
    state.comboMult = 1;
  }

  function update(dt) {
    if (state.mode !== "run" || state.paused) return;
    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    player.recoil = Math.max(0, player.recoil - dt * 6);
    state.shake = Math.max(0, state.shake - dt * 5);
    state.hitMarker = Math.max(0, state.hitMarker - dt);

    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var p = particles[pi];
      p.life += dt;
      if (p.life >= p.max) { particles.splice(pi, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
    }
    for (var fi = floaters.length - 1; fi >= 0; fi--) {
      var f = floaters[fi];
      f.life += dt;
      f.y -= 46 * dt;
      if (f.life >= f.max) floaters.splice(fi, 1);
    }

    state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    var steer = 0;
    if (keys["KeyA"] || keys["ArrowLeft"] || state.touchSteer < 0) steer -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || state.touchSteer > 0) steer += 1;
    if (steer !== 0) {
      var nx = player.x + steer * RUN.steerSpeed * dt;
      if (!isWall(nx + Math.sign(steer) * 0.22, player.y)) player.x = nx;
    }

    var step = speed() * dt;
    player.y -= step;
    player.traveled += step;
    player.bob += dt * 9;

    state.spawnIn -= step;
    if (state.spawnIn <= 0) { spawnEnemy(); state.spawnIn = spawnGap() * (0.75 + Math.random() * 0.5); }
    state.decorIn -= step;
    if (state.decorIn <= 0) { spawnDecor(); state.decorIn = RUN.decorSpawnMin + Math.random() * RUN.decorSpawnRand; }
    for (var di = decor.length - 1; di >= 0; di--) {
      if (player.y - decor[di].y < -1.6) decor.splice(di, 1);
    }
    state.friendIn -= dt;
    if (state.friendIn <= 0) { spawnFriend(); state.friendIn = RUN.friendSpawnMin + Math.random() * RUN.friendSpawnRand; }

    for (var i = enemies.length - 1; i >= 0; i--) {
      var e = enemies[i];
      e.flash = Math.max(0, e.flash - dt);
      if (e.friend) {
        e.x += e.vx * dt;
        var crossed = (e.vx > 0 && e.x > MW - 1.05) || (e.vx < 0 && e.x < 1.05);
        if (crossed) {
          state.friendsSpared += 1;
          player.score += RUN.friendBonus;
          var rg = spriteGeom(e);
          if (rg) floaters.push({ x: rg.screenX, y: rg.y0, life: 0, max: 0.9, text: T.friend.safeFloat || ("+" + RUN.friendBonus) });
          state.quip = T.friend.safeQuip;
          enemies.splice(i, 1);
        } else if (player.y - e.y < -2) {
          enemies.splice(i, 1);
        }
        continue;
      }
      if (e.type.drift > 0) {
        var dxp = player.x - e.x;
        var mv = clamp(dxp, -e.type.drift * dt, e.type.drift * dt);
        if (!isWall(e.x + mv, e.y)) e.x += mv;
      }
      var rel = player.y - e.y;
      if (!e.passed && rel < 0.35) {
        e.passed = true;
        if (Math.abs(e.x - player.x) < 0.62) {
          player.health -= RUN.enemyDamage;
          state.stageHealthLost += RUN.enemyDamage;
          state.meter = Math.min(RUN.meterCap, state.meter + RUN.meterPerBreach);
          resetCombo();
          state.quip = T.quips.breach;
          enemies.splice(i, 1);
          if (player.health <= 0) { endRun(false); return; }
          continue;
        }
      }
      if (rel < -1.2) {
        player.score += RUN.dodgeBonus;
        state.quip = T.quips.dodge + " +" + RUN.dodgeBonus;
        enemies.splice(i, 1);
      }
    }

    if (player.y <= T.doorY) levelCleared();
    updateHud();
  }

  function spriteGeom(e) {
    var dx = e.x - player.x, dy = e.y - player.y;
    var dist = Math.hypot(dx, dy);
    var ang = Math.atan2(dy, dx);
    var diff = Math.atan2(Math.sin(ang - DIR), Math.cos(ang - DIR));
    if (Math.abs(diff) > FOV / 2 + 0.35) return null;
    var corrected = dist * Math.cos(diff);
    if (corrected < 0.25) return null;
    var size = H / corrected * 0.68;
    var screenX = (0.5 + diff / FOV) * W;
    var yBase = H / 2 + (H / corrected) / 2;
    return { screenX: screenX, y0: yBase - size, size: size, dist: dist, corrected: corrected };
  }

  function isSpriteOccluded(g) {
    var leftCol = clamp(Math.floor(g.screenX - g.size * 0.3), 0, W - 1);
    var midCol = clamp(Math.floor(g.screenX), 0, W - 1);
    var rightCol = clamp(Math.floor(g.screenX + g.size * 0.3), 0, W - 1);
    var threshold = g.corrected - 0.18;
    return zbuf[leftCol] < threshold && zbuf[midCol] < threshold && zbuf[rightCol] < threshold;
  }

  function strike(best) {
    if (!best) return;
    state.hits += 1;
    var g = spriteGeom(best);
    if (best.friend) {
      state.stageFriendHit = true;
      state.friendsHit += 1;
      resetCombo();
      player.score = Math.max(0, player.score - RUN.friendPenalty);
      state.quip = T.friend.hitQuip;
      if (g) {
        burst(g, resolveColor(best.type.color), 10, 170);
        floaters.push({ x: g.screenX, y: g.y0, life: 0, max: 0.9, text: T.friend.hitFloat || ("-" + RUN.friendPenalty) });
      }
      state.hitMarker = 0.22;
      state.hitMarkerFriend = true;
      state.shake = 1;
      state.hitstop = 0.03;
      sfx("friend", 0);
      enemies.splice(enemies.indexOf(best), 1);
      updateHud();
      return;
    }

    state.combo += 1;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;
    state.comboMult = comboMultiplierFor(state.combo);

    best.hp -= 1;
    best.flash = 0.14;
    if (best.hp <= 0) {
      var awarded = best.type.score * state.comboMult;
      state.kills += 1;
      state.stageKills += 1;
      player.score += awarded;
      var multTag = state.comboMult > 1 ? (" x" + state.comboMult) : "";
      state.quip = formatTemplate(UI.killToast, { quip: pick(T.quips.hit), name: best.type.name, score: awarded }) + multTag;
      if (g) {
        burst(g, resolveColor(best.type.color), 18, 260);
        floaters.push({ x: g.screenX, y: g.y0 + g.size * 0.3, life: 0, max: 0.9, text: "+" + awarded + multTag });
      }
      state.hitMarker = 0.18;
      state.hitMarkerFriend = false;
      state.shake = 1;
      state.hitstop = 0.035;
      sfx("kill", state.combo);
      enemies.splice(enemies.indexOf(best), 1);
    } else {
      if (g) {
        burst(g, resolveColor(best.type.color), 7, 160);
        floaters.push({ x: g.screenX, y: g.y0 + g.size * 0.2, life: 0, max: 0.55, text: "-1" });
      }
      state.hitMarker = 0.14;
      state.hitMarkerFriend = false;
      state.shake = 0.45;
      state.hitstop = 0.02;
      sfx("hit", state.combo);
    }
    updateHud();
  }

  function fire() {
    if (state.mode !== "run" || state.paused || state.fireCooldown > 0) return;
    state.fireCooldown = RUN.fireCooldown;
    state.shots += 1;
    player.recoil = 1;
    var best = null, bestRel = 1e9;
    enemies.forEach(function (e) {
      var rel = player.y - e.y;
      if (rel < 0.3 || rel > 2.4) return;
      if (Math.abs(e.x - player.x) > 0.88) return;
      var g = spriteGeom(e);
      if (g && isSpriteOccluded(g)) return;
      if (rel < bestRel) { bestRel = rel; best = e; }
    });
    strike(best);
  }

  // Shared front-to-back depth sorted target query honoring wall z-buffer occlusion.
  function targetAt(px, py) {
    if (!zbuf || !enemies) return null;
    var col = clamp(Math.floor(px), 0, W - 1);
    var wallDepth = zbuf[col] !== undefined ? zbuf[col] : 999;
    var candidates = [];
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (player.y - e.y < 0.25) continue;
      var g = spriteGeom(e);
      if (!g) continue;
      if (g.corrected - 0.15 > wallDepth) continue;
      if (px < g.screenX - g.size / 2 || px > g.screenX + g.size / 2) continue;
      if (py < g.y0 || py > g.y0 + g.size) continue;
      candidates.push({ enemy: e, geom: g });
    }
    candidates.sort(function (a, b) { return a.geom.dist - b.geom.dist; });
    return candidates.length > 0 ? candidates[0].enemy : null;
  }

  function fireAt(px, py) {
    if (state.mode !== "run" || state.paused || state.fireCooldown > 0) return;
    state.fireCooldown = RUN.fireCooldown;
    state.shots += 1;
    player.recoil = 1;
    strike(targetAt(px, py));
  }

  function atmosphereState() {
    var atm = T.atmosphere || {};
    var prog = clamp((state.level - 1) / Math.max(1, T.runLength), 0, 1);
    var mess = clamp(state.meter / Math.max(1, RUN.meterCap || 100), 0, 1);
    var heat = clamp(prog * 0.65 + mess * 0.35, 0, 1);
    var ceiling = mixRgb(atm.coolCeiling || C.ceiling, atm.warmCeiling || mixRgb(C.ceiling, C.wallB, 0.38), heat);
    var floor = mixRgb(atm.coolFloor || C.floor, atm.warmFloor || mixRgb(C.floor, C.accent, 0.14), heat);
    var fogColor = atm.fogColor || mixRgb(C.shadow, C.wallB, 0.25);
    var fogStrength = (atm.fogStrength !== undefined ? atm.fogStrength : 0.72) + heat * 0.1;
    return {
      heat: heat,
      ceiling: ceiling,
      floor: floor,
      fogColor: fogColor,
      fogStrength: clamp(fogStrength, 0.3, 0.88),
      sideMul: atm.sideShade !== undefined ? atm.sideShade : 0.72,
      minShade: atm.minShade !== undefined ? atm.minShade : 0.22
    };
  }

  function render() {
    var atm = atmosphereState();
    ctx.fillStyle = atm.ceiling;
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = atm.floor;
    ctx.fillRect(0, H / 2, W, H / 2);

    ctx.fillStyle = C.stripe;
    var frac = player ? (player.traveled % 1) : 0;
    for (var k = 0; k < 8; k++) {
      var t = (k + frac) / 8;
      var yy = H / 2 + t * t * (H / 2);
      ctx.fillRect(0, yy, W, Math.max(2, t * 7));
    }

    ctx.save();
    if (state && state.shake > 0) {
      var mag = state.shake * 5;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    var step = 2;
    var rays = 0;
    for (var col = 0; col < W; col += step) {
      rays += 1;
      var camX = 2 * col / W - 1;
      var ang = DIR + Math.atan(camX * Math.tan(FOV / 2));
      var ray = castRay(ang);
      var corrected = ray.dist * Math.cos(ang - DIR);
      zbuf[col] = corrected;
      if (col + 1 < W) zbuf[col + 1] = corrected;
      var lineH = H / corrected;
      var y0 = (H - lineH) / 2;
      var tex = wallTextures[ray.tile] || wallTextures[1];
      var sx = clamp(Math.floor(ray.wallX * 64), 0, 63);
      ctx.drawImage(tex, sx, 0, 1, 64, col, y0, step, lineH);
      var shade = clamp(1 - corrected / (16 - atm.heat * 3), atm.minShade, 1);
      if (ray.side === 1) shade *= atm.sideMul;
      var darkAlpha = clamp(1 - shade, 0, atm.fogStrength);
      if (darkAlpha > 0.01) {
        ctx.fillStyle = rgbaFromHex(atm.fogColor, darkAlpha);
        ctx.fillRect(col, y0, step, lineH);
      }
    }
    perf.rayCount = rays;

    drawSprites();
    drawWeapon();
    drawEffects();
    ctx.restore();
    updateCursorClass();
    drawReticle();

    // Subtle streak vignette pulse at >= 3x combo multiplier.
    if (state.mode === "run" && state.comboMult >= 3) {
      var pulse = 0.14 + Math.sin(performance.now() / 160) * 0.06;
      var grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, W * 0.62);
      grad.addColorStop(0, rgbaFromHex(C.accent, 0));
      grad.addColorStop(1, rgbaFromHex(C.accent, pulse));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    if (state.mode === "title") {
      ctx.fillStyle = rgbaFromHex(C.ceiling, 0.72);
      ctx.fillRect(0, H * 0.29, W, 174);
      ctx.fillStyle = C.accent;
      ctx.font = "700 50px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(T.title, W / 2, H * 0.29 + 64);
      ctx.fillStyle = C.hudText;
      ctx.font = "italic 18px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(T.tagline, W / 2, H * 0.29 + 98);
      ctx.fillStyle = C.accent;
      ctx.font = "700 20px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(UI.enterPrompt, W / 2, H * 0.29 + 140);
    }

    if (state.mode === "run" && state.bannerTimer > 0) {
      ctx.fillStyle = rgbaFromHex(C.ceiling, 0.56);
      ctx.fillRect(0, H * 0.36, W, 108);
      ctx.fillStyle = C.accent;
      ctx.font = "700 32px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      var bannerText = state.level > T.runLength
        ? (state.endless && state.level > T.runLength + 1
          ? ("ENDLESS STAGE " + state.level)
          : T.finalistName.toUpperCase())
        : formatTemplate(UI.bannerHeading, { level: state.level, runLength: T.runLength });
      ctx.fillText(bannerText, W / 2, H * 0.36 + 38);
      ctx.fillStyle = C.hudText;
      ctx.font = "600 16px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(UI.bannerSubPrefix + pitchFor(state.level), W / 2, H * 0.36 + 62);
      ctx.font = "italic 16px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(state.quip, W / 2, H * 0.36 + 86);
    }
  }

  // Declarative JSON shape renderer (enables pure-JSON zero-JS themes).
  function drawSpecParts(parts, x0, y0, w, h, isFlash) {
    if (!Array.isArray(parts)) return;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var col = isFlash ? C.flash : resolveColor(p.color, C.accent);
      var px = x0 + (p.x || 0) * w;
      var py = y0 + (p.y || 0) * h;
      var pw = (p.w || 0) * w;
      var ph = (p.h || 0) * h;
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      if (p.shape === "roundRect") {
        roundRect(px, py, pw, ph, Math.min(pw, ph) * (p.r || 0.16));
        ctx.fill();
      } else if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph / 2, Math.max(1.2, Math.min(pw, ph) / 2), 0, 6.29);
        ctx.fill();
      } else if (p.shape === "ellipse") {
        ctx.beginPath();
        ctx.ellipse(px + pw / 2, py + ph / 2, Math.max(1, pw / 2), Math.max(1, ph / 2), 0, 0, 6.29);
        ctx.fill();
      } else if (p.shape === "line") {
        ctx.lineWidth = Math.max(1.5, (p.lw || 0.04) * h);
        ctx.beginPath();
        ctx.moveTo(x0 + (p.x1 || 0) * w, y0 + (p.y1 || 0) * h);
        ctx.lineTo(x0 + (p.x2 || 0) * w, y0 + (p.y2 || 0) * h);
        ctx.stroke();
      } else {
        ctx.fillRect(px, py, pw, ph);
      }
    }
  }

  function drawDecorFromSpec(d, g) {
    var size = g.size;
    var groundY = g.y0 + size;
    var w = size * 1.4, h = size * 0.7;
    var x0 = g.screenX - w / 2, topY = groundY - h;
    var spec = T.decorSpecs && T.decorSpecs[d.type];
    if (Array.isArray(spec)) {
      drawSpecParts(spec, x0, topY, w, h, false);
    } else {
      ctx.fillStyle = C.wallA;
      ctx.fillRect(x0 + w * 0.18, topY + h * 0.18, w * 0.64, h * 0.82);
      ctx.fillStyle = C.accent;
      ctx.fillRect(x0 + w * 0.28, topY + h * 0.34, w * 0.44, h * 0.14);
    }
  }

  function drawFriendFromSpec(e, g, wob, labelText) {
    var size = g.size;
    var w = size * 0.68, h = size * 0.44;
    var x0 = g.screenX - w / 2, y0 = g.y0 + size - h + wob;
    if (Array.isArray(T.friendSpec)) {
      drawSpecParts(T.friendSpec, x0, y0, w, h, e.flash > 0);
    } else {
      ctx.fillStyle = e.flash > 0 ? C.flash : resolveColor(e.type.color, C.healthFill);
      roundRect(x0, y0, w, h, h * 0.22);
      ctx.fill();
      ctx.fillStyle = C.eyeDark;
      ctx.fillRect(x0 + w * 0.18, y0 + h * 0.35, w * 0.64, h * 0.14);
      ctx.fillRect(x0 + w * 0.18, y0 + h * 0.6, w * 0.44, h * 0.12);
    }
    if (g.dist < 7) {
      ctx.fillStyle = C.hudText;
      ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(labelText, g.screenX, y0 - size * 0.08);
    }
  }

  function drawHpPips(e, g, wob) {
    if (!e.maxHp || e.maxHp <= 1) return;
    var pipW = Math.max(8, g.size * 0.16);
    var pipH = Math.max(4, g.size * 0.06);
    var gap = Math.max(3, g.size * 0.04);
    var totalW = e.maxHp * pipW + (e.maxHp - 1) * gap;
    var startX = g.screenX - totalW / 2;
    var py = g.y0 - Math.max(18, g.size * 0.18) + wob;
    for (var i = 0; i < e.maxHp; i++) {
      ctx.fillStyle = rgbaFromHex(C.shadow, 0.65);
      ctx.fillRect(startX + i * (pipW + gap) - 1, py - 1, pipW + 2, pipH + 2);
      ctx.fillStyle = i < e.hp ? C.accent : C.barBg;
      ctx.fillRect(startX + i * (pipW + gap), py, pipW, pipH);
    }
  }

  function drawDefaultEnemy(e, g, wob) {
    var size = g.size;
    var screenX = g.screenX;
    var x0 = screenX - size / 2, y0 = g.y0 + wob;
    var spec = (T.enemySpecs && e.type.id && T.enemySpecs[e.type.id]) || e.type.spec;
    if (Array.isArray(spec)) {
      drawSpecParts(spec, x0, y0, size, size, e.flash > 0);
    } else {
      ctx.fillStyle = e.flash > 0 ? C.flash : resolveColor(e.type.color, C.wallB);
      roundRect(x0, y0, size, size, size * 0.18);
      ctx.fill();
      ctx.fillStyle = rgbaFromHex(C.shadow, 0.25);
      roundRect(x0 + size * 0.14, y0 + size * 0.58, size * 0.72, size * 0.3, size * 0.12);
      ctx.fill();
      var eyeY = y0 + size * 0.36, eyeDX = size * 0.17;
      ctx.fillStyle = C.white;
      ctx.beginPath(); ctx.arc(screenX - eyeDX, eyeY, size * 0.1, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(screenX + eyeDX, eyeY, size * 0.1, 0, 6.29); ctx.fill();
      ctx.fillStyle = C.eyeDark;
      ctx.beginPath(); ctx.arc(screenX - eyeDX, eyeY, size * 0.05, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(screenX + eyeDX, eyeY, size * 0.05, 0, 6.29); ctx.fill();
    }
    if (g.dist < 6.5) {
      ctx.fillStyle = C.hudText;
      ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(e.type.name.toUpperCase(), screenX, y0 - size * 0.06);
    }
    drawHpPips(e, g, wob);
  }

  function drawSprites() {
    var sortedDecor = decor.slice().sort(function (a, b) {
      var da = (a.x - player.x) * (a.x - player.x) + (a.y - player.y) * (a.y - player.y);
      var db = (b.x - player.x) * (b.x - player.x) + (b.y - player.y) * (b.y - player.y);
      return db - da;
    });
    sortedDecor.forEach(function (d) {
      var g = spriteGeom(d);
      if (!g || isSpriteOccluded(g)) return;
      if (typeof T.drawDecor === "function") T.drawDecor(ctx, d, g, C);
      else drawDecorFromSpec(d, g);
    });

    var sorted = enemies.slice().sort(function (a, b) {
      var da = (a.x - player.x) * (a.x - player.x) + (a.y - player.y) * (a.y - player.y);
      var db = (b.x - player.x) * (b.x - player.x) + (b.y - player.y) * (b.y - player.y);
      return db - da;
    });
    sorted.forEach(function (e) {
      var g = spriteGeom(e);
      if (!g || isSpriteOccluded(g)) return;
      var wob = Math.sin(performance.now() / 280 + e.wob) * g.size * 0.02;
      if (e.friend) {
        if (typeof T.drawFriend === "function") T.drawFriend(ctx, e, g, wob, C, UI.friendLabel);
        else drawFriendFromSpec(e, g, wob, UI.friendLabel);
        return;
      }
      if (typeof T.drawEnemy === "function") {
        T.drawEnemy(ctx, e, g, wob, C);
        drawHpPips(e, g, wob);
      } else {
        drawDefaultEnemy(e, g, wob);
      }
    });
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawWeapon() {
    if (typeof T.drawWeapon === "function") {
      T.drawWeapon(ctx, { W: W, H: H, mouse: mouse, recoil: player.recoil, bob: player.bob }, C);
      return;
    }
    var rec = player.recoil;
    ctx.save();
    if (mouse.seen || state.pointerLocked) {
      var wx = state.pointerLocked ? W * 0.56 : mouse.x;
      var wy = state.pointerLocked ? H * 0.84 : mouse.y;
      ctx.translate(wx, wy + rec * 6);
      ctx.rotate(-0.45 - rec * 0.55);
      ctx.fillStyle = C.weaponHandle;
      ctx.fillRect(17, 5, 9, 50);
      ctx.fillStyle = C.accent;
      roundRect(-29, -14, 58, 27, 6);
      ctx.fill();
      ctx.fillStyle = C.weaponShade;
      ctx.fillRect(-29, 5, 58, 6);
    } else {
      var bobY = Math.sin(player.bob) * 5;
      var recPx = rec * 16;
      ctx.translate(W / 2, H + recPx * 0.4 + bobY + recPx);
      ctx.rotate(-0.12 - rec * 0.25);
      ctx.fillStyle = C.weaponHandle;
      ctx.fillRect(-6, -84, 12, 84);
      ctx.fillStyle = C.accent;
      roundRect(-40, -118, 80, 36, 8);
      ctx.fill();
      ctx.fillStyle = C.weaponShade;
      ctx.fillRect(-40, -90, 80, 8);
    }
    ctx.restore();
  }

  function drawEffects() {
    particles.forEach(function (p) {
      ctx.globalAlpha = 1 - p.life / p.max;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    });
    ctx.globalAlpha = 1;
    floaters.forEach(function (f) {
      ctx.globalAlpha = 1 - f.life / f.max;
      ctx.fillStyle = C.accent;
      ctx.font = "700 26px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;
  }


  function drawReticle() {
    if (!state || state.mode !== "run" || state.paused) return;
    if (!mouse.seen && !state.pointerLocked) return;
    var ax = state.pointerLocked ? W / 2 : mouse.x;
    var ay = state.pointerLocked ? H / 2 : mouse.y;
    var target = targetAt(ax, ay);

    ctx.save();
    if (target && target.friend) {
      var pulse = 1 + Math.sin(performance.now() / 110) * 0.12;
      var rad = 16 * pulse;
      var warnCol = C.reticleWarn || mixRgb(C.wallB, C.accent, 0.25);
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgbaFromHex(C.shadow, 0.65);
      ctx.beginPath(); ctx.arc(ax, ay, rad + 1, 0, 6.29); ctx.stroke();
      ctx.strokeStyle = warnCol;
      ctx.beginPath(); ctx.arc(ax, ay, rad, 0, 6.29); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax - rad * 0.72, ay - rad * 0.72);
      ctx.lineTo(ax + rad * 0.72, ay + rad * 0.72);
      ctx.stroke();
      ctx.fillStyle = C.white;
      ctx.font = "700 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("NO", ax, ay - rad - 5);
    } else if (target) {
      var b = 12;
      var t = 5;
      var threatCol = C.reticleThreat || C.accent;
      ctx.strokeStyle = threatCol;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      // Tightened corner brackets
      ctx.moveTo(ax - b, ay - b + t); ctx.lineTo(ax - b, ay - b); ctx.lineTo(ax - b + t, ay - b);
      ctx.moveTo(ax + b - t, ay - b); ctx.lineTo(ax + b, ay - b); ctx.lineTo(ax + b, ay - b + t);
      ctx.moveTo(ax - b, ay + b - t); ctx.lineTo(ax - b, ay + b); ctx.lineTo(ax - b + t, ay + b);
      ctx.moveTo(ax + b - t, ay + b); ctx.lineTo(ax + b, ay + b); ctx.lineTo(ax + b, ay + b - t);
      ctx.stroke();
      ctx.fillStyle = C.white;
      ctx.beginPath(); ctx.arc(ax, ay, 2.5, 0, 6.29); ctx.fill();
    } else {
      var n = 8, g = 3;
      ctx.strokeStyle = rgbaFromHex(C.hudText, 0.85);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(ax - n, ay); ctx.lineTo(ax - g, ay);
      ctx.moveTo(ax + g, ay); ctx.lineTo(ax + n, ay);
      ctx.moveTo(ax, ay - n); ctx.lineTo(ax, ay - g);
      ctx.moveTo(ax, ay + g); ctx.lineTo(ax, ay + n);
      ctx.stroke();
      ctx.fillStyle = rgbaFromHex(C.accent, 0.9);
      ctx.beginPath(); ctx.arc(ax, ay, 1.8, 0, 6.29); ctx.fill();
    }

    if (state.hitMarker > 0) {
      var a = clamp(state.hitMarker / 0.18, 0, 1);
      var d0 = 5, d1 = 13 + (1 - a) * 5;
      ctx.globalAlpha = a;
      ctx.strokeStyle = state.hitMarkerFriend ? (C.reticleWarn || C.wallB) : C.white;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax - d1, ay - d1); ctx.lineTo(ax - d0, ay - d0);
      ctx.moveTo(ax + d1, ay - d1); ctx.lineTo(ax + d0, ay - d0);
      ctx.moveTo(ax - d1, ay + d1); ctx.lineTo(ax - d0, ay + d0);
      ctx.moveTo(ax + d1, ay + d1); ctx.lineTo(ax + d0, ay + d0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateHud() {
    $("hud-score").textContent = player.score;
    if (state.endless) {
      $("hud-level").textContent = "E" + state.level;
    } else {
      $("hud-level").textContent = state.level === T.runLength + 1 ? UI.finalBadge : state.level + " / " + T.runLength;
    }
    $("hud-health").style.width = clamp(player.health, 0, 100) + "%";
    $("hud-quip").textContent = state.quip || "";
    $("hud-mess").textContent = state.meter + "%";
    var comboEl = $("hud-combo");
    if (comboEl) {
      comboEl.textContent = state.comboMult + "x (" + state.combo + ")";
      if (state.comboMult >= 3) comboEl.classList.add("hot");
      else comboEl.classList.remove("hot");
    }
    var total = T.playerStart.y - T.doorY;
    var done = T.playerStart.y - player.y;
    $("hud-door").style.width = clamp((done / total) * 100, 0, 100) + "%";
  }

  function updateDebugOverlay() {
    var box = $("debug-overlay");
    if (!box || !state || !state.debug) return;
    var activeEnemies = 0, activeFriends = 0;
    for (var i = 0; i < enemies.length; i++) {
      if (enemies[i].friend) activeFriends += 1;
      else activeEnemies += 1;
    }
    box.textContent =
      "FPS: " + perf.fps.toFixed(0) + " (" + perf.frameMs.toFixed(1) + " ms)\n" +
      "theme: " + T.id + "\n" +
      "mode: " + state.mode + (state.endless ? " / endless" : " / story") + " · aim: " + (state.pointerLocked ? "lock" : "free") + (state.paused ? " [PAUSED]" : "") + "\n" +
      "crossing: " + state.level + " · rays: " + perf.rayCount + "\n" +
      "sprites: " + activeEnemies + " foes / " + activeFriends + " friends\n" +
      "combo: " + state.combo + " (" + state.comboMult + "x) · max: " + state.maxCombo;
  }

  function loop(ts) {
    var rawMs = lastTime ? (ts - lastTime) : 16.7;
    var dt = Math.min(0.05, rawMs / 1000 || 0);
    lastTime = ts;
    perf.accMs += rawMs;
    perf.accFrames += 1;
    if (ts - perf.lastReport >= 250) {
      perf.frameMs = perf.accMs / Math.max(1, perf.accFrames);
      perf.fps = perf.frameMs > 0 ? Math.min(240, 1000 / perf.frameMs) : 60;
      perf.accMs = 0;
      perf.accFrames = 0;
      perf.lastReport = ts;
      updateDebugOverlay();
    }
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function canvasPoint(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    return { x: (clientX - r.left) * (W / r.width), y: (clientY - r.top) * (H / r.height) };
  }

  window.addEventListener("keydown", function (ev) {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].indexOf(ev.code) !== -1) ev.preventDefault();
    keys[ev.code] = true;
    if (ev.code === "KeyM") { toggleMute(); return; }
    if (ev.code === "KeyL") { togglePointerLock(); return; }
    if (ev.code === "KeyP" || ev.code === "Escape") { togglePause(); return; }
    if (ev.code === "Backquote") { toggleDebug(); return; }
    if (ev.code === "Space") {
      if (state.mode === "title") startGame();
      else if (!state.paused) fire();
    }
  });
  window.addEventListener("keyup", function (ev) { keys[ev.code] = false; });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state && state.mode === "run" && !state.paused) {
      togglePause(true);
    }
  });
  window.addEventListener("blur", function () {
    if (state && state.mode === "run" && !state.paused) {
      togglePause(true);
    }
  });

  canvas.addEventListener("mousemove", function (ev) {
    if (state && state.pointerLocked && state.mode === "run" && !state.paused) {
      var sens = (RUN.pointerSensitivity || 0.012);
      var dx = (ev.movementX || 0) * sens;
      var nx = player.x + dx;
      if (!isWall(nx + Math.sign(dx || 1) * 0.22, player.y)) player.x = nx;
      return;
    }
    var p = canvasPoint(ev.clientX, ev.clientY);
    mouse.x = p.x; mouse.y = p.y; mouse.seen = true;
  });
  canvas.addEventListener("mousedown", function (ev) {
    if (state && state.pointerLocked) {
      if (state.mode === "title") { startGame(); return; }
      if (state.paused) return;
      fireAt(W / 2, H / 2);
      return;
    }
    var p = canvasPoint(ev.clientX, ev.clientY);
    mouse.x = p.x; mouse.y = p.y; mouse.seen = true;
    if (state.mode === "title") { startGame(); return; }
    if (state.paused) return;
    fireAt(p.x, p.y);
  });

  document.addEventListener("pointerlockchange", function () {
    if (!state) return;
    state.pointerLocked = (document.pointerLockElement === canvas);
    updateLockButton();
    updateCursorClass();
  });
  document.addEventListener("pointerlockerror", function () {
    if (!state) return;
    state.pointerLocked = false;
    state.quip = UI.lockBlockedMsg || "Pointer lock blocked in this view; staying on free cursor.";
    updateLockButton();
    updateCursorClass();
    updateHud();
  });

  // Direct tap-to-strike on touch screens; steering lives on edge buttons.
  canvas.addEventListener("touchstart", function (ev) {
    ev.preventDefault();
    if (ev.touches.length === 0) return;
    var touch = ev.touches[0];
    var p = canvasPoint(touch.clientX, touch.clientY);
    mouse.x = p.x; mouse.y = p.y; mouse.seen = true;
    if (state.mode === "title") { startGame(); return; }
    if (state.paused) return;
    fireAt(p.x, p.y);
  }, { passive: false });

  function bindSteerButton(id, dir) {
    var btn = $(id);
    if (!btn) return;
    btn.addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      if (!state.paused) state.touchSteer = dir;
    });
    btn.addEventListener("pointerup", function () { state.touchSteer = 0; });
    btn.addEventListener("pointerleave", function () { state.touchSteer = 0; });
    btn.addEventListener("pointercancel", function () { state.touchSteer = 0; });
  }

  bindSteerButton("touch-left", -1);
  bindSteerButton("touch-right", 1);

  if ($("hud-lock")) $("hud-lock").addEventListener("click", togglePointerLock);
  if ($("hud-mute")) $("hud-mute").addEventListener("click", toggleMute);
  if ($("hud-pause")) $("hud-pause").addEventListener("click", function () { togglePause(); });
  if ($("hud-endless")) $("hud-endless").addEventListener("click", toggleEndless);
  if ($("pause-btn")) $("pause-btn").addEventListener("click", function () { togglePause(false); });
  $("overlay-btn").addEventListener("click", function () {
    if (state.mode === "verdict") nextStage();
    else startGame();
  });

  // Built-in QA debug handle for Chrome DevTools verification.
  window.QB_DEBUG = {
    getThemeId: function () { return T.id; },
    getMetrics: function () {
      return {
        fps: Math.round(perf.fps),
        frameMs: Number(perf.frameMs.toFixed(2)),
        rays: perf.rayCount,
        sprites: enemies.length,
        combo: state.combo,
        maxCombo: state.maxCombo,
        comboMult: state.comboMult,
        crossing: state.level,
        mode: state.mode,
        endless: state.endless,
        paused: state.paused,
        aim: state.pointerLocked ? "lock" : "free"
      };
    },
    getState: function () { return state; },
    toggle: function () { toggleDebug(); },
    setDebug: function (v) { toggleDebug(Boolean(v)); },
    togglePause: function () { togglePause(); },
    toggleEndless: function () { toggleEndless(); },
    toggleLock: function () { togglePointerLock(); }
  };

  reset();
  buildTextures();
  applyCssTheme();
  $("overlay").classList.add("hidden");
  $("hud").classList.remove("hidden");
  requestAnimationFrame(loop);
})();
