# The Game Artifacts — ModelTweaking Building Methodology

The Asmongold AI Game Jam entry was built to be copied. This folder holds the reusable artifacts from that build, packaged so another human + agent team can run the same play: a brand-blind game chassis, the contract a new skin is written against & the two documents the whole method runs on.

The methodology in one line: **lanes build, a human judges, one coordinator ships & the log proves it.**

## The artifacts

| Artifact | What it gives you |
| --- | --- |
| `theme-contract.md` | The full `QB_THEME` interface for the v3 chassis: required keys, the map format, declarative drawings, balance numbers & the acceptance checks. |
| `starter-theme.json` | A complete, valid theme with placeholder copy. Rename, recolor & rewrite it — it runs as-is. |
| `packet-template.md` | The assignment format our lanes work from: context, locks, contracts, acceptance checks, hand-back. |
| `buildlog-template.md` | The project log skeleton & its rules: verdicts verbatim, costs stated, nothing deleted. |

Working examples live one folder up: `v3/theme.js` (Asmongold Office), `v3/themes/modeltweaking-demo.js` (a SaaS skin) & `v3/themes/example-json-theme.json` (a full skin as pure data — the proof a re-skin can be a content job with zero code).

## The rules that travel with the artifacts

- **Engine & theme stay separate.** Nothing brand-specific is hard-coded into the engine. A new brand is a theme file, not a fork.
- **Every skin needs a friend.** One character is never a target; striking it costs the player. Judgment includes knowing what not to hit.
- **Content rating is a theme choice.** The jam skin writes R in voice & PG in content; a sellable default skin writes PG. The chassis takes no position.
- **A build is done when a human has played it** & the verdict is in the log.

## Receipts

- `BUILDLOG.md` (repo root) — nine passes, every verdict & every cost, $0 cash to date.
- `docs/game-design-and-architecture.md` — the design record the lanes built against.
- The repo itself — every superseded build kept in its own folder, nothing deleted.
