// RAT ROOM TYCOON — engine.
// Brand-agnostic: the streamer, clips, chat & endings come from QB_THEME_RR.
// One stream is one run (12 clips). Three streams make a week. The audience &
// the room both carry over; cleaning costs stream time, ignoring the room costs more.
(function () {
  "use strict";

  var T = window.QB_THEME_RR;
  function $(id) { return document.getElementById(id); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  var S = null;

  function newWeek() {
    S = {
      screen: "title",
      stream: 1, clipInStream: 0, slots: 0,
      aud: T.startAudience, peak: T.startAudience,
      pause: 0, mess: 8, cans: 3, plates: 1,
      cleans: 0, rants: 0, judged: 0,
      deck: shuffle(T.clips), current: null,
      best: { delta: 0, title: "" }, worst: { delta: 0, title: "" },
      weekBest: 0, ratCheered: false
    };
  }

  function mult() { return T.streamMultipliers[S.stream - 1] || 1; }
  function patience() { return T.patienceCaps[S.stream - 1] || 100; }

  function drawClip() {
    if (S.deck.length === 0) S.deck = shuffle(T.clips);
    S.current = S.deck.pop();
  }

  function chatLine(kind) {
    var pool = T.chat[kind] || T.chat.idle;
    var c = pick(pool);
    var d = document.createElement("div");
    var u = document.createElement("span");
    u.className = "u";
    u.textContent = c[0] + ":";
    d.appendChild(u);
    d.appendChild(document.createTextNode(" " + c[1]));
    if (kind === "bad") d.classList.add("bad");
    if (kind === "good") d.classList.add("good");
    var box = $("chat");
    box.appendChild(d);
    while (box.children.length > 9) box.removeChild(box.firstChild);
  }

  function setControls(on) {
    document.querySelectorAll("#reactions button, #btn-clean").forEach(function (b) { b.disabled = !on; });
  }

  function showOverlay(title, text, btn) {
    $("overlay-title").textContent = title;
    $("overlay-text").textContent = text;
    $("overlay-btn").textContent = btn;
    $("overlay").classList.remove("hidden");
    setControls(false);
  }
  function hideOverlay() {
    $("overlay").classList.add("hidden");
    setControls(true);
  }

  function render() {
    var c = S.current;
    $("stream-label").textContent = "Stream " + S.stream + " of " + T.streamsPerWeek;
    $("clip-label").textContent = Math.min(S.clipInStream + 1, T.clipsPerStream) + " / " + T.clipsPerStream;
    $("hour").textContent = 1 + S.slots;
    $("aud-num").textContent = S.aud.toLocaleString("en-US");
    $("goal-label").textContent = "goal " + T.goal.toLocaleString("en-US");
    $("m-aud").style.width = Math.min(100, (S.aud / T.goal) * 100) + "%";
    $("m-pause").style.width = Math.min(100, S.pause) + "%";
    $("m-mess").style.width = Math.min(100, S.mess) + "%";
    $("best-call").textContent = S.best.delta > 0 ? "+" + S.best.delta : "—";
    $("p-cans").textContent = S.cans;
    $("p-plates").textContent = S.plates;
    $("p-chair").textContent = S.mess >= 80 ? "occupied" : (S.mess >= 45 ? "critical mass" : "warming up");
    $("rat").classList.toggle("hidden", S.mess < 55);
    if (c) {
      $("clip-kind").textContent = c.kind + " · Stream " + S.stream;
      $("clip-title").textContent = c.title;
      var ul = $("clip-flags");
      ul.innerHTML = "";
      (c.flags || []).forEach(function (f) {
        var li = document.createElement("li");
        li.textContent = "⚑ " + f;
        ul.appendChild(li);
      });
      (c.good || []).forEach(function (f) {
        var li = document.createElement("li");
        li.className = "good";
        li.textContent = "✓ " + f;
        ul.appendChild(li);
      });
      $("clip-note").textContent = c.note;
    }
  }

  function baseDelta(r, c) {
    if (r === "garbage") {
      if (c.quality === "slop") return { d: 90 + (c.flags ? c.flags.length * 25 : 0), kind: "good" };
      if (c.quality === "banger") return { d: -140, kind: "bad" };
      return { d: 25, kind: "good" };
    }
    if (r === "hype") {
      if (c.quality === "banger") return { d: 110, kind: "good" };
      if (c.quality === "slop") return { d: -160, kind: "bad" };
      return { d: 30, kind: "idle" };
    }
    // deadpan
    if (c.quality === "banger") return { d: -30, kind: "bad" };
    if (c.quality === "slop") return { d: 18, kind: "idle" };
    return { d: 12, kind: "idle" };
  }

  function react(r) {
    if (!S || S.screen !== "stream" || !S.current) return;
    var c = S.current;
    var out;
    if (r === "rant") {
      S.rants += 1;
      S.pause += 40;
      if (S.pause >= patience()) {
        out = { d: -140, kind: "bad" };
        S.pause = 25;
        chatLine("rant");
      } else if (c.quality === "mid") {
        out = { d: -45, kind: "bad" };
      } else {
        out = { d: 150, kind: "rant" };
      }
      S.mess += 4;
    } else {
      out = baseDelta(r, c);
      S.pause = Math.max(0, S.pause - 15);
    }
    var delta = Math.round(out.d * mult());
    S.aud = Math.max(0, S.aud + delta);
    S.peak = Math.max(S.peak, S.aud);
    if (delta > S.best.delta) S.best = { delta: delta, title: c.title };
    if (delta < S.worst.delta) S.worst = { delta: delta, title: c.title };
    S.judged += 1;
    S.mess = Math.min(100, S.mess + 6);
    S.cans += 1;
    if (S.judged % 2 === 0) S.plates += 1;
    chatLine(out.kind);
    if (S.mess >= 55 && !S.ratCheered) { S.ratCheered = true; chatLine("rat"); }
    else if (S.mess >= 80 && Math.random() < 0.5) chatLine("mess");
    else if (Math.random() < 0.45) chatLine("idle");
    advance();
  }

  function clean() {
    if (!S || S.screen !== "stream") return;
    S.cleans += 1;
    S.mess = 5;
    S.cans = 0;
    S.plates = 0;
    S.ratCheered = false;
    S.aud = Math.max(0, S.aud - 35);
    S.pause = Math.max(0, S.pause - 20);
    chatLine("clean");
    advance();
  }

  function advance() {
    S.slots += 1;
    S.clipInStream += 1;
    if (S.aud <= 60) return endWeek("audience");
    if (S.mess >= 100) return endWeek("room");
    if (S.clipInStream >= T.clipsPerStream) {
      if (S.stream >= T.streamsPerWeek) return endWeek(S.aud >= T.goal ? "win" : "short");
      return intermission();
    }
    drawClip();
    render();
  }

  function intermission() {
    S.screen = "intermission";
    var text = "Stream " + S.stream + " is in the books.\n" +
      "Audience: " + S.aud.toLocaleString("en-US") + " (peak " + S.peak.toLocaleString("en-US") + ") · Goal: " + T.goal.toLocaleString("en-US") + "\n" +
      "Best call: " + (S.best.title ? "\"" + S.best.title + "\" (+" + S.best.delta + ")" : "none worth framing") + "\n" +
      "Worst call: " + (S.worst.title ? "\"" + S.worst.title + "\" (" + S.worst.delta + ")" : "clean stream, somehow") + "\n" +
      "The room is at " + S.mess + "% mess. It carries over. So does the rat.\n" +
      "Next stream: bigger swings, thinner patience.";
    showOverlay("STREAM " + S.stream + " DONE", text, "Start Stream " + (S.stream + 1));
    render();
  }

  function nextStream() {
    S.stream += 1;
    S.clipInStream = 0;
    S.pause = 0;
    S.best = { delta: 0, title: "" };
    S.worst = { delta: 0, title: "" };
    S.screen = "stream";
    drawClip();
    hideOverlay();
    chatLine("idle");
    render();
  }

  function endWeek(kind) {
    S.screen = "ended";
    var e = T.endings[kind];
    $("clipcard-title").textContent = e.title;
    var hours = 1 + S.slots;
    $("clipcard-text").textContent =
      e.text + "\n\n" +
      "Streamed " + hours + " hours across " + S.stream + (S.stream === 1 ? " stream" : " streams") +
      ", cleaned " + (S.cleans === 0 ? "nothing" : S.cleans + (S.cleans === 1 ? " time" : " times")) + ".\n" +
      "Final audience " + S.aud.toLocaleString("en-US") + " · Peak " + S.peak.toLocaleString("en-US") + " · Goal " + T.goal.toLocaleString("en-US") + "\n" +
      "Clips judged " + S.judged + " · Rants " + S.rants + " · Final mess " + S.mess + "%\n" +
      (S.mess >= 55 ? "The rat stayed for the whole thing. He is family now." : "The rat never showed. The room was too clean to be interesting.");
    $("clipcard").classList.remove("hidden");
    $("btn-again").classList.remove("hidden");
    setControls(false);
    render();
    $("clipcard").scrollIntoView({ behavior: "smooth" });
  }

  function startWeek() {
    newWeek();
    S.screen = "stream";
    $("clipcard").classList.add("hidden");
    $("btn-again").classList.add("hidden");
    $("chat").innerHTML = "";
    drawClip();
    hideOverlay();
    chatLine("idle");
    chatLine("idle");
    render();
  }

  document.querySelectorAll("#reactions button").forEach(function (b) {
    b.addEventListener("click", function () { react(b.getAttribute("data-r")); });
  });
  $("btn-clean").addEventListener("click", clean);
  $("btn-again").addEventListener("click", startWeek);
  $("overlay-btn").addEventListener("click", function () {
    if (S.screen === "title") startWeek();
    else if (S.screen === "intermission") nextStream();
  });

  newWeek();
  $("game-title").textContent = T.title;
  showOverlay(T.title,
    "You are " + T.heroName + ", " + T.heroTitle + ".\n" + T.tagline + "\n\n" +
    "Three streams. Twelve clips each. End the week at " + T.goal.toLocaleString("en-US") + " audience.\n" +
    "Judge the slop as garbage, hype what deserves it, rant when the clip can take it.\n" +
    "Let the mess hit 100% & the room ends the run for you.",
    T.startLabel);
  render();
})();
