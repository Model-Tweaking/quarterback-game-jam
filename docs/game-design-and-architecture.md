# Quarterback — Game Design & Architecture
Asmongold AI Game Jam · working doc v0.1 · Dec 31, 2026 (pre-jam: ideas & planning only — no game code before Jan 1, 12:00 AM CT)

---

## v0.8 — Jan 1, 2027: this is his bedroom

Chris, over a gameplay screenshot: "This is his bedroom." Ruled & dressed the same morning: the run no longer crosses an abstract corridor — it crosses **his bedroom**, endlessly, because the stream never ends. Corridors are now **crossings** (banner, HUD, verdicts & stats all renamed); the walls stream past furniture — a bed, the desk with its glowing monitor, the laundry chair with its clothes pile, the fridge, a skyline of cans — set dressing in the sprite layer, no mechanics attached. The golden door is his bedroom door; the Gatekeeper still waits behind it. The room-mess meter from the fusion pass now reads as what it always was: the state of this room.

---

## v0.7 — Jan 1, 2027: the fusion — Slop Hunt carries the Rat Room layer

Chris, replying to the Slop Hunt build: "We want this one with all those comments I sent." Ruled & built the same morning: **the jam entry is Slop Hunt with the Rat Room creative layered in.** What crossed over: every corridor now judges one named bloated submission (the pitch slate runs on the banner & the verdict card); **stream chat** runs under the game & reacts as a character to kills, dodges, breaches, rat saves, rat hits & verdicts; the **room mess** climbs in the HUD as the run degrades the bedroom; every run ends on a **clip card** built from the run's own stats. Rat Room Tycoon (ratroom/) stands as its own built title — the product line now holds both shapes of the same judgment fantasy. The archive holds the rest. Nothing about Slop Hunt's locked run structure (v0.4) changed; this is a layer, not a rebuild.

---

## v0.6 — Jan 1, 2027: the Tycoon's run structure is LOCKED & built

Rat Room Tycoon now exists as a full game at `ratroom/` (theme.js / engine.js split, same chassis discipline). **Run structure — LOCKED (Chris approved Jan 1, 2027):**
- One stream = one run: **12 clips**. Three streams = **one week**. Audience, mess, cans & plates carry between streams; only the pause meter resets (a fresh chat forgives, briefly).
- The goal: end the week at **2,500 audience** (start 412). Stream multipliers raise the stakes (×1 / ×1.3 / ×1.6) while chat patience thins (rant caps 100 / 85 / 70).
- Reactions: deadpan (safe, small), hype (big on bangers, brutal on slop), "this is garbage" (big on slop, brutal on bangers), pause-and-rant (biggest gains, fills the pause meter; overflow = backlash). Cleaning costs a clip slot & some audience, resets the mess.
- **Two ways to lose:** the audience walks (≤60), or the room wins (mess hits 100% — condemned, the rat testified). **One soft landing:** finish the week under goal. **One win:** clear the goal.
- Every stream ends with an intermission report (best & worst calls named); every week ends with the **clip card** — the shareable score card.
- The deck: 30 clips at v1 (12 slop / 9 bangers / 9 mid), drawn without replacement per week. Content at scale is the lanes' job next: Gem writes clips, Grok tunes the matrix & the goal.

---

## v0.5 — Jan 1, 2027: RAT ROOM TYCOON is the lead (Chris: "this is the good one")

Chris's call, late morning Jan 1: **Rat Room Tycoon** leads — jam entry & product flagship both. An original parody streamer (long-haired "professional neckbeard") whose stream never ends; the bedroom is the environment & the first-person chair is the camera. Clips, trailers & pitches land on the monitor; the player picks the reaction (deadpan / hype / "this is garbage" / pause-and-rant); good calls grow the audience; the room decays (cans, plates, one suspicious rat); cleaning costs stream time, ignoring it costs more. Slop Hunt (v3) & Grand Theft Slop (v4) stand in the archive as playable experiments — Slop Hunt's Gatekeeper verdict DNA is this game's core loop from the other side of the desk. Standing rules carried in with the concept: no political commentary; made-up MMO names only; the parody streamer is the default skin everywhere (the jam skin is the jam's business). The wireframe at wireframes/rat-room-tycoon.html is the loop's skeleton; the run structure gets its own lock next.

