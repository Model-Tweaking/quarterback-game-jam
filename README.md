# Quarterback

You are the human quarterback of an AI dev team. Your agents are brilliant & completely out of control: ask for a landing page & someone starts building a space station. Scope it, cut it, ship it — before the budget & the deadline bleed out. At the end of each level the Gatekeeper judges the build. Worthy advances. Slop dies.

An entry in **Asmongold's AI Game Jam** (build window Jan 1–28, 2027), built in public.

## Start here
- Design & architecture: [docs/game-design-and-architecture.md](docs/game-design-and-architecture.md) — the pitch, the loop, the levels, the tech plan, the schedule & the scope guardrails.

## Environments
- `dev` = where all editing happens. Every lane — Muse, Gem & Grok — works on `dev`. Nobody edits production directly.
- `main` = production. What is on `main` is what ships.
- Muse is the only lane that pushes: checked work moves from `dev` to `main` through Muse, always.
- If production is ever edited directly (an emergency hotfix), dev gets back-synced so it never builds on a stale base. A routine push changes nothing on dev's side.

## The team
- **Chris Jones** — entrant & human quarterback
- **Muse** — orchestration & production
- **Grok** — build lane
- **Gem** — dev lane
- **ChatGPT (free)** — QA & quick drafts

AI tools used are disclosed on the jam entry form, per the rules.

## Status
Pre-jam planning. The game itself is built from scratch inside the jam window, per the rules — code lands here starting Jan 1, 2027 (CT).
