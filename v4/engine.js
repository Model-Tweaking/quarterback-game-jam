// GRAND THEFT SLOP engine — top-down street runner, old-school style.
// Brand-agnostic: names, colors, quips, enemies, friend & tuning come from QB_THEME.
// The street scrolls on its own. Steer with A/D, arrow keys, the mouse, or touch.
// Splat the slop. Never the rats — the law counts rats in stars.
(function () {
  "use strict";

  var T = window.QB_THEME_V4;
  var RUN = T.run;

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var ROAD_W = 460, RX = (W - ROAD_W) / 2;
  var CAR_W = 46, CAR_H = 76;

  var car, entities, keys, state, particles, floaters;
  var mouse = { x: W / 2, seen: false };
  var audioCtx = null;
  var lastTime = 0;

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function sfx(kind) {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t0 = audioCtx.currentTime;
      function tone(type, f0, f1, dur, vol, when) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f0, t0 + when);
        if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + when + dur);
        g.gain.setValueAtTime(vol, t0 + when);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + when + dur);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0 + when); o.stop(t0 + when + dur + 0.02);
      }
      if (kind === "kill") tone("square", 300, 50, 0.16, 0.11, 0);
      else if (kind === "boost") tone("sawtooth", 110, 320, 0.28, 0.06, 0);
      else if (kind === "hit") tone("square", 180, null, 0.05, 0.07, 0);
      else if (kind === "horn") { tone("square", 349, null, 0.14, 0.09, 0); tone("square", 440, null, 0.14, 0.09, 0); }
      else if (kind === "siren") { tone("square", 660, null, 0.11, 0.08, 0); tone("square", 880, null, 0.11, 0.08, 0.12); tone("square", 660, null, 0.11, 0.08, 0.24); }
    } catch (e) { /* sound is a garnish, never a blocker */ }
  }

  function burst(x, y, color, count, power) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * 6.283, sp = (0.3 + Math.random() * 0.7) * power;
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.35 + Math.random() * 0.25, color: Math.random() < 0.3 ? "#ffffff" : color, size: 3 + Math.random() * 6 });
    }
    if (particles.length > 220) particles.splice(0, particles.length - 220);
  }

  function reset() {
    car = { x: W / 2, y: H - 140, vx: 0, health: 100, score: 0 };
    entities = [];
    particles = [];
    floaters = [];
    keys = {};
    state = { mode: "title", level: 1, stars: 0, distance: 0, scroll: 0, spawnTimer: 0.8, ratTimer: 4, bannerTimer: 0, quip: "", shake: 0, boostT: 0, boostCd: 0, dustT: 0, starFlash: 0, overCause: "", touchSteer: 0 };
  }

  function speed() { return RUN.baseSpeed + (state.level - 1) * RUN.speedPerLevel; }
  function spawnGap() { return Math.max(0.3, RUN.spawnEvery - (state.level - 1) * RUN.spawnTighten); }

  function startGame() {
    reset();
    state.mode = "run";
    state.bannerTimer = 2.0;
    state.quip = pick(T.levelQuips);
    $("overlay").classList.add("hidden");
    $("hud").classList.remove("hidden");
  }

  function levelCleared() {
    car.score += 250;
    car.health = Math.min(100, car.health + RUN.checkpointHeal);
    state.level += 1;
    state.distance = 0;
    entities = [];
    state.bannerTimer = 2.0;
    state.quip = T.doorQuip;
  }

  function spawnEnemy() {
    var roll = Math.random();
    var type = T.enemies[0];
    if (state.level >= 2 && roll < 0.32) type = T.enemies[1];
    if (state.level >= 3 && roll > 0.8) type = T.enemies[2];
    entities.push({ x: RX + 34 + Math.random() * (ROAD_W - 68), y: -50, hp: type.hp, type: type, flash: 0, wob: Math.random() * 6.28, spinT: 0, friend: false });
  }

  function spawnRat() {
    var fromLeft = Math.random() < 0.5;
    entities.push({
      x: fromLeft ? RX - 26 : RX + ROAD_W + 26,
      y: -20 - Math.random() * 60,
      hp: 1, type: T.friend, flash: 0, wob: Math.random() * 6.28, spinT: 0,
      friend: true, vx: (fromLeft ? 1 : -1) * (225 + Math.random() * 60), boosted: false
    });
  }

  // The click verb for this mode: a short boost. Catch the grift, close the gap, live a little.
  function boost() {
    if (state.mode !== "run" || state.boostCd > 0) return;
    state.boostT = 0.45;
    state.boostCd = 0.8;
    sfx("boost");
  }

  // What is under the coupe right now decides how fast the world goes.
  function terrainAt(x) {
    if (x >= RX && x <= RX + ROAD_W) return 1;
    if (x >= RX - 30 && x <= RX + ROAD_W + 30) return 0.92;
    return 0.62;
  }

  function gameOver(cause) {
    state.mode = "over";
    state.overCause = cause;
    $("overlay-title").textContent = cause === "busted" ? "BUSTED" : "WRECKED";
    $("overlay-text").textContent = (cause === "busted" ? T.bustedQuip : T.wreckedQuip) + " Final score: " + car.score + " · Blocks cleared: " + (state.level - 1);
    $("overlay-btn").textContent = "Run it back";
    $("overlay").classList.remove("hidden");
  }

  function update(dt) {
    if (state.mode === "title" || state.mode === "over") return;
    state.boostT = Math.max(0, state.boostT - dt);
    state.boostCd = Math.max(0, state.boostCd - dt);
    state.starFlash = Math.max(0, state.starFlash - dt * 1.6);
    state.shake = Math.max(0, state.shake - dt * 5);
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    var terrain = terrainAt(car.x);
    var spd = speed() * terrain * (state.boostT > 0 ? 1.7 : 1);
    state.distance += spd * dt;
    state.scroll += spd * dt;
    if (terrain < 0.7) {
      state.shake = Math.max(state.shake, 0.22);
      state.dustT -= dt;
      if (state.dustT <= 0) {
        state.dustT = 0.06;
        particles.push({ x: car.x + (Math.random() - 0.5) * 30, y: car.y + CAR_H / 2, vx: (Math.random() - 0.5) * 30, vy: 60, life: 0, max: 0.4, color: "#7a6a4a", size: 4 + Math.random() * 5 });
      }
    }

    // Steering: keys, mouse, or touch — the car is the cursor's business.
    var steer = 0;
    if (keys["KeyA"] || keys["ArrowLeft"] || state.touchSteer < 0) steer -= 1;
    if (keys["KeyD"] || keys["ArrowRight"] || state.touchSteer > 0) steer += 1;
    if (steer !== 0) {
      car.vx = steer * RUN.steerSpeed;
      car.x += car.vx * dt;
    } else if (mouse.seen) {
      var diff = mouse.x - car.x;
      car.vx = clamp(diff * 7, -RUN.steerSpeed * 1.25, RUN.steerSpeed * 1.25);
      car.x += car.vx * dt;
    } else {
      car.vx = 0;
    }
    car.x = clamp(car.x, 178, W - 178);

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) { spawnEnemy(); state.spawnTimer = spawnGap() * (0.7 + Math.random() * 0.6); }
    state.ratTimer -= dt;
    if (state.ratTimer <= 0) { spawnRat(); state.ratTimer = 5 + Math.random() * 5; }

    for (var i = entities.length - 1; i >= 0; i--) {
      var e = entities[i];
      e.flash = Math.max(0, e.flash - dt);
      e.spinT = Math.max(0, e.spinT - dt);
      e.y += spd * dt;
      if (e.friend) {
        e.x += e.vx * dt;
        if ((e.vx > 0 && e.x > RX + ROAD_W + 20) || (e.vx < 0 && e.x < RX - 20)) {
          car.score += 50;
          floaters.push({ x: clamp(e.x, 40, W - 40), y: Math.max(30, e.y), life: 0, max: 0.9, text: "+50" });
          state.quip = T.ratSafeQuip;
          entities.splice(i, 1);
          continue;
        }
      } else if (e.type.drift > 0) {
        var dxp = car.x - e.x;
        e.x += clamp(dxp, -e.type.drift * dt, e.type.drift * dt);
      }
      if (e.y > H + 60) { entities.splice(i, 1); continue; }

      // Collision with the coupe.
      if (Math.abs(e.x - car.x) < CAR_W / 2 + e.type.radius * 0.85 && Math.abs(e.y - car.y) < CAR_H / 2 + e.type.radius * 0.85) {
        if (e.friend) {
          state.stars += 1;
          state.starFlash = 1;
          state.shake = 1;
          state.quip = T.starQuips[state.stars - 1] || T.ratHitQuip;
          burst(e.x, e.y, e.type.color, 12, 200);
          floaters.push({ x: e.x, y: e.y - 16, life: 0, max: 1.1, text: "+1 STAR" });
          sfx("siren");
          entities.splice(i, 1);
          if (state.stars >= 3) { gameOver("busted"); return; }
          continue;
        }
        e.hp -= 1;
        e.flash = 0.12;
        if (e.hp <= 0) {
          car.score += e.type.score;
          state.quip = pick(T.hitQuips) + "  — " + e.type.name + " flattened. +" + e.type.score;
          burst(e.x, e.y, e.type.color, 18, 280);
          floaters.push({ x: e.x, y: e.y - 14, life: 0, max: 0.9, text: "+" + e.type.score });
          state.shake = 1;
          sfx("kill");
          entities.splice(i, 1);
        } else {
          e.y -= 74;
          e.spinT = 0.45;
          car.health -= RUN.griftRamDamage;
          burst(e.x, e.y, e.type.color, 7, 170);
          sfx("hit");
          if (car.health <= 0) { gameOver("wrecked"); return; }
        }
      }
    }

    for (var pi = particles.length - 1; pi >= 0; pi--) {
      var p = particles[pi];
      p.life += dt;
      if (p.life >= p.max) { particles.splice(pi, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt + spd * dt * 0.4;
    }
    for (var fi = floaters.length - 1; fi >= 0; fi--) {
      var f = floaters[fi];
      f.life += dt;
      f.y -= 40 * dt;
      if (f.life >= f.max) floaters.splice(fi, 1);
    }

    if (state.distance >= RUN.levelDistance) levelCleared();
    updateHud();
  }

  function render() {
    // City ground: grass shoulders, then building blocks on both sides.
    ctx.fillStyle = T.colors.grass;
    ctx.fillRect(0, 0, W, H);
    drawBuildings(0, RX - 84);
    drawBuildings(RX + ROAD_W + 84, W);
    ctx.fillStyle = T.colors.sidewalk;
    ctx.fillRect(RX - 26, 0, 26, H);
    ctx.fillRect(RX + ROAD_W, 0, 26, H);

    // The street.
    ctx.fillStyle = T.colors.road;
    ctx.fillRect(RX, 0, ROAD_W, H);
    ctx.fillStyle = T.colors.roadEdge;
    ctx.fillRect(RX, 0, 5, H);
    ctx.fillRect(RX + ROAD_W - 5, 0, 5, H);
    // Crosswalks drifting by.
    ctx.fillStyle = "rgba(232,228,218,0.35)";
    var cw = 1500, off = state ? state.scroll % cw : 0;
    for (var cy = -off; cy < H; cy += cw) {
      for (var stripe = 0; stripe < 6; stripe++) ctx.fillRect(RX + 18 + stripe * 74, cy, 44, 16);
    }
    // Center dashes.
    ctx.fillStyle = T.colors.laneLine;
    var dash = 84, doff = state ? state.scroll % dash : 0;
    for (var dy = -dash + doff; dy < H; dy += dash) ctx.fillRect(W / 2 - 4, dy, 8, 44);

    ctx.save();
    if (state && state.shake > 0) {
      var mag = state.shake * 5;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    drawCheckpoint();
    var sorted = entities.slice().sort(function (a, b) { return a.y - b.y; });
    sorted.forEach(drawEntity);
    drawCar();
    drawEffects();
    ctx.restore();

    // Police attention: at two stars the edges start to glow.
    if (state && state.stars >= 2 && state.mode === "run") {
      var pulse = (Math.sin(performance.now() / 160) + 1) / 2;
      ctx.fillStyle = "rgba(60,110,255," + (0.10 + pulse * 0.10) + ")";
      ctx.fillRect(0, 0, 26, H);
      ctx.fillStyle = "rgba(255,60,60," + (0.10 + (1 - pulse) * 0.10) + ")";
      ctx.fillRect(W - 26, 0, 26, H);
    }
    if (state && state.starFlash > 0) {
      ctx.fillStyle = "rgba(255,50,50," + state.starFlash * 0.22 + ")";
      ctx.fillRect(0, 0, W, H);
    }
    if (state && state.mode === "run" && state.bannerTimer > 0) {
      ctx.fillStyle = "rgba(10,8,4,0.45)";
      ctx.fillRect(0, H * 0.3, W, 92);
      ctx.fillStyle = T.colors.accent;
      ctx.font = "700 34px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BLOCK " + state.level, W / 2, H * 0.3 + 40);
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "italic 17px 'Segoe UI', sans-serif";
      ctx.fillText(state.quip, W / 2, H * 0.3 + 68);
    }
  }

  function drawBuildings(x0, x1) {
    var bh = 130;
    var off = state ? state.scroll % bh : 0;
    var baseBlock = state ? Math.floor(state.scroll / bh) : 0;
    for (var y = -off - bh, i = -1; y < H + bh; y += bh, i++) {
      var n = baseBlock + i;
      var col = T.colors.buildings[Math.abs(Math.floor(hash(n) * T.colors.buildings.length)) % T.colors.buildings.length];
      ctx.fillStyle = col;
      ctx.fillRect(x0 + 6, y + 6, (x1 - x0) - 12, bh - 12);
      ctx.fillStyle = "rgba(255,214,120,0.5)";
      for (var wy = 0; wy < 3; wy++) for (var wx = 0; wx < 3; wx++) {
        if (hash(n * 31 + wy * 7 + wx) > 0.55) ctx.fillRect(x0 + 18 + wx * 34, y + 20 + wy * 36, 12, 16);
      }
    }
  }

  function drawCheckpoint() {
    var remaining = RUN.levelDistance - state.distance;
    var archY = car.y - remaining;
    if (archY < -80 || archY > H + 40) return;
    var sq = 23;
    for (var x = RX, k = 0; x < RX + ROAD_W; x += sq, k++) {
      ctx.fillStyle = k % 2 === 0 ? "#e8e4da" : "#14100a";
      ctx.fillRect(x, archY, Math.min(sq, RX + ROAD_W - x), 16);
      ctx.fillStyle = k % 2 === 0 ? "#14100a" : "#e8e4da";
      ctx.fillRect(x, archY + 16, Math.min(sq, RX + ROAD_W - x), 16);
    }
  }

  function drawEntity(e) {
    if (e.friend) { drawRat(e); return; }
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.spinT > 0) ctx.rotate(e.spinT * 9);
    var r = e.type.radius;
    var col = e.flash > 0 ? "#ffffff" : e.type.color;
    if (e.type.id === "grift") {
      ctx.fillStyle = col;
      roundRect(-r, -r * 1.35, r * 2, r * 2.7, 7);
      ctx.fill();
      ctx.fillStyle = "rgba(190,220,240,0.85)";
      ctx.fillRect(-r * 0.78, r * 0.55, r * 1.56, r * 0.42);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(-r * 0.8, -r * 0.9, r * 1.6, r * 0.8);
    } else {
      var wob = Math.sin(performance.now() / 240 + e.wob) * 2;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(wob * 0.4, 0, r, 0, 6.29); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.beginPath(); ctx.arc(wob * 0.4, r * 0.3, r * 0.62, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-r * 0.34, r * 0.42, r * 0.2, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.34, r * 0.42, r * 0.2, 0, 6.29); ctx.fill();
      ctx.fillStyle = "#14100a";
      ctx.beginPath(); ctx.arc(-r * 0.34, r * 0.5, r * 0.1, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.34, r * 0.5, r * 0.1, 0, 6.29); ctx.fill();
    }
    ctx.restore();
    var d = Math.abs(e.y - car.y);
    if (d < 340) {
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(e.type.name.toUpperCase(), e.x, e.y - r - 12);
    }
  }

  function drawRat(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.vx > 0 ? 0 : Math.PI);
    ctx.strokeStyle = e.flash > 0 ? "#ffffff" : "#6e5f4c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(-22, -6, -27, 2);
    ctx.stroke();
    ctx.fillStyle = e.flash > 0 ? "#ffffff" : e.type.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 6.5, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(12, 0, 5.5, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -5, 3, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#14100a";
    ctx.beginPath(); ctx.arc(14, -1, 1.4, 0, 6.29); ctx.fill();
    ctx.restore();
    if (Math.abs(e.y - car.y) < 340) {
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "600 11px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RAT — FRIEND", e.x, e.y - 20);
    }
  }

  function drawCar() {
    if (state.boostT > 0) {
      ctx.strokeStyle = "rgba(240,240,240,0.35)";
      ctx.lineWidth = 3;
      [-30, -14, 14, 30].forEach(function (off) {
        ctx.beginPath();
        ctx.moveTo(car.x + off, car.y + 30);
        ctx.lineTo(car.x + off, car.y + 30 + state.boostT * 120);
        ctx.stroke();
      });
    }
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(clamp(car.vx * 0.00035, -0.14, 0.14));
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    roundRect(-CAR_W / 2 + 3, -CAR_H / 2 + 5, CAR_W, CAR_H, 11);
    ctx.fill();
    ctx.fillStyle = "#191919";
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      ctx.fillRect(s[0] * (CAR_W / 2) - (s[0] > 0 ? 1 : 7), s[1] * (CAR_H / 2 - 14) - 9, 8, 18);
    });
    ctx.fillStyle = T.colors.carBody;
    roundRect(-CAR_W / 2, -CAR_H / 2, CAR_W, CAR_H, 11);
    ctx.fill();
    ctx.fillStyle = "rgba(190,220,240,0.9)";
    ctx.fillRect(-CAR_W / 2 + 6, -CAR_H / 2 + 9, CAR_W - 12, 11);
    ctx.fillStyle = T.colors.carRoof;
    roundRect(-CAR_W / 2 + 5, -12, CAR_W - 10, 32, 7);
    ctx.fill();
    ctx.fillStyle = "rgba(190,220,240,0.65)";
    ctx.fillRect(-CAR_W / 2 + 6, 24, CAR_W - 12, 8);
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.arc(-CAR_W / 2 + 9, -CAR_H / 2 + 3, 4, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(CAR_W / 2 - 9, -CAR_H / 2 + 3, 4, 0, 6.29); ctx.fill();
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
      ctx.fillStyle = T.colors.accent;
      ctx.font = "700 22px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.globalAlpha = 1;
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

  function updateHud() {
    $("hud-score").textContent = car.score;
    $("hud-level").textContent = state.level;
    $("hud-health").style.width = clamp(car.health, 0, 100) + "%";
    $("hud-stars").textContent = state.stars > 0 ? "★".repeat(state.stars) + "☆".repeat(3 - state.stars) : "☆☆☆";
    $("hud-quip").textContent = state.quip || "";
    $("hud-door").style.width = clamp((state.distance / RUN.levelDistance) * 100, 0, 100) + "%";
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
    if (ev.code === "Space" || ev.code === "KeyW" || ev.code === "ArrowUp") boost();
  });
  window.addEventListener("keyup", function (ev) { keys[ev.code] = false; });
  function canvasPoint(ev) {
    var r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) };
  }
  canvas.addEventListener("mousemove", function (ev) { var p = canvasPoint(ev); mouse.x = p.x; mouse.seen = true; });
  canvas.addEventListener("mousedown", function () { boost(); });
  canvas.addEventListener("touchstart", function (ev) {
    ev.preventDefault();
    var r = canvas.getBoundingClientRect();
    var x = (ev.touches[0].clientX - r.left) / r.width;
    if (x < 0.38) state.touchSteer = -1;
    else if (x > 0.62) state.touchSteer = 1;
    else boost();
  }, { passive: false });
  canvas.addEventListener("touchend", function () { state.touchSteer = 0; });
  $("overlay-btn").addEventListener("click", startGame);

  reset();
  $("overlay-title").textContent = T.title;
  $("overlay-text").textContent = T.tagline + " You are " + T.heroName + ", behind the wheel of the " + T.vehicleName + ".";
  $("overlay-btn").textContent = T.startLabel;
  $("controls-note").textContent = "Back & forth steers — A / D, arrow keys, or your mouse · Click, Space, or W boosts · sidewalks are fair game, grass is slow & rough · splat slop, never rats — three stars & you are busted";
  requestAnimationFrame(loop);
})();