---

## v0.4 — Jan 1, 2027: first-person leads again; the run structure is LOCKED

The chair's verdict on the top-down pass: "The first one was fun. The second one felt like Frogger, or a rudimentary game." Playtest verdicts outrank plans. **Slop Hunt (v3, first-person) is the lead again.** Grand Theft Slop (v4) stays in the repo as a documented experiment — archived, playable, not the entry's face. The two-camera picker shell was stood down mid-build; the picker idea survives as **themes for the first-person game** (content phase), not cameras.

**Run structure — LOCKED (Chris approved Jan 1, 2027):**
- One run = one stream: **8 corridors**, each ending at the golden Gatekeeper door.
- Every door is a **verdict moment**: the run pauses, the Gatekeeper delivers a line picked from the tier the corridor earned — great (clean & busy), ok (it passes), rough (a rat hit or heavy damage) — with the running score. +250 per door, +15 health.
- After corridor 8: **The Finalist Round** — a ninth corridor, denser spawns, top speed. Clearing its door completes the run.
- A completed run gets a **rank** from total score: Certified Banger / Solid Stream / Mid, Respectfully / Chat Is Disappointed (thresholds are a first cut; balance pass owns them).
- Death ends the run wherever it happens; the summary shows corridors cleared, slop cleared, rats spared vs hit, gavel accuracy.
- A clean run runs roughly 9–10 minutes; the 30-minute content bar is met through retries & the theme variants planned for content week.

This lock unblocks the lane packets: Gem's re-brief (corridor content & verdict lines at scale) & Grok's balance pass both target this structure now.

---

## v0.3 — Jan 1, 2027: the lead flips to top-down (supersedes v0.2's lead; v0.2 stays as a mode)

Chris, after four playtested passes: "What if the GTA option should have been our first choice?" Verdict: yes. **Grand Theft Slop** (v4/) is the lead build — a top-down, old-school-GTA-style street runner. You drive the Judgment Coupe down an endless city street, splat slop for points, honk to shove slop & hurry rats. Never — ever — run down a rat: each one earns a wanted star, three stars is a bust. Checkpoints close each block; the coupe's health is the second way to lose.

