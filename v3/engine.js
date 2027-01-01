// SLOP HUNT engine v3 — corridor runner on the lean raycaster.
// Brand-agnostic: names, colors, quips, enemies, tuning & the floor plan come from QB_THEME.
// The corridor runs forward on its own. The player steers left & right (A/D or arrow keys),
// swings the gavel with Space or a click. Reach the golden door to clear the level.
(function () {
  "use strict";

  var T = window.QB_THEME_V3;
  var MAP = T.map, MW = MAP[0].length, MH = MAP.length;
  var RUN = T.run;

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var FOV = Math.PI / 3;
  var DIR = -Math.PI / 2; // always facing the door (north)

  var player, enemies, keys, state, zbuf;
  var particles = [], floaters = [];
  var decor = [];
  var mouse = { x: W / 2, y: H * 0.78, seen: false };
  var audioCtx = null;
  var lastTime = 0;

  // Tiny synthesized effects — no audio assets, so a re-skin stays one file deep.
  function sfx(kind) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t0 = audioCtx.currentTime;
      if (kind === "kill") {
        var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(320, t0);
        osc.frequency.exponentialRampToValueAtTime(55, t0 + 0.16);
        gain.gain.setValueAtTime(0.12, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + 0.2);
      } else {
        var o2 = audioCtx.createOscillator(), g2 = audioCtx.createGain();
        o2.type = "square";
        o2.frequency.setValueAtTime(190, t0);
        g2.gain.setValueAtTime(0.07, t0);
        g2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
        o2.connect(g2); g2.connect(audioCtx.destination);
        o2.start(t0); o2.stop(t0 + 0.06);
      }
    } catch (e) { /* sound is a garnish, never a blocker */ }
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
        color: Math.random() < 0.3 ? "#ffffff" : color,
        size: 3 + Math.random() * Math.max(4, g.size * 0.09)
      });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Stream chat: a character, not a decoration. It reacts to what the run does.
  function chatLine(kind) {
    var pool = (T.chat && T.chat[kind]) || [];
    if (!pool.length) return;
    var c = pick(pool);
    var box = $("chat");
    if (!box) return;
    var d = document.createElement("div");
    var u = document.createElement("span");
    u.className = "u";
    u.textContent = c[0] + ":";
    d.appendChild(u);
    d.appendChild(document.createTextNode(" " + c[1]));
    if (kind === "breach" || kind === "ratHit" || kind === "lose") d.classList.add("bad");
    if (kind === "kill" || kind === "ratSafe" || kind === "win" || kind === "verdictGreat") d.classList.add("good");
    box.appendChild(d);
    while (box.children.length > 6) box.removeChild(box.firstChild);
  }
  function maybeChat(kind, p) { if (Math.random() < p) chatLine(kind); }
  function pitchFor(level) {
    var p = T.pitches || [];
    return p[Math.min(level - 1, p.length - 1)] || "";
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
    var dist = side === 0 ? sideX - dDX : sideY - dDY;
    return { dist: Math.max(dist, 0.0001), side: side, tile: tile };
  }

  function reset() {
    player = { x: T.playerStart.x, y: T.playerStart.y, health: 100, score: 0, recoil: 0, bob: 0, traveled: 0 };
    enemies = [];
    decor = [];
    particles = [];
    floaters = [];
    keys = {};
    state = { mode: "title", level: 1, fireCooldown: 0, bannerTimer: 0, spawnIn: 6, quip: "", touchSteer: 0, shake: 0, ratIn: 5,
      shots: 0, hits: 0, kills: 0, ratsSpared: 0, ratsHit: 0, cKills: 0, cRatHit: false, cHealthLost: 0, mess: 0, decorIn: 3, decorCount: 0 };
    zbuf = new Array(W);
  }

  function speed() { return RUN.baseSpeed + (state.level - 1) * RUN.speedPerLevel; }
  function spawnGap() {
    if (state.level === (T.runLength || 8) + 1) return 1.3;
    return Math.max(1.6, RUN.spawnEveryTiles - (state.level - 1) * RUN.spawnTighten);
  }

  function rankFor(score) {
    var ranks = T.ranks || [];
    for (var i = 0; i < ranks.length; i++) if (score >= ranks[i].min) return ranks[i].name;
    return "Unranked";
  }

  function runStatsText(cleared) {
    var acc = state.shots > 0 ? Math.round((state.hits / state.shots) * 100) : 100;
    return "Score " + player.score +
      "\nCrossings cleared: " + cleared + " of " + ((T.runLength || 8) + 1) +
      "\nSlop cleared: " + state.kills +
      "\nRats spared: " + state.ratsSpared + " · Rats hit: " + state.ratsHit +
      "\nGavel accuracy: " + acc + "%";
  }

  function startGame() {
    reset();
    beginLevel();
    $("overlay").classList.add("hidden");
    $("hud").classList.remove("hidden");
    var box = $("chat");
    if (box) box.innerHTML = "";
    chatLine("start");
    chatLine("start");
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
    state.quip = pick(T.levelQuips);
    state.cKills = 0;
    state.cRatHit = false;
    state.cHealthLost = 0;
  }

  // The door moment: every corridor ends face to face with the Gatekeeper.
  function levelCleared() {
    player.score += 250;
    state.mess = Math.min(100, state.mess + 9);
    var runLength = T.runLength || 8;
    if (state.level === runLength + 1) { endRun(true); return; }
    var tier = state.cRatHit || state.cHealthLost >= 25 ? "rough" : (state.cKills >= 6 ? "great" : "ok");
    var lines = (T.verdicts && T.verdicts[tier]) || [T.doorQuip];
    state.mode = "verdict";
    chatLine(tier === "great" ? "verdictGreat" : (tier === "ok" ? "verdictOk" : "verdictRough"));
    $("overlay-title").textContent = "CROSSING " + state.level + " OF " + runLength + " — DOOR VERDICT";
    $("overlay-text").textContent = "Submission judged: \"" + pitchFor(state.level) + "\"\nThe Gatekeeper: \"" + pick(lines) + "\"\n+250 · Score: " + player.score;
    $("overlay-btn").textContent = state.level === runLength ? "Enter " + (T.finalistName || "The Finalist Round") : "Next corridor";
    $("overlay").classList.remove("hidden");
  }

  function nextCorridor() {
    state.level += 1;
    player.health = Math.min(100, player.health + RUN.doorHeal);
    beginLevel();
    $("overlay").classList.add("hidden");
  }

  function endRun(won) {
    state.mode = "runover";
    chatLine(won ? "win" : "lose");
    var cleared = won ? (T.runLength || 8) + 1 : state.level - 1;
    var closer = state.ratsHit === 0 && won ? "A clean stream. The rat is proud." :
      (state.ratsHit >= 2 ? "The rat has notes. The rat always has notes." :
      (state.mess >= 70 ? "The room looks like the run felt." : "Chat is already asking for the next one."));
    var card = "\n— CLIP CARD —\nJudged " + cleared + " submissions · cleared " + state.kills + " slop · spared " + state.ratsSpared + " rats" +
      (state.ratsHit > 0 ? " · hit " + state.ratsHit + " (we do not talk about it)" : "") +
      "\nRoom mess at the end: " + state.mess + "% · " + closer;
    $("overlay-title").textContent = won ? "RUN COMPLETE — " + rankFor(player.score).toUpperCase() : "THE SLOP PREVAILS";
    $("overlay-text").textContent = (won ? "The Gatekeeper nods. The run stands." : T.gameOverQuip) + "\n" + runStatsText(cleared) + card;
    $("overlay-btn").textContent = "Run it again";
    $("overlay").classList.remove("hidden");
  }

  function spawnRat() {
    var fromLeft = Math.random() < 0.5;
    var dirSign = fromLeft ? 1 : -1;
    enemies.push({
      x: fromLeft ? 1.15 : MW - 1.15,
      y: player.y - (5 + Math.random() * 8),
      hp: 1, type: T.friend, flash: 0, wob: Math.random() * 6.28,
      friend: true, vx: dirSign * (2.0 + Math.random() * 0.9), passed: false
    });
  }

  // The bedroom streams past: furniture against the walls, on both sides.
  var DECOR_TYPES = ["bed", "desk", "chair", "fridge", "cans"];
  function spawnDecor() {
    var left = state.decorCount % 2 === 0;
    decor.push({
      x: left ? 1.02 : MW - 1.02,
      y: player.y - (14 + Math.random() * 3),
      type: DECOR_TYPES[state.decorCount % DECOR_TYPES.length]
    });
    state.decorCount += 1;
  }

  function spawnEnemy() {
    var roll = Math.random();
    var type = T.enemies[0];
    if (state.level >= 2 && roll < 0.32) type = T.enemies[1];
    if (state.level >= 3 && roll > 0.8) type = T.enemies[2];
    var ahead = 15 + Math.random() * 3;
    enemies.push({ x: 1.6 + Math.random() * (MW - 3.2), y: player.y - ahead, hp: type.hp, type: type, flash: 0, wob: Math.random() * 6.28, passed: false });
  }

  function update(dt) {
    if (state.mode === "title" || state.mode === "over" || state.mode === "verdict" || state.mode === "runover") return;
    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    player.recoil = Math.max(0, player.recoil - dt * 6);
    state.shake = Math.max(0, state.shake - dt * 5);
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

    // The corridor banner rides along — the run never freezes for it.
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    // Steering: left & right only.
    var steer = 0;
    if (keys["KeyA"] || keys["ArrowLeft"] || state.touchSteer < 0) steer -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || state.touchSteer > 0) steer += 1;
    if (steer !== 0) {
      var nx = player.x + steer * RUN.steerSpeed * dt;
      if (!isWall(nx + Math.sign(steer) * 0.22, player.y)) player.x = nx;
    }

    // The corridor runs.
    var step = speed() * dt;
    player.y -= step;
    player.traveled += step;
    player.bob += dt * 9;

    // Spawning by distance.
    state.spawnIn -= step;
    if (state.spawnIn <= 0) { spawnEnemy(); state.spawnIn = spawnGap() * (0.75 + Math.random() * 0.5); }
    state.decorIn -= step;
    if (state.decorIn <= 0) { spawnDecor(); state.decorIn = 6 + Math.random() * 3; }
    for (var di = decor.length - 1; di >= 0; di--) {
      if (player.y - decor[di].y < -1.6) decor.splice(di, 1);
    }
    state.ratIn -= dt;
    if (state.ratIn <= 0) { spawnRat(); state.ratIn = 6 + Math.random() * 6; }

    // Enemies: drift toward the player's lane, then meet their judgment.
    for (var i = enemies.length - 1; i >= 0; i--) {
      var e = enemies[i];
      e.flash = Math.max(0, e.flash - dt);
      if (e.friend) {
        e.x += e.vx * dt;
        var crossed = (e.vx > 0 && e.x > MW - 1.05) || (e.vx < 0 && e.x < 1.05);
        if (crossed) {
          state.ratsSpared += 1;
          chatLine("ratSafe");
          player.score += 50;
          var rg = spriteGeom(e);
          if (rg) floaters.push({ x: rg.screenX, y: rg.y0, life: 0, max: 0.9, text: "+50" });
          state.quip = T.ratSafeQuip;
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
      var rel = player.y - e.y; // positive while the enemy is still ahead
      if (!e.passed && rel < 0.35) {
        e.passed = true;
        if (Math.abs(e.x - player.x) < 0.62) {
          player.health -= 12;
          state.cHealthLost += 12;
          state.mess = Math.min(100, state.mess + 4);
          chatLine("breach");
          state.quip = T.breachQuip;
          enemies.splice(i, 1);
          if (player.health <= 0) { gameOver(); return; }
          continue;
        }
      }
      if (rel < -1.2) {
        player.score += 25;
        state.quip = T.dodgeQuip + " +25";
        maybeChat("dodge", 0.3);
        enemies.splice(i, 1);
      }
    }

    if (player.y <= T.doorY) { levelCleared(); }
    updateHud();
  }

  // Sprite geometry shared by the renderer & mouse targeting.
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

  function strike(best) {
    if (!best) return;
    state.hits += 1;
    var g = spriteGeom(best);
    if (best.friend) {
      state.cRatHit = true;
      state.ratsHit += 1;
      chatLine("ratHit");
      player.score = Math.max(0, player.score - 150);
      state.quip = T.ratHitQuip;
      if (g) {
        burst(g, best.type.color, 10, 170);
        floaters.push({ x: g.screenX, y: g.y0, life: 0, max: 0.9, text: "-150" });
      }
      state.shake = 1;
      sfx("hit");
      enemies.splice(enemies.indexOf(best), 1);
      return;
    }
    best.hp -= 1;
    best.flash = 0.12;
    if (best.hp <= 0) {
      state.kills += 1;
      state.cKills += 1;
      maybeChat("kill", 0.4);
      player.score += best.type.score;
      state.quip = pick(T.hitQuips) + "  — " + best.type.name + " removed. +" + best.type.score;
      if (g) {
        burst(g, best.type.color, 18, 260);
        floaters.push({ x: g.screenX, y: g.y0 + g.size * 0.3, life: 0, max: 0.9, text: "+" + best.type.score });
      }
      state.shake = 1;
      sfx("kill");
      enemies.splice(enemies.indexOf(best), 1);
    } else {
      if (g) burst(g, best.type.color, 6, 150);
      sfx("hit");
    }
  }

  // Keyboard swing: hits whatever is in your lane, right in front of you.
  function fire() {
    if (state.mode !== "run") return;
    if (state.fireCooldown > 0) return;
    state.fireCooldown = 0.28;
    state.shots += 1;
    player.recoil = 1;
    var best = null, bestRel = 1e9;
    enemies.forEach(function (e) {
      var rel = player.y - e.y;
      if (rel < 0.3 || rel > 2.2) return;
      if (Math.abs(e.x - player.x) > 0.88) return;
      if (rel < bestRel) { bestRel = rel; best = e; }
    });
    strike(best);
  }

  // Mouse swing: the gavel follows the pointer — click the slop itself.
  function fireAt(px, py) {
    if (state.mode !== "run") return;
    if (state.fireCooldown > 0) return;
    state.fireCooldown = 0.28;
    state.shots += 1;
    player.recoil = 1;
    var best = null, bestDist = 1e9;
    enemies.forEach(function (e) {
      var g = spriteGeom(e);
      if (!g) return;
      if (px < g.screenX - g.size / 2 || px > g.screenX + g.size / 2) return;
      if (py < g.y0 || py > g.y0 + g.size) return;
      if (player.y - e.y < 0.25) return;
      if (g.dist < bestDist) { bestDist = g.dist; best = e; }
    });
    strike(best);
  }

  function gameOver() { endRun(false); }

  function render() {
    ctx.fillStyle = T.colors.ceiling;
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = T.colors.floor;
    ctx.fillRect(0, H / 2, W, H / 2);
    // Scrolling floor stripes: the ground itself proves you are moving.
    ctx.fillStyle = T.colors.stripe;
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
    for (var col = 0; col < W; col += step) {
      var camX = 2 * col / W - 1;
      var ang = DIR + Math.atan(camX * Math.tan(FOV / 2));
      var ray = castRay(ang);
      var corrected = ray.dist * Math.cos(ang - DIR);
      zbuf[col] = corrected; if (col + 1 < W) zbuf[col + 1] = corrected;
      var lineH = H / corrected;
      var y0 = (H - lineH) / 2;
      var base = ray.tile === 3 ? T.colors.wallGold : (ray.tile === 2 ? T.colors.wallB : T.colors.wallA);
      var shade = clamp(1 - corrected / 16, 0.25, 1);
      if (ray.side === 1) shade *= 0.72;
      ctx.fillStyle = shadeColor(base, shade);
      ctx.fillRect(col, y0, step, lineH);
    }
    drawSprites();
    drawWeapon();
    drawEffects();
    ctx.restore();
    if (state.mode === "run" && state.bannerTimer > 0) {
      ctx.fillStyle = "rgba(10,8,4,0.45)";
      ctx.fillRect(0, H * 0.36, W, 106);
      ctx.fillStyle = T.colors.accent;
      ctx.font = "700 34px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.level === (T.runLength || 8) + 1 ? (T.finalistName || "The Finalist Round").toUpperCase() : "THE BEDROOM — CROSSING " + state.level + " OF " + (T.runLength || 8), W / 2, H * 0.36 + 36);
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "600 16px 'Segoe UI', sans-serif";
      ctx.fillText("Now judging: " + pitchFor(state.level), W / 2, H * 0.36 + 60);
      ctx.font = "italic 16px 'Segoe UI', sans-serif";
      ctx.fillText(state.quip, W / 2, H * 0.36 + 82);
    }
  }

  function shadeColor(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function drawSprites() {
    var sortedDecor = decor.slice().sort(function (a, b) {
      var da = (a.x - player.x) * (a.x - player.x) + (a.y - player.y) * (a.y - player.y);
      var db = (b.x - player.x) * (b.x - player.x) + (b.y - player.y) * (b.y - player.y);
      return db - da;
    });
    sortedDecor.forEach(function (d) {
      var g = spriteGeom(d);
      if (!g) return;
      var centerCol = clamp(Math.floor(g.screenX), 0, W - 1);
      if (zbuf[centerCol] < g.corrected - 0.3 && g.dist > 1.2) return;
      drawDecor(d, g);
    });
    var sorted = enemies.slice().sort(function (a, b) {
      var da = (a.x - player.x) * (a.x - player.x) + (a.y - player.y) * (a.y - player.y);
      var db = (b.x - player.x) * (b.x - player.x) + (b.y - player.y) * (b.y - player.y);
      return db - da;
    });
    sorted.forEach(function (e) {
      var g = spriteGeom(e);
      if (!g) return;
      var dist = g.dist, corrected = g.corrected;
      var size = g.size;
      var screenX = g.screenX;
      var x0 = screenX - size / 2, y0 = g.y0;
      var centerCol = clamp(Math.floor(screenX), 0, W - 1);
      if (zbuf[centerCol] < corrected - 0.3 && dist > 1.2) return;
      var wob = Math.sin(performance.now() / 280 + e.wob) * size * 0.02;
      if (e.friend) {
        drawRat(e, g, wob);
        return;
      }
      ctx.fillStyle = e.flash > 0 ? "#ffffff" : e.type.color;
      roundRect(x0, y0 + wob, size, size, size * 0.18);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      roundRect(x0 + size * 0.14, y0 + size * 0.58 + wob, size * 0.72, size * 0.3, size * 0.12);
      ctx.fill();
      var eyeY = y0 + size * 0.36 + wob, eyeDX = size * 0.17;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(screenX - eyeDX, eyeY, size * 0.1, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(screenX + eyeDX, eyeY, size * 0.1, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#14100a";
      ctx.beginPath(); ctx.arc(screenX - eyeDX, eyeY, size * 0.05, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(screenX + eyeDX, eyeY, size * 0.05, 0, 6.29); ctx.fill();
      if (dist < 6.5) {
        ctx.fillStyle = T.colors.hudText;
        ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(e.type.name.toUpperCase(), screenX, y0 - size * 0.06 + wob);
      }
    });
  }

  // Bedroom furniture, drawn flat like everything else in the room.
  function drawDecor(d, g) {
    var size = g.size;
    var groundY = g.y0 + size;
    var w = size * 1.45, h = size * 0.62;
    var x0 = g.screenX - w / 2, topY = groundY - h;
    if (d.type === "bed") {
      ctx.fillStyle = "#cfc4a8";
      ctx.fillRect(x0, groundY - h * 0.42, w, h * 0.42);
      ctx.fillStyle = "#7a2e2e";
      ctx.fillRect(x0 + w * 0.3, groundY - h * 0.42, w * 0.7, h * 0.3);
      ctx.fillStyle = "#f3e9d2";
      ctx.fillRect(x0 + w * 0.04, groundY - h * 0.52, w * 0.2, h * 0.16);
      ctx.fillStyle = "#4a3a1c";
      ctx.fillRect(x0, groundY - h * 0.06, w, h * 0.06);
    } else if (d.type === "desk") {
      ctx.fillStyle = "#5a4632";
      ctx.fillRect(x0, groundY - h * 0.5, w, h * 0.09);
      ctx.fillRect(x0 + w * 0.05, groundY - h * 0.5, w * 0.06, h * 0.5);
      ctx.fillRect(x0 + w * 0.89, groundY - h * 0.5, w * 0.06, h * 0.5);
      ctx.fillStyle = "#14100a";
      ctx.fillRect(g.screenX - w * 0.21, topY, w * 0.42, h * 0.52);
      ctx.fillStyle = "#bfe6ff";
      ctx.fillRect(g.screenX - w * 0.18, topY + h * 0.05, w * 0.36, h * 0.42);
    } else if (d.type === "chair") {
      ctx.fillStyle = "#4c7fae";
      ctx.fillRect(x0 + w * 0.22, groundY - h * 0.38, w * 0.56, h * 0.38);
      ctx.fillRect(x0 + w * 0.22, topY + h * 0.1, w * 0.56, h * 0.3);
      ctx.fillStyle = "#b06fc0";
      ctx.beginPath(); ctx.arc(g.screenX - w * 0.08, groundY - h * 0.42, w * 0.13, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#7fae4c";
      ctx.beginPath(); ctx.arc(g.screenX + w * 0.1, groundY - h * 0.46, w * 0.11, 0, 6.29); ctx.fill();
    } else if (d.type === "fridge") {
      ctx.fillStyle = "#d8d8d8";
      ctx.fillRect(x0 + w * 0.18, topY - h * 0.25, w * 0.64, h * 1.25);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(x0 + w * 0.18, topY + h * 0.18, w * 0.64, h * 0.04);
      ctx.fillRect(x0 + w * 0.72, topY + h * 0.28, w * 0.04, h * 0.3);
    } else {
      // cans: a small skyline of bad decisions
      ctx.fillStyle = "#8a8f96";
      [-0.26, -0.09, 0.08, 0.25].forEach(function (o, i) {
        var cw = w * 0.13, ch = h * (0.3 + (i % 3) * 0.09);
        ctx.fillRect(g.screenX + o * w - cw / 2, groundY - ch, cw, ch);
      });
      ctx.fillStyle = "#ffb35e";
      ctx.fillRect(g.screenX + w * 0.3, groundY - h * 0.07, w * 0.16, h * 0.07);
    }
  }

  // Rats are drawn low & long, with a tail — friends read differently from slop at a glance.
  function drawRat(e, g, wob) {
    var size = g.size;
    var cx = g.screenX, groundY = g.y0 + size;
    var bodyW = size * 0.62, bodyH = size * 0.24;
    var by = groundY - bodyH + wob;
    var facing = e.vx > 0 ? 1 : -1;
    ctx.strokeStyle = e.flash > 0 ? "#ffffff" : "#6e5f4c";
    ctx.lineWidth = Math.max(2, size * 0.035);
    ctx.beginPath();
    ctx.moveTo(cx - facing * bodyW * 0.5, by + bodyH * 0.45);
    ctx.quadraticCurveTo(cx - facing * bodyW * 0.95, by + bodyH * 0.1, cx - facing * bodyW * 1.15, by + bodyH * 0.55);
    ctx.stroke();
    ctx.fillStyle = e.flash > 0 ? "#ffffff" : e.type.color;
    ctx.beginPath();
    ctx.ellipse(cx, by + bodyH / 2, bodyW / 2, bodyH / 2, 0, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.52, by + bodyH * 0.42, bodyH * 0.42, 0, 6.29);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.34, by + bodyH * 0.02, bodyH * 0.2, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = "#14100a";
    ctx.beginPath();
    ctx.arc(cx + facing * bodyW * 0.62, by + bodyH * 0.36, Math.max(1.4, bodyH * 0.07), 0, 6.29);
    ctx.fill();
    if (g.dist < 7) {
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RAT — FRIEND", cx, by - size * 0.08);
    }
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
    var rec = player.recoil;
    ctx.save();
    if (mouse.seen) {
      // The gavel rides the pointer; a swing slams it down & back.
      ctx.translate(mouse.x, mouse.y + rec * 6);
      ctx.rotate(-0.45 - rec * 0.55);
      ctx.fillStyle = "#6b4a2a";
      ctx.fillRect(17, 5, 9, 50);
      ctx.fillStyle = T.colors.accent;
      roundRect(-29, -14, 58, 27, 6);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(-29, 5, 58, 6);
    } else {
      var bobY = Math.sin(player.bob) * 5;
      var recPx = rec * 16;
      ctx.translate(W / 2, H + recPx * 0.4 + bobY + recPx);
      ctx.rotate(-0.12 - rec * 0.25);
      ctx.fillStyle = "#6b4a2a";
      ctx.fillRect(-6, -84, 12, 84);
      ctx.fillStyle = T.colors.accent;
      roundRect(-40, -118, 80, 36, 8);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(-40, -90, 80, 8);
    }
    ctx.restore();
  }

  function drawEffects() {
    particles.forEach(function (p) {
      var a = 1 - p.life / p.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    });
    ctx.globalAlpha = 1;
    floaters.forEach(function (f) {
      var a = 1 - f.life / f.max;
      ctx.globalAlpha = a;
      ctx.fillStyle = T.colors.accent;
      ctx.font = "700 26px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;
  }

  function updateHud() {
    $("hud-score").textContent = player.score;
    $("hud-level").textContent = state.level === (T.runLength || 8) + 1 ? "FINAL" : state.level + " / " + (T.runLength || 8);
    $("hud-health").style.width = clamp(player.health, 0, 100) + "%";
    $("hud-quip").textContent = state.quip || "";
    $("hud-mess").textContent = state.mess + "%";
    var total = T.playerStart.y - T.doorY;
    var done = T.playerStart.y - player.y;
    $("hud-door").style.width = clamp((done / total) * 100, 0, 100) + "%";
  }

  function loop(ts) {
    var dt = Math.min(0.05, (ts - lastTime) / 1000 || 0);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", function (ev) {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].indexOf(ev.code) !== -1) ev.preventDefault();
    keys[ev.code] = true;
    if (ev.code === "Space") fire();
  });
  window.addEventListener("keyup", function (ev) { keys[ev.code] = false; });
  function canvasPoint(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
  }
  canvas.addEventListener("mousemove", function (ev) {
    var p = canvasPoint(ev);
    mouse.x = p.x; mouse.y = p.y; mouse.seen = true;
  });
  canvas.addEventListener("mousedown", function (ev) {
    var p = canvasPoint(ev);
    mouse.x = p.x; mouse.y = p.y; mouse.seen = true;
    fireAt(p.x, p.y);
  });
  canvas.addEventListener("touchstart", function (ev) {
    ev.preventDefault();
    var r = canvas.getBoundingClientRect();
    var x = (ev.touches[0].clientX - r.left) / r.width;
    if (x < 0.38) state.touchSteer = -1;
    else if (x > 0.62) state.touchSteer = 1;
    else fire();
  }, { passive: false });
  canvas.addEventListener("touchend", function () { state.touchSteer = 0; });
  $("overlay-btn").addEventListener("click", function () {
    if (state.mode === "verdict") nextCorridor();
    else startGame();
  });

  reset();
  $("overlay-title").textContent = T.title;
  $("overlay-text").textContent = T.tagline + " You are " + T.heroName + ". Your weapon: the " + T.weaponName + ".";
  $("overlay-btn").textContent = T.startLabel;
  $("controls-note").textContent = "A / D or arrow keys steer · move the mouse to aim the gavel & click the slop itself · Space swings at your lane · on touch screens, hold the left or right side to steer, tap the middle to swing";
  requestAnimationFrame(loop);
})();
