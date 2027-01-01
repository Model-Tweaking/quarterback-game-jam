# Build Log — Quarterback

How a human & his AI team enter a game jam, documented as it happens. Every entry is written when the work happens, not reconstructed later. Receipts first.

## How we're entering (the method)

- **Chris Jones** is the entrant & the human quarterback. He makes the final calls, holds the accounts & does every sign-in himself.
- **Three lanes.** Dev: Gem & Grok build & stage. QA: Chris + free ChatGPT gut-check. Production: Muse checks the work line by line & ships it.
- **All lanes edit dev. Muse alone pushes to production.** Dev gets a back-sync only when production itself is edited directly.
- **Scope guardrails.** One screen, card-based, no engine. Every feature must answer one question: does the trailer shot exist? If not, it is cut. Overbuilds go in the game as jokes, never in the build as work.
- **Budget posture.** Lean on purpose. The concept carries the weight — writing & judgment over asset volume. No paid tools. ChatGPT stays on the free tier.
- **Why document it.** The entry is a demo of the method as much as a game. This log is the proof-of-work: what was tried, what it cost, what broke, what shipped.

## Entries

### Dec 31, 2026 — Day 0 (pre-jam: ideas, tools, teammates only)

- Rules pulled from the jam site & press coverage, cross-checked: build window Jan 1–28, 2027 (CT), new game from scratch, 30+ minutes of gameplay, browser build on itch.io, trailer 60s+ with 30s+ of unedited gameplay, AI tools disclosed on the entry form.
- Eligibility cleared: the Discord account (chrisjones8888, created Mar 31, 2026) beats the Dec 1, 2026 cutoff. Joined the jam Discord server; phone verification completed.
- Concept picked with Chris on a voice call: **Quarterback** — you run an AI dev team whose agents keep overbuilding. The jam's host judges every level. The player is the audience the jam was pitched to.
- Accounts set up by Chris: Twitch channel [modeltweaking](https://www.twitch.tv/modeltweaking) created; itch.io account chrisjones888 open with a draft project page (unpublished until a build exists).
- This repo created under the Model-Tweaking org with `dev` & `main` branches; design & architecture doc published (see `docs/`).
- Toolchain verified for the build: Node, Python, zip & ffmpeg — nothing new to install.
- Game code written today: **zero lines.** The window opens Jan 1 at midnight CT. The from-scratch rule stays clean.

### Jan 1, 2027 — Day 1 (build window open)

- Chris's call: no overnight start. First session began with him at 5:20 AM ET, coffee rules in effect.
- Scaffold shipped by Muse (production lane): `index.html`, `styles.css`, `game.js` — the full core loop. Brief → three pitch cards → approve / cut / send back → chaos events → ship → Gatekeeper judgment → next level or retry. Meters: Budget, Days, Scope, Morale, Build.
- Content v1 in data tables: 5 agent personalities (the Overbuilder, the Refactor Gremlin, the Yes-Man, the Free One, the Rookie), Levels 1 & 2 complete with 9 pitches each (a barbershop booking page; a dental check-in system), 10 chaos events, 10 Gatekeeper lines.
- All JS syntax-checked; the full text passed the house-style grep (zero hits) before commit.
- Packet 001 out to Gem (dev lane): Levels 3 & 4 content, 12 more events, 6 more Gatekeeper lines — exact schema, tuning bands & acceptance checks spelled out. His lane, his volume; Muse integrates after line-by-line review.
- Capacity note: Gem's API is a $10 monthly credit (refreshed today), Grok's cap is spent deliberately, Muse's tokens stay earmarked. Time is the constraint, exactly as Chris called it on Day 0.
### Jan 1, 2027 — Pass 2: the pivot (same day, by design)

- Chris played Pass 1, then redirected the whole concept in one conversation: drop the dev-team premise, play **as Asmongold**, move like early Doom, blast the slop. The reason is bigger than the jam: the built game is the **showcase for a sellable product** — branded engagement games on a reusable chassis, re-skinned per brand, sold by Chris & built by the team in volume.
- Binding rule adopted: **engine & theme stay separate**. Everything brand-specific lives in the theme pack; the engine is brand-blind. A re-skin is a content job, never a rebuild.
- Pass 2 built the same day (Muse, production lane): `v2/` — a raycaster engine (grid map, DDA walls, billboard sprites, hitscan gavel, wave escalation) + the Asmongold theme pack (hero, three slop enemy types, quips, office floor plan with the golden Gatekeeper door). Syntax-checked, grep-clean, playable in chat within the hour.
- Pass 1 (the card game) stands as the control group. Nothing was deleted; pivots are cheaper when the old road stays on the map.
- Gem's Packet 001 (dev-team content) is held & will be re-briefed once the new shape survives playtesting. No lane effort wasted beyond a draft.
### Jan 1, 2027 — Pass 3: the corridor runs (playtest-driven)

- Chris played Pass 2 & filed the sharpest note of the day: with a solid ceiling & floor, movement was invisible. His fix, adopted whole: **the game moves forward on its own; the player only goes left & right.**
- Pass 3 (`v3/`) rebuilds the movement model as a corridor runner on the same raycaster: auto-forward run down a long corridor toward the golden door, A/D or arrow keys steer, Space or click swings the gavel. Scrolling floor stripes & banded walls make the speed readable. Slop stands in lanes ahead — dodge it for points or drop it in your lane; Asset Flips now drift toward your lane, which keeps steering honest. Reaching the door clears the corridor, heals a little & the next one runs faster & denser.
- Controls are now three inputs total. That is the brand-chassis version of the same lesson: the simpler the run, the wider the audience that can play a re-skin.
- The gavel swing from Pass 2 was approved by Chris exactly as built & carries over untouched. Playtest verdicts are design documents too.
- Pass 3.1, an hour later, also from the playtest chair: Chris asked for the gavel to follow the mouse so he can click the slop itself. Done — the pointer now aims the hammer & a click strikes whatever it lands on (within reach; too far earns a "let it come to you"). Space still swings at your lane for keyboard-only play.
- Pass 3.2, minutes later: Chris asked for the click to *feel* like something. Kills now burst into particles in the slop's own color, the score floats up off the body, the screen kicks a few pixels & a synthesized pop-thump sounds (WebAudio, zero audio assets — a re-skin stays file-light). Non-lethal hits spark smaller & tick. Juice is not decoration; it is the receipt the player gets for a good click.
- Pass 3.4: two more notes from the chair, both character truths. (1) "He likes rats" — so rats now cross the corridor as friends: never targets. Gavel one & it costs 150 points & the judge's displeasure ("NOT THE RATS. Never the rats."); let one cross & it pays +50 respect. Judgment includes knowing what not to strike — the clicker game grew a conscience. (2) "The hammer is too big" — the gavel shrank by roughly half, so it stops covering the very thing you are aiming at.
### Jan 1, 2027 — Pass 4: Grand Theft Slop takes the lead

- Chris, mid-morning: "What if the GTA option should have been our first choice?" It should have been. Pass 4 (`v4/`) rebuilds the lead as a top-down, old-school-GTA street runner: the Judgment Coupe, an endless scrolling street, slop to splat, a horn that shoves slop & hurries rats. Rats have legal protection. Run one down: a wanted star & sirens. Three stars: BUSTED. The rats testified.
- Why it leads: the raycaster's only real flaw (movement you could not feel) is impossible top-down; splat chaos reads in three seconds on a phone; this contest is a trailer vote; a car on a street is the easiest re-skin a brand will ever be offered.
- Nothing was thrown away. Passes 1–3 sit in this repo in their own folders with their history intact — the card game, the wave shooter, the corridor runner — an archive of the road here, which is itself the artifact Chris asked to keep. Slop Hunt (v3) is now the second mode, bound for the theme picker: the player picks their world before they play.
- The pivots are the method working as designed: every turn came from the playtest chair, every pass cost $0 cash. The log you are reading is the receipt.
- Pass 4.1, from the chair: "good first pass — you're constrained to the road & the mouse; should it be back & forth & click?" Yes on both counts. The coupe is off its leash: sidewalks are fair game at near-full speed, grass is slow & rough & dusty, only the buildings still say no. The controls are now exactly his formula — back & forth steers (keys, mouse, or touch). The click is a boost: catch the grift, close the gap, or ruin your day at speed. The horn retired to make room; one verb per mode is the house style.
- Pass 4 verdict, from the chair, same morning: "The first one was fun. The second one felt like Frogger, or a rudimentary game." Recorded without argument — playtest verdicts outrank plans here. The top-down experiment taught its lesson cheaply: top-down reads as simple, first-person reads as *being there*. Grand Theft Slop stays in the archive as a documented experiment; the lead flips back to Slop Hunt. The picker idea survives in its stronger form — themes for the first-person game, not cameras. The half-built two-camera shell was stood down mid-refactor & both builds left working standalone.
- Pass 5 — the run structure is locked & built the same morning (Chris's pick). One run = one stream: 8 corridors, a Gatekeeper verdict at every door (great / ok / rough, judged on the corridor you just ran), then The Finalist Round — denser, fastest, ninth. Finish it & the run earns a rank, from Certified Banger down to Chat Is Disappointed. Death ends the run with the full stat sheet: corridors cleared, slop cleared, rats spared vs hit, gavel accuracy. The design doc is at v0.4 & the lane packets finally have a fixed target.
- Same morning, creative Chris brought in from another lane: **Rat Room Tycoon** — the environment is the streamer's bedroom. You sit in the chair (first person again; the day's lesson held). Pitches & clips land on the monitor. You pick the reaction: deadpan, hype, "this is garbage," or pause & rant. The room decays around you; the rat is a resident, not a prop. Wireframed & playable the same hour (wireframes/rat-room-tycoon.html) — audience, pause meter, room mess, chat as a character, plus the shareable clip card at the end of the stream. It does not displace Slop Hunt; it is the judgment fantasy from the other side of the desk. A second title on the chassis roadmap. Two notes carried in from the creative itself, both adopted: no political commentary (it dates & splits the room). The product's default skin is an original parody streamer — the jam skin is the jam's business, the sellable one needs no one's permission. Made-up MMO names only.
- The chair has ruled: **Rat Room Tycoon is the good one** (Chris, late morning Jan 1). It leads now — jam entry & product flagship. Slop Hunt & Grand Theft Slop take their places in the archive as playable experiments; nothing built today was wasted, since the verdict loop Slop Hunt taught us is the Tycoon's core mechanic wearing a desk instead of a corridor. Design doc v0.5 records the flip. Next: the Tycoon gets the same treatment everything else got — a locked run structure, then content at scale from the lanes.
- Pass 6 — Rat Room Tycoon is a full game now (ratroom/, theme/engine split). The locked structure: 12 clips per stream, 3 streams per week, audience goal 2,500 from a 412 start, escalating multipliers against thinning chat patience, two ways to lose (the audience walks; the room gets condemned — the rat testified), intermission reports naming your best & worst calls, & the clip card as the week's score card. Thirty clips in the first deck. Total elapsed from "this is the good one" to a playable week: under an hour, still $0.
- **Cost of the first pass: $0 cash.** One fraction-of-a-cent Gemini API test call against the monthly credit; zero xAI spend (the test calls stalled in the proxy & never reached xAI); one focused Muse session & about an hour of Chris's morning in short bursts. The lean-budget posture is not a slogan so far — it is the receipt.
