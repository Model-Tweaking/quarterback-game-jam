# Theme Contract — Quarterback Chassis v0.11

Part of the **ModelTweaking Building Methodology**: the reusable artifacts, published so another human + agent team can build what we built.

This contract is the whole interface between the game engine & a brand. The engine (`v3/engine.js`, ES5, zero dependencies) is brand-blind: it reads one object, `window.QB_THEME` & nothing else. A re-skin is a content job against this contract — never a rebuild.

Receipts: the chassis runs three live skins today — Asmongold Office (`v3/theme.js`), a SaaS demo (`v3/themes/modeltweaking-demo.js`) & a newsroom written as pure JSON data (`v3/themes/example-json-theme.json`). Every pass that produced them is in `BUILDLOG.md`.

## How a theme loads

- JS theme: a script sets `window.QB_THEME`, then `engine.js` loads. See `v3/index.html` for the loader.
- JSON theme: fetch the JSON, assign it to `window.QB_THEME`, then load `engine.js`. See the `?theme=json` branch of `v3/index.html`.
- On load, the engine validates the theme & throws a `QB_CHASSIS` error naming every missing key. A theme that loads without that error meets the contract.

## Required keys

The engine refuses to run without these 22:

| Key | Shape | What it is |
| --- | --- | --- |
| `id` | string | Theme slug. Namespaces saved scores, so two skins never collide. |
| `title` | string | The title painted on the opening scene. |
| `pageTitle` | string | The browser tab title. |
| `heroName` | string | Who the player is. |
| `weaponName` | string | What the player strikes with. A look lives here; the strike itself is engine-side. |
| `tagline` | string | One line under the title. |
| `startLabel` | string | The click-to-start prompt. |
| `colors` | object | The palette. See the color table below. |
| `ui` | object | Every label & message string. See the UI list below. |
| `enemies` | array | What the player strikes. See the enemy table below. |
| `friend` | object | The one character who is never a target. See below. |
| `quips` | object | Event lines: single strings or arrays the engine picks from. |
| `runLength` | number | Crossings per run. Our jam run uses 8, plus a finalist round. |
| `finalistName` | string | The name of the last crossing. |
| `verdicts` | object | `{ great: [], ok: [], rough: [] }` — judge lines per crossing, picked by the run thresholds. |
| `ranks` | array | `[{ min, name }]` — the end-of-run ranks, highest first. |
| `pitches` | array of strings | One judged pitch per crossing. Bring at least `runLength + 1`. |
| `run` | object | The balance numbers. See the run table below. |
| `map` | 2D array | The corridor. See the map section below. |
| `playerStart` | `{ x, y }` | Where the run begins. |
| `doorY` | number | The row of the golden door. |
| `decorTypes` | array of strings | The furniture set. Each name needs a spec or a draw function. |

Optional keys the engine uses when present: `atmosphere` (fog & warm/cool ceiling/floor shading), `decorSpecs`, `enemySpecs`, `friendSpec` (declarative drawings, below) & combo tiers inside `run.combo` (sane defaults exist).

## Colors

24 keys are required inside `colors`: `ceiling`, `floor`, `stripe`, `wallA`, `wallB`, `wallGold`, `hudText`, `accent`, `pageBg`, `surfaceBg`, `border`, `barBg`, `healthFill`, `mutedText`, `btnText`, `btnHover`, `quipText`, `overlayBg`, `white`, `shadow`, `flash`, `eyeDark`, `weaponHandle`, `weaponShade`.

A theme may add more keys (decor colors, enemy colors). Everywhere else in the theme, a color is named by its key — never written as a raw value. That rule is what keeps the engine brand-blind.

## The map

A 2D array; each row is one slice of the corridor. Our themes use 64 rows × 9 columns.

- `0` — open floor.
- `1` & `2` — wall bands (the engine shades them differently, which makes speed readable).
- `3` — the door row, near the far end. `doorY` names its row.

Row 0 & row 1 are the sealed start; the side columns stay walls; the middle stays open. Keep that shape & any length works.

## Enemies & the friend

Each enemy: `{ id, name, color, hp, score, drift, minLevel, weight }`.

- `color` — a key into `colors`.
- `drift` — how hard it slides toward the player's lane (0 stays put).
- `minLevel` — the first crossing it can appear in.
- `weight` — spawn frequency relative to the others.

The friend: `{ name, color, hp, hitFloat, hitQuip, safeFloat, safeQuip }`. Striking the friend costs the `friendPenalty` & shows the `hitQuip`; letting the friend cross pays the `friendBonus`. Judgment includes knowing what not to strike — every skin needs a friend.

## Declarative drawings (JSON themes)

A character or a furniture piece is a list of parts inside a 0–1 box:

```
{ "shape": "roundRect", "x": 0.08, "y": 0.08, "w": 0.84, "h": 0.84, "r": 0.16, "color": "foeCoral" }
```

Shapes: `rect`, `circle`, `roundRect`. Enemy drawings live in `enemySpecs` by enemy `id`; the friend's in `friendSpec`; furniture in `decorSpecs` by decor type name.

JS themes may instead provide draw functions — `drawDecor`, `drawFriend`, `drawWeapon` — for shapes the parts list cannot express. The Asmongold Office & SaaS demo themes do this. A JSON theme needs no code at all.

## UI strings

`ui` carries every word the chassis shows: HUD labels (`scoreLabel`, `stageLabel`, `healthLabel`, `goalLabel`, `meterLabel`, `comboLabel`), pause & mute labels, touch labels, the verdict screen (`verdictHeading`, `verdictJudgePrefix`, `verdictSubmissionPrefix`, `verdictFinalistPrefix`, `verdictNextLabel`), the end screens (`winTitlePrefix`, `winBody`, `loseTitle`, `retryLabel`), the kill toast (`killToast`, with `{quip}`, `{name}` & `{score}` placeholders), `statsLabels`, the `summaryCard` lines, `friendLabel`, `controlsNote` & the theme-switcher labels. The newsroom JSON is the complete worked list — copy its key set exactly.

## Run balance

`run` holds the numbers a balance pass tunes: `baseSpeed`, `speedPerLevel`, `steerSpeed`, `fireCooldown`, `enemyDamage`, `doorHeal`, `doorBonus`, `dodgeBonus`, `friendBonus`, `friendPenalty`, `meterPerDoor`, `meterPerBreach`, `meterCap`, `minSpawnGap`, `spawnEveryTiles`, `spawnTighten`, `finalistSpawnGap`, `decorSpawnMin`, `decorSpawnRand`, `friendSpawnMin`, `friendSpawnRand`, `verdictGreatKills`, `verdictRoughDamage` & optional `combo: { tiers: [{ min, mult }] }`. The newsroom JSON carries our current tuned values — start there.

## Acceptance checks

A new theme is done when all four pass:

1. The engine loads it with no `QB_CHASSIS` error.
2. `node --check` passes on every JS file the theme ships.
3. The brand-blind check holds: searching `engine.js` for hex colors & brand strings returns zero. The engine never changes for a skin.
4. A human playtests it & the verdict goes in the BUILDLOG, in the human's own words.

## Start from a working file

- `starter-theme.json` (beside this doc) — a complete, valid theme with placeholder copy. Rename, recolor, rewrite & it runs.
- `v3/themes/example-json-theme.json` — the newsroom, a finished JSON skin with real copy & tuned balance.
