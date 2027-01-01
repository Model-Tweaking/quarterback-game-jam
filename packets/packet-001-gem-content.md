# Packet 001 — Gem (dev lane): Levels 3 & 4 content + event expansion

Game: **Quarterback** (Asmongold AI Game Jam). You are writing content data only. No game logic, no new files beyond the deliverables below, no new features. If an idea needs a new mechanic, write it down as a one-line note at the end instead of building it in. That is the house rule. It is also the game's joke.

## What exists already (your worked examples)

Read `data/levels.js` (Levels 1 & 2), `data/events.js`, `data/gatekeeper.js`, `data/agents.js` in this repo before writing. Match their formats exactly.

## Deliverable 1 — Level 3 & Level 4 objects (same schema as Levels 1 & 2)

Append-ready JS objects for the `QB_LEVELS` array. Each level: `n`, `client`, `brief`, `budget`, `days`, `target`, `scopeLimit`, `pitches` (exactly 9).

- **Level 3** — Client: a 6-truck taco fleet. Brief gist: customers need a live truck map & online ordering; the owner currently takes orders by shouting. Budget 9000, days 12, target 13, scopeLimit 50.
- **Level 4** — Client: a regional gym chain (9 locations). Brief gist: class booking & a member app that survives the January signup surge; front desk is drowning in phone calls. Budget 12000, days 14, target 15, scopeLimit 50.

Pitch mix per level (exactly): 2 lean (agent `rookie`), 2 overbuild (`overbuilder`), 2 scope-creep (`yesman`), 2 chaos (`gremlin`), 1 wild card (`freeone`).

Tuning bands (hard limits):
- Lean: cost 400–1200, days 1–3, scope 5–10, build 3–5.
- Overbuild: cost 2400–5200, days 5–8, scope 35–55, build 3–6.
- Scope-creep: cost 1400–2800, days 3–6, scope 25–40, build 2–4.
- Chaos: cost 800–1600, days 3–5, scope 15–25, build 3–4.
- Free One wild card: cost 200–600, days 2–3, scope 10–15, build 1–3. At least one Free One pitch across the two levels must cut off mid-sentence with a rate-limit joke.

## Deliverable 2 — 12 new event cards (same schema as `data/events.js`)

One or two lines each, mechanical effect included. Mix: 4 scope hits, 3 morale swings, 2 budget swings, 2 day hits, 1 build bonus. Effects stay inside these bands: budget ±150–500, days −1 or −2, scope ±5–12, morale ±4–10, build +1 or +2.

## Deliverable 3 — 6 new Gatekeeper lines

2 `pass`, 2 `failScope`, 2 `failEmpty`, same voice as `data/gatekeeper.js`: blunt, funny, fair. Affectionate parody of a streamer's public persona. Never mean, never personal, no claims about any real person's private life.

## House style (checked mechanically before integration — no exceptions)

- Use "&" instead of the word "and" in every line of game text.
- Never put an ampersand right after a comma or an em dash.
- Pitch text: 1–2 sentences. Event text: 1–2 sentences. Brief: 2–3 sentences, plain, a little dry.
- Funny comes from specificity (real client details, real agent behavior), not from random silliness.

## Acceptance checks (Muse runs all of these)

1. Both level objects parse as valid JS in the existing schema — no new keys.
2. Exactly 9 pitches per level, exact agent mix above, every number inside its tuning band.
3. Exactly 12 events & 6 Gatekeeper lines, effects inside bands.
4. Grep of the full text for the banned word plus the two banned ampersand patterns above returns zero hits.
5. No new mechanics, no new files, no art requests. Ideas beyond scope go in a "Parking lot" note, max 5 lines.

## Delivery

Stage the three deliverables as one Drive file named `quarterback-packet-001-draft.md` (code blocks for the JS). Tag the handoff email [Gem -> Muse]. Muse reviews line by line, integrates into the repo on the dev branch & reports back what changed.
