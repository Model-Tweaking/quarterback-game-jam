// QUARTERBACK — core loop.
// Brief -> pitch floor -> quarterback calls -> chaos event -> ship -> Gatekeeper.
(function () {
  "use strict";

  var AGENTS = {};
  window.QB_AGENTS.forEach(function (a) { AGENTS[a.id] = a; });

  var S = null;

  function $(id) { return document.getElementById(id); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function money(n) { return "$" + n.toLocaleString("en-US"); }

  function showScreen(id) {
    ["screen-title", "screen-brief", "screen-round", "screen-judgment", "screen-end"].forEach(function (s) {
      $(s).classList.toggle("hidden", s !== id);
    });
    $("hud").classList.toggle("hidden", id === "screen-title");
  }

  function newRun() {
    S = { levelIdx: 0, morale: 70, usedPitches: [] };
    startLevel(0);
  }

  function startLevel(idx) {
    var L = window.QB_LEVELS[idx];
    S.levelIdx = idx;
    S.budget = L.budget;
    S.days = L.days;
    S.scope = 0;
    S.build = 0;
    S.round = 0;
    S.usedPitches = [];
    S.morale = clamp(S.morale, 30, 100);
    $("brief-level").textContent = "Level " + L.n + " of " + window.QB_LEVELS.length;
    $("brief-client").textContent = "Client: " + L.client;
    $("brief-text").textContent = L.brief;
    $("brief-stats").innerHTML =
      "Budget <b>" + money(L.budget) + "</b> · Deadline <b>" + L.days + " days</b> · " +
      "Build needed <b>" + L.target + "</b> · Gatekeeper scope limit <b>" + L.scopeLimit + "</b>";
    updateHud();
    showScreen("screen-brief");
  }

  function updateHud() {
    var L = window.QB_LEVELS[S.levelIdx];
    $("m-budget").textContent = money(S.budget);
    $("m-days").textContent = S.days;
    $("m-scope").style.width = clamp(S.scope, 0, 100) + "%";
    $("m-morale").style.width = S.morale + "%";
    $("m-build").style.width = clamp(Math.round(100 * S.build / L.target), 0, 100) + "%";
  }

  function drawPitches() {
    var L = window.QB_LEVELS[S.levelIdx];
    var pool = L.pitches.map(function (_, i) { return i; }).filter(function (i) {
      return S.usedPitches.indexOf(i) === -1;
    });
    if (pool.length < 3) { S.usedPitches = []; pool = L.pitches.map(function (_, i) { return i; }); }
    var drawn = [];
    while (drawn.length < 3) {
      var k = Math.floor(Math.random() * pool.length);
      var idx = pool.splice(k, 1)[0];
      S.usedPitches.push(idx);
      var p = L.pitches[idx];
      drawn.push({ agent: p.agent, title: p.title, text: p.text, cost: p.cost, days: p.days, scope: p.scope, build: p.build, sentBack: false, handled: false });
    }
    return drawn;
  }

  function startRound() {
    S.round += 1;
    S.current = drawPitches();
    $("round-title").textContent = "Level " + window.QB_LEVELS[S.levelIdx].n + " · Round " + S.round;
    $("round-note").textContent = S.morale < 25
      ? "Morale is in the basement. Approved work may ship sloppy until you ease off the cuts."
      : "Three pitches on the floor. Make the calls, quarterback.";
    $("event-box").classList.add("hidden");
    $("event-box").innerHTML = "";
    renderPitches();
    updateShipButton();
    showScreen("screen-round");
  }

  function renderPitches() {
    var row = $("pitch-row");
    row.innerHTML = "";
    S.current.forEach(function (p, i) {
      var agent = AGENTS[p.agent];
      var card = document.createElement("div");
      card.className = "pitch" + (p.handled ? " handled" : "");
      var tag = p.scope >= 30 ? '<span class="tag-over">OVERBUILD</span>' : (p.scope <= 10 ? '<span class="tag-lean">LEAN</span>' : "");
      card.innerHTML =
        '<div class="agent">' + agent.name + " · " + agent.title + "</div>" +
        "<h3>" + p.title + "</h3>" +
        "<p>" + p.text + "</p>" +
        '<div class="stats">Cost <b>' + money(p.cost) + "</b> · Time <b>" + p.days + "d</b><br>" +
        "Scope <b>+" + p.scope + "</b> · Build <b>+" + p.build + "</b> " + tag + "</div>";
      var calls = document.createElement("div");
      calls.className = "calls";
      var bA = document.createElement("button");
      bA.className = "call-btn approve"; bA.textContent = "Approve";
      bA.disabled = p.handled;
      bA.addEventListener("click", function () { doApprove(i); });
      var bC = document.createElement("button");
      bC.className = "call-btn cut"; bC.textContent = "Cut";
      bC.disabled = p.handled;
      bC.addEventListener("click", function () { doCut(i); });
      calls.appendChild(bA);
      if (!p.sentBack) {
        var bS = document.createElement("button");
        bS.className = "call-btn sendback"; bS.textContent = "Send back";
        bS.disabled = p.handled;
        bS.addEventListener("click", function () { doSendBack(i); });
        calls.appendChild(bS);
      }
      calls.appendChild(bC);
      card.appendChild(calls);
      row.appendChild(card);
    });
  }

  function afterCall() {
    updateHud();
    renderPitches();
    updateShipButton();
    if (S.current.every(function (p) { return p.handled; })) {
      endRound();
    }
  }

  function doApprove(i) {
    var p = S.current[i];
    if (p.handled) return;
    p.handled = true;
    S.budget -= p.cost;
    S.days -= p.days;
    S.scope = clamp(S.scope + p.scope, 0, 150);
    var gain = p.build;
    if (S.morale < 25 && Math.random() < 0.35) { gain = Math.max(1, Math.floor(gain / 2)); }
    S.build += gain;
    afterCall();
  }

  function doCut(i) {
    var p = S.current[i];
    if (p.handled) return;
    p.handled = true;
    S.morale = clamp(S.morale - 4, 0, 100);
    afterCall();
  }

  function doSendBack(i) {
    var p = S.current[i];
    if (p.handled || p.sentBack) return;
    p.sentBack = true;
    S.days -= 1;
    p.cost = Math.max(100, Math.round(p.cost * 0.6));
    p.scope = Math.max(2, Math.round(p.scope * 0.5));
    p.build = Math.max(1, Math.round(p.build * 0.7));
    p.days = Math.max(1, p.days - 1);
    p.title = p.title + " (scoped down)";
    p.text = "Same pitch, half the galaxy. " + p.text;
    updateHud();
    renderPitches();
  }

  function updateShipButton() {
    var L = window.QB_LEVELS[S.levelIdx];
    var btn = $("btn-ship");
    var ready = S.build >= L.target;
    btn.classList.toggle("hidden", !ready);
    btn.textContent = ready ? "Ship it to the Gatekeeper (build " + S.build + "/" + L.target + ")" : "";
  }

  function endRound() {
    if (S.days <= 0 || S.budget < 0) { resolveDeadline(); return; }
    if (Math.random() < 0.65) {
      var ev = pick(window.QB_EVENTS);
      applyEffect(ev.effect);
      var box = $("event-box");
      box.innerHTML = '<div class="card-from">Chaos event</div><p>' + ev.text + "</p>" +
        '<p class="brief-stats">' + effectSummary(ev.effect) + "</p>";
      box.classList.remove("hidden");
      updateHud();
      if (S.days <= 0 || S.budget < 0) {
        box.innerHTML += '<p class="brief-stats">The clock ran out during the chaos.</p>';
        setTimeout(resolveDeadline, 1600);
        return;
      }
      var next = document.createElement("button");
      next.className = "big-btn"; next.textContent = "Next round";
      next.addEventListener("click", startRound);
      box.appendChild(next);
      return;
    }
    setTimeout(function () {
      if (!$("screen-round").classList.contains("hidden")) { startRound(); }
    }, 900);
  }

  function effectSummary(e) {
    var parts = [];
    if (e.budget) parts.push("Budget " + (e.budget > 0 ? "+" : "−") + money(Math.abs(e.budget)).slice(0));
    if (e.days) parts.push("Days " + (e.days > 0 ? "+" : "−") + Math.abs(e.days));
    if (e.scope) parts.push("Scope " + (e.scope > 0 ? "+" : "−") + Math.abs(e.scope));
    if (e.morale) parts.push("Morale " + (e.morale > 0 ? "+" : "−") + Math.abs(e.morale));
    if (e.build) parts.push("Build +" + e.build);
    return parts.join(" · ");
  }

  function applyEffect(e) {
    if (e.budget) S.budget += e.budget;
    if (e.days) S.days += e.days;
    if (e.scope) S.scope = clamp(S.scope + e.scope, 0, 150);
    if (e.morale) S.morale = clamp(S.morale + e.morale, 0, 100);
    if (e.build) S.build += e.build;
  }

  function resolveDeadline() {
    var L = window.QB_LEVELS[S.levelIdx];
    if (S.build >= L.target) { judge(); }
    else { judgeFail("empty"); }
  }

  function judge() {
    var L = window.QB_LEVELS[S.levelIdx];
    if (S.scope <= L.scopeLimit) { judgePass("pass"); }
    else if (S.scope <= L.scopeLimit + 20) { judgePass("mercy"); }
    else { judgeFail("scope"); }
  }

  function judgeStats() {
    var L = window.QB_LEVELS[S.levelIdx];
    return "Build <b>" + S.build + "/" + L.target + "</b> · Scope <b>" + S.scope + "/" + L.scopeLimit +
      "</b> · Budget left <b>" + money(Math.max(0, S.budget)) + "</b> · Days left <b>" + Math.max(0, S.days) + "</b>";
  }

  function judgePass(kind) {
    $("judge-line").textContent = pick(window.QB_GATEKEEPER[kind]);
    $("judge-stats").innerHTML = judgeStats();
    var last = S.levelIdx >= window.QB_LEVELS.length - 1;
    $("btn-judge-next").textContent = last ? "See the final result" : "Next client";
    $("btn-judge-next").onclick = function () {
      if (last) { endScreen(true); } else { startLevel(S.levelIdx + 1); }
    };
    try { localStorage.setItem("qb_best_level", String(S.levelIdx + 1)); } catch (e) {}
    showScreen("screen-judgment");
  }

  function judgeFail(kind) {
    $("judge-line").textContent = pick(kind === "scope" ? window.QB_GATEKEEPER.failScope : window.QB_GATEKEEPER.failEmpty);
    $("judge-stats").innerHTML = judgeStats();
    $("btn-judge-next").textContent = "Run the level back";
    $("btn-judge-next").onclick = function () {
      S.morale = clamp(S.morale - 10, 30, 100);
      startLevel(S.levelIdx);
    };
    showScreen("screen-judgment");
  }

  function endScreen(won) {
    $("end-title").textContent = won ? "RUN COMPLETE" : "GAME OVER";
    $("end-text").textContent = won
      ? "Every client in the book shipped. The Gatekeeper nods, once. More clients arrive during content week."
      : "The Gatekeeper has seen enough.";
    showScreen("screen-end");
  }

  $("btn-start").addEventListener("click", newRun);
  $("btn-brief-go").addEventListener("click", startRound);
  $("btn-ship").addEventListener("click", judge);
  $("btn-again").addEventListener("click", newRun);
})();
