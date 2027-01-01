// SLOP HUNT engine — a lean early-Doom-style raycaster.
// Brand-agnostic: every name, color, quip, enemy & the floor plan come from QB_THEME.
// Controls: W/S or Up/Down move, A/D strafe, Left/Right turn, Space or Click = blast.
(function () {
  "use strict";

  var T = window.QB_THEME;
  var MAP = T.map, MW = MAP[0].length, MH = MAP.length;

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var W = canvas.width, H = canvas.height;
  var FOV = Math.PI / 3;

  var player, enemies, keys, state, zbuf;
  var lastTime = 0;

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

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
    while (guard++ < 64) {
      if (sideX < sideY) { sideX += dDX; mapX += stepX; side = 0; } else { sideY += dDY; mapY += stepY; side = 1; }
      if (mapX < 0 || mapY < 0 || mapX >= MW || mapY >= MH) { tile = 1; break; }
      tile = MAP[mapY][mapX];
      if (tile > 0) break;
    }
    var dist = side === 0 ? sideX - dDX : sideY - dDY;
    return { dist: Math.max(dist, 0.0001), side: side, tile: tile };
  }

  function reset() {
    player = { x: T.playerStart.x, y: T.playerStart.y, dir: T.playerStart.dir, health: 100, score: 0, recoil: 0, bob: 0 };
    enemies = [];
    keys = {};
    state = { mode: "title", wave: 0, toSpawn: 0, spawnTimer: 0, bannerTimer: 0, fireCooldown: 0, quip: "" };
    zbuf = new Array(W);
  }

  function startGame() {
    reset();
    state.mode = "banner";
    nextWave();
    $("overlay").classList.add("hidden");
    $("hud").classList.remove("hidden");
  }

  function nextWave() {
    state.wave += 1;
    state.toSpawn = 4 + state.wave * 2;
    state.spawnTimer = 0;
    state.bannerTimer = 2.2;
    state.mode = "banner";
    state.quip = pick(T.waveQuips);
  }

  function spawnEnemy() {
    var s = pick(T.spawns);
    var roll = Math.random();
    var type = T.enemies[0];
    if (state.wave >= 2 && roll < 0.3) type = T.enemies[1];
    if (state.wave >= 3 && roll > 0.82) type = T.enemies[2];
    enemies.push({ x: s.x + (Math.random() - 0.5), y: s.y + (Math.random() - 0.5), hp: type.hp, type: type, flash: 0, wob: Math.random() * 6.28 });
  }

  function tryMove(nx, ny) {
    var r = 0.2;
    if (!isWall(nx + Math.sign(nx - player.x) * r, player.y)) player.x = nx;
    if (!isWall(player.x, ny + Math.sign(ny - player.y) * r)) player.y = ny;
  }

  function update(dt) {
    if (state.mode === "title" || state.mode === "over") return;
    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    player.recoil = Math.max(0, player.recoil - dt * 6);

    var speed = 3.1, turn = 2.4;
    var fx = Math.cos(player.dir), fy = Math.sin(player.dir);
    var sx = -fy, sy = fx;
    var mx = 0, my = 0, moving = false;
    if (keys["KeyW"] || keys["ArrowUp"]) { mx += fx; my += fy; moving = true; }
    if (keys["KeyS"] || keys["ArrowDown"]) { mx -= fx; my -= fy; moving = true; }
    if (keys["KeyA"]) { mx -= sx; my -= sy; moving = true; }
    if (keys["KeyD"]) { mx += sx; my += sy; moving = true; }
    if (keys["ArrowLeft"]) player.dir -= turn * dt;
    if (keys["ArrowRight"]) player.dir += turn * dt;
    if (moving) {
      var len = Math.hypot(mx, my) || 1;
      tryMove(player.x + (mx / len) * speed * dt, player.y + (my / len) * speed * dt);
      player.bob += dt * 9;
    }

    if (state.mode === "banner") {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) state.mode = "active";
    }
    if (state.mode === "active" || state.mode === "banner") {
      if (state.toSpawn > 0) {
        state.spawnTimer -= dt;
        if (state.spawnTimer <= 0) { spawnEnemy(); state.toSpawn -= 1; state.spawnTimer = 0.9; }
      } else if (enemies.length === 0 && state.mode === "active") {
        player.score += 250;
        nextWave();
      }
    }

    for (var i = enemies.length - 1; i >= 0; i--) {
      var e = enemies[i];
      e.flash = Math.max(0, e.flash - dt);
      var dx = player.x - e.x, dy = player.y - e.y;
      var d = Math.hypot(dx, dy);
      if (d < 0.55) {
        player.health -= 12;
        state.quip = T.breachQuip;
        enemies.splice(i, 1);
        if (player.health <= 0) { gameOver(); return; }
        continue;
      }
      var vx = (dx / d) * e.type.speed * dt, vy = (dy / d) * e.type.speed * dt;
      if (!isWall(e.x + vx + Math.sign(vx) * e.type.radius, e.y)) e.x += vx;
      if (!isWall(e.x, e.y + vy + Math.sign(vy) * e.type.radius)) e.y += vy;
    }
    updateHud();
  }

  function fire() {
    if (state.mode !== "active" && state.mode !== "banner") return;
    if (state.fireCooldown > 0) return;
    state.fireCooldown = 0.28;
    player.recoil = 1;
    var best = null, bestDist = 1e9;
    enemies.forEach(function (e) {
      var dx = e.x - player.x, dy = e.y - player.y;
      var dist = Math.hypot(dx, dy);
      var ang = Math.atan2(dy, dx);
      var diff = Math.atan2(Math.sin(ang - player.dir), Math.cos(ang - player.dir));
      var cone = Math.atan(e.type.radius / dist) + 0.045;
      if (Math.abs(diff) > cone) return;
      var wall = castRay(ang);
      if (wall.dist < dist - 0.2) return;
      if (dist < bestDist) { bestDist = dist; best = e; }
    });
    if (best) {
      best.hp -= 1;
      best.flash = 0.12;
      if (best.hp <= 0) {
        player.score += best.type.score;
        state.quip = pick(T.hitQuips) + "  — " + best.type.name + " removed. +" + best.type.score;
        enemies.splice(enemies.indexOf(best), 1);
      }
    }
  }

  function gameOver() {
    state.mode = "over";
    $("overlay-title").textContent = "THE SLOP PREVAILS";
    $("overlay-text").textContent = T.gameOverQuip + " Final score: " + player.score + " · Waves judged: " + state.wave;
    $("overlay-btn").textContent = "Run it back";
    $("overlay").classList.remove("hidden");
  }

  function render() {
    ctx.fillStyle = T.colors.ceiling;
    ctx.fillRect(0, 0, W, H / 2);
    ctx.fillStyle = T.colors.floor;
    ctx.fillRect(0, H / 2, W, H / 2);
    ctx.fillStyle = T.colors.floorAlt;
    for (var band = 0; band < 6; band++) {
      var by = H / 2 + band * band * 4;
      if (by < H) ctx.fillRect(0, by, W, 2);
    }
    var step = 2;
    for (var col = 0; col < W; col += step) {
      var camX = 2 * col / W - 1;
      var ang = player.dir + Math.atan(camX * Math.tan(FOV / 2));
      var ray = castRay(ang);
      var corrected = ray.dist * Math.cos(ang - player.dir);
      zbuf[col] = corrected; if (col + 1 < W) zbuf[col + 1] = corrected;
      var lineH = H / corrected;
      var y0 = (H - lineH) / 2;
      var base = ray.tile === 3 ? T.colors.wallGold : (ray.tile === 2 ? T.colors.wallB : T.colors.wallA);
      var shade = clamp(1 - corrected / 14, 0.25, 1);
      if (ray.side === 1) shade *= 0.72;
      ctx.fillStyle = shadeColor(base, shade);
      ctx.fillRect(col, y0, step, lineH);
    }
    drawSprites();
    drawWeapon();
    if (state.mode === "banner") {
      ctx.fillStyle = "rgba(10,8,4,0.45)";
      ctx.fillRect(0, H * 0.36, W, 92);
      ctx.fillStyle = T.colors.accent;
      ctx.font = "700 34px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("WAVE " + state.wave, W / 2, H * 0.36 + 40);
      ctx.fillStyle = T.colors.hudText;
      ctx.font = "italic 17px 'Segoe UI', sans-serif";
      ctx.fillText(state.quip, W / 2, H * 0.36 + 68);
    }
  }

  function shadeColor(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  function drawSprites() {
    var sorted = enemies.slice().sort(function (a, b) {
      var da = (a.x - player.x) * (a.x - player.x) + (a.y - player.y) * (a.y - player.y);
      var db = (b.x - player.x) * (b.x - player.x) + (b.y - player.y) * (b.y - player.y);
      return db - da;
    });
    sorted.forEach(function (e) {
      var dx = e.x - player.x, dy = e.y - player.y;
      var dist = Math.hypot(dx, dy);
      var ang = Math.atan2(dy, dx);
      var diff = Math.atan2(Math.sin(ang - player.dir), Math.cos(ang - player.dir));
      if (Math.abs(diff) > FOV / 2 + 0.35) return;
      var corrected = dist * Math.cos(diff);
      if (corrected < 0.25) return;
      var size = H / corrected * 0.82;
      var screenX = (0.5 + diff / FOV) * W;
      var yBase = H / 2 + (H / corrected) / 2;
      var x0 = screenX - size / 2, y0 = yBase - size;
      var centerCol = clamp(Math.floor(screenX), 0, W - 1);
      if (zbuf[centerCol] < corrected - 0.3 && dist > 1.2) return;
      var wob = Math.sin(performance.now() / 280 + e.wob) * size * 0.02;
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
      if (dist < 5.5) {
        ctx.fillStyle = T.colors.hudText;
        ctx.font = "600 " + Math.max(11, size * 0.11) + "px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(e.type.name.toUpperCase(), screenX, y0 - size * 0.06 + wob);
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
    var bobY = Math.sin(player.bob) * 5;
    var rec = player.recoil * 16;
    var cx = W / 2, baseY = H + rec * 0.4;
    ctx.save();
    ctx.translate(cx, baseY + bobY + rec);
    ctx.rotate(-0.12 - player.recoil * 0.25);
    ctx.fillStyle = "#6b4a2a";
    ctx.fillRect(-9, -120, 18, 120);
    ctx.fillStyle = T.colors.accent;
    roundRect(-58, -168, 116, 52, 10);
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(-58, -128, 116, 12);
    ctx.restore();
  }

  function updateHud() {
    $("hud-score").textContent = player.score;
    $("hud-wave").textContent = state.wave;
    $("hud-health").style.width = clamp(player.health, 0, 100) + "%";
    $("hud-quip").textContent = state.quip || "";
    $("hud-left").textContent = enemies.length + state.toSpawn;
  }

  function loop(ts) {
    var dt = Math.min(0.05, (ts - lastTime) / 1000 || 0);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", function (ev) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(ev.code) !== -1) ev.preventDefault();
    keys[ev.code] = true;
    if (ev.code === "Space") fire();
  });
  window.addEventListener("keyup", function (ev) { keys[ev.code] = false; });
  canvas.addEventListener("mousedown", function () { fire(); });
  $("overlay-btn").addEventListener("click", startGame);

  reset();
  $("overlay-title").textContent = T.title;
  $("overlay-text").textContent = T.tagline + " You are " + T.heroName + ". Your weapon: the " + T.weaponName + ".";
  $("overlay-btn").textContent = T.startLabel;
  $("controls-note").textContent = "W A S D move · arrow keys turn · Space or Click to swing the gavel";
  requestAnimationFrame(loop);
})();
