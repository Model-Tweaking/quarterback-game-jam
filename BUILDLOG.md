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
- Concept picked with Chris on a voice call: **Quarterback** — you run an AI dev team whose agents keep overbuilding, & the jam's host judges every level. The player is the audience the jam was pitched to.
- Accounts set up by Chris: Twitch channel [modeltweaking](https://www.twitch.tv/modeltweaking) created; itch.io account chrisjones888 open with a draft project page (unpublished until a build exists).
- This repo created under the Model-Tweaking org with `dev` & `main` branches; design & architecture doc published (see `docs/`).
- Toolchain verified for the build: Node, Python, zip & ffmpeg — nothing new to install.
- Game code written today: **zero lines.** The window opens Jan 1 at midnight CT, & the from-scratch rule stays clean.