Why it leads: top-down movement is self-evident (the raycaster's one playtest flaw — "not obvious it is moving" — cannot occur), splat chaos reads in seconds on a phone (the jam is a trailer vote). A car on a street is the easiest re-skin in the chassis catalogue. What carried over: theme/engine separation, auto-forward + steer skeleton, escalation, the rat rule (now with legal teeth), the quips, zero spend. What was replaced: the renderer & the verb — driving instead of gavelling. Slop Hunt (v3) stands as the second mode, headed for the same theme picker Chris asked for: the player chooses their world before they play.

---

## v0.2 — Jan 1, 2027: the pivot (supersedes the concept below; the method sections still apply)

Chris redirected the concept on Day 1 after playing the v0.1 card build:

- **You are Asmongold.** The dev-team premise is dropped. The player is the judge himself.
- **Movement is early-Doom**: a first-person raycast corridor. WASD + arrow-key turning, Space or click to swing.
- **The action is blasting**: waves of slop submissions (AI Slop, Asset Flips, Crypto Grifts) pour in & the player drops them with the Gavel of Judgment before they breach.
- **Why**: the ultimate goal (Chris, Jan 1) is bigger than the jam. The built game is the **showcase for a sellable product** — branded engagement games on a reusable chassis. Brands get the same engine re-skinned with their hero, enemies & lines. Chris sells them; Muse builds them with him, in volume.
- **Binding design rule**: engine & theme stay separate. Everything brand-specific (hero, enemies, quips, colors, floor plan) lives in `v2/theme.js`. The engine reads only that file's contract. A re-skin is a content job, never a rebuild.
- **Status of v0.1**: the card game (root files) stands as Pass 1 — a complete, playable experiment & the control group for this pivot. The v0.2 prototype lives in `v2/`. Gem's Packet 001 (dev-team content) is held; a re-brief follows once the v0.2 shape survives playtesting.
- **Open questions for playtest**: does raycast movement feel right at this speed? Is hitscan gavel play fun for 30 minutes with wave escalation alone? What replaces the level structure — endless waves, or judged "finalist" rounds every few waves?

---

## The pitch
You are the human quarterback of an AI dev team. Your agents are brilliant & completely out of control: ask for a landing page & someone starts building a space station. Your job is to scope, reject, redirect & ship — before the budget & the deadline bleed out. At the end of each level, **Asmongold presides as gatekeeper**: if the build is worthy, it advances. If it is scope-creep slop, it dies in front of the king.

Why this wins its audience: the player *is* Asmongold's viewer — he literally challenged them to go build an AI game. The game is the jam, played back at the jam. The rigor is the gameplay: this entry is also a working demo of the ModelTweaking three-lane method (human directs, AI does the legwork, human verifies).

## Core loop (one round ≈ 2–3 minutes)
1. **Brief lands.** A client request with a deadline & a budget (e.g. "a booking page for a 12-person barbershop").
2. **Agents pitch.** Three agent cards appear — each proposes a build with a scope, a cost & a time. At least one is always an overbuild (gold-plated, AI-blockchain, moon-base energy). Pitches get funnier & more unhinged as levels rise.
3. **Quarterback calls.** Approve / cut / send back with a note. Every approval spends Budget & Days. Cuts cost a little Morale. Sending back costs Days but can shrink scope.
4. **Events fire.** Random chaos: an agent "refactors" the finished thing at 2 AM, a vendor deprecates your stack, the client "just has one small change."
5. **Ship or sink.** Ship a working build before Days hit zero to face the Gatekeeper. Ship nothing, or ship overbuilt slop — the level fails either way.

## Meters
- **Budget** — money left. Overbuilds torch it.
- **Days** — clock to the deadline.
- **Scope** — how bloated the current build is vs. the brief. High scope = Gatekeeper risk.
- **Morale** — cut too brutally & the agents start shipping garbage on purpose.

## Levels & the Gatekeeper
- Each level = a bigger client, a tighter deadline, wilder agents.
- End-of-level judgment: Asmongold weighs what you shipped — on-brief, on-time, on-budget — in his voice: blunt, funny, fair. Worthy → next level. Slop → rejection cutscene & retry.
- Progression hook: later levels add agent personalities (the Overbuilder, the Refactor Gremlin, the Yes-Man who agrees to every client change) & multi-agent pile-ups where two agents merge their overbuilds into one mega-slop.

## Writing plan (dialog & story)

There is no cinematic storyline & no branching novel. The writing *is* the content. All of it is short-form card text:

- **Client briefs** — 8 short paragraphs, one per level. Plain setup, no drama.
- **Agent pitches** — the biggest pile. One or two lines each, written per agent personality (the Overbuilder, the Refactor Gremlin, the Yes-Man, the Free One). Volume comes from variations, not length.
- **Event cards** — 20–30 one-liners with a mechanical effect (the 2 AM refactor, the client's "one small change").
- **Gatekeeper judgments** — pass & fail lines per level plus a generic pool. These carry the trailer, so they get the most care: blunt, funny, fair, affectionate parody of the host's public persona — never mean, never a deepfake of anything private.
- **UI microcopy** — buttons, meter labels, win/lose screens. An hour's work, total.

Who writes it: Gem & Grok draft in bulk from packets (personality sheets & tone rules set by Muse, approved by Chris). Free ChatGPT gut-checks. Muse edits every line for house style before it enters the data tables — in-game text is published content, so the "&" rule applies to it. Chris approves tone, especially the Gatekeeper's.

When: inside the window. Character concepts & tone notes are pre-jam ideas (allowed); the actual lines are game content & get written from Jan 1, same as code.

## Win / length
- A run of ~8 levels with rising chaos lands at 30+ minutes with retries & alternate pitches — meets the jam's gameplay minimum without padding: replay value comes from randomized pitches & events, not grind.

## Scope guardrails (the anti-Gem rules — binding on all lanes)
- One screen, card-based. No engine, no 3D, no physics, no accounts, no servers.
- Every feature must answer: does the trailer shot exist? If not, it is cut.
- If a lane proposes something that needs a new tool, a new asset pipeline or a new week — it is an overbuild. It goes in the game as a pitch card, not in the build.

## Tech architecture
- **Stack:** single-page HTML5 + vanilla JavaScript + CSS. DOM/card UI (not canvas) — fastest to build, easiest to QA, runs anywhere.
- **Data-driven:** pitches, events & judgments live in plain JS data tables, so writing lanes (Gem, Grok, ChatGPT-free drafts) can add content without touching game logic.
- **Build:** one static folder, zipped for itch.io (HTML5 embed). Target well under the 512 MB cap — this should ship in the low single-digit MB.
- **No backend, no sign-ins, no analytics.** Saves in localStorage only.
- **Art:** flat, bold, meme-literate UI; generated portraits for the agent characters & the Gatekeeper; JPG/PNG only. Keep likeness stylized & parodic — he is the jam's host & the game's judge, drawn as a character, not a deepfake.

## Team lanes (three-lane workflow, jam edition)
**Editing rule (Chris, Dec 31, 2026):** all lanes edit dev only — nobody edits production directly. Muse is always the one who pushes dev → production. Dev gets a back-sync only when production itself was edited directly (emergency hotfix), never as a routine after a push.
- **Chris** — entrant & human quarterback. Final calls, sign-ins (Discord phone verify, Twitch link, itch.io), trailer approval.
- **Muse** — orchestrator & production lane. Architecture, game logic, integration, QA passes, itch.io packaging, submission checklist.
- **Grok** — build lane. Systems & content drafts, pitch/event writing, playtest passes. His API cap is spent deliberately, not on bulk volume.
- **Gem** — dev lane & the primary code-writing volume (Chris, Dec 31: Gem has plenty of time for real code writing). He works from Muse's precise assignment packets (spec, file list & acceptance checks spelled out, since he needs specific instructions). Muse reviews his code line by line before anything pushes. Scope-checked like everyone else — the guardrails above are his too.
- **ChatGPT (free)** — QA lane only. Quick drafts & gut-checks. No paid plan (Chris, Dec 31: "I don't want to pay for that one").

## Resolved detail (Chris flagged Dec 31, decided Dec 31)
- **How free ChatGPT integrates: both lanes.** In the process it stays QA-only. In the fiction it is a character — **the Free One**: enthusiastic, slightly out of date, prone to getting rate-limited mid-pitch. A joke & the AI disclosure in one move. Chris approved Dec 31, 2026.

## Schedule (build window Jan 1–28, 2027 CT)
- **Jan 1–3** — core loop playable end-to-end with placeholder content (Levels 1–2).
- **Jan 4–10** — content build-out: all levels, pitch & event tables, Gatekeeper judgments.
- **Jan 11–17** — art pass, sound-lite (free/CC0 only), balance & playtest.
- **Jan 18–24** — hard freeze on features. Bug fixes, trailer shoot (60s, ≥30s unedited gameplay).
- **Jan 25–28** — itch.io page, disclosure form (list every AI tool used), final submission. Buffer is deliberate: submit by Jan 27, not Jan 28.
- **Jan 29–31** — trailer voting. **Feb 1** — live finals.

## Compliance checklist
- [ ] Game started from scratch after Jan 1, 12:00 AM CT (this doc is pre-jam planning — allowed: ideas, tools, teammates)
- [ ] 30+ minutes of gameplay
- [ ] Browser-playable build on itch.io, ≤512 MB, no downloads/extensions
- [ ] Trailer ≥60s with ≥30s unedited gameplay, public on YouTube/Twitch/Vimeo
- [ ] AI tools disclosed on the entry form (Muse, Grok, Gemini, ChatGPT-free — plus any art/audio tools actually used)
- [ ] Chris: Discord phone verification + Twitch account link (sign-ins are his lane)
- [ ] itch.io account ready before upload week (Chris's lane — sign-in)

## Budget posture
Lean by design (Chris, Dec 31): limited tokens earmarked for this. The concept carries the weight — writing & judgment calls over asset volume. No paid tools, no paid ChatGPT.
