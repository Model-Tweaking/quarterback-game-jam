# Quarterback Game Jam: Chassis + Playfeel Rev (v0.11)

First-person corridor runner chassis built with zero dependencies (vanilla ES5 + Canvas + WebAudio). Every brand string, color token, map, balance number, atmosphere ramp & sprite definition lives outside `v3/engine.js` inside a single `window.QB_THEME` pack or declarative JSON file.

## What's Inside `v3/`
- `v3/engine.js` (Brand-blind chassis): raycaster with offscreen procedural wall textures, `zbuf` wall & sprite occlusion, shared `targetAt(px, py)` hover/strike hit test, reactive canvas reticle (neutral crosshair, tightened threat brackets, pulsing `NO` friend warning & diagonal hit-marker ticks), optional Pointer Lock FPS strafe mode (`L` / `Lock` button with graceful fallback), combo multiplier loop (`1x` -> `2x` -> `3x` -> `4x`) with pitch-rising WebAudio SFX, per-crossing dynamic atmosphere & fog ramp, `P`/`Esc` + visibility/blur Pause, Endless mode with `localStorage` best stats & `QB_DEBUG` corner QA overlay.
- `v3/theme.js`: **Asmongold Office** (Asmongold AI Game Jam entry), 8 crossings + Finalist Round, rat friend rule, office-mess HUD, pitches, verdicts, ranks, Clip Card & office decor draw hooks.
- `v3/themes/modeltweaking-demo.js`: **SaaS Slop Hunt** demo skin (`?theme=demo`) in Cycle 3 dark slate/amber/violet styling. Zero engine edits.
- `v3/themes/example-json-theme.json`: **Pixel Newsroom** (`?theme=json`), a pure JSON zero-JS skin using declarative `decorSpecs`, `friendSpec` & `enemySpecs` shape arrays.
- `v3/index.html` & `v3/styles.css`: dynamic `<title>` & HUD labels, theme switcher chips (`index.html`, `?theme=demo`, `?theme=json`), `?mode=endless`, `?debug=1`, responsive `960x600` desktop & `390x844` mobile layout.

## Controls & Query Flags
- Move: `A`/`D`, Arrow keys, optional Pointer Lock strafe (`L` or `Lock`) or mobile edge `<` / `>` buttons.
- Strike: click/tap directly on the canvas or press `Space`.
- Pause: `P` or `Esc` (auto-pauses on tab hide or window blur).
- Mute: HUD button or `M`.
- QA overlay: `` ` `` backtick toggle or `?debug=1` (exposes `window.QB_DEBUG` including `aim: "free" | "lock"`).
- Modes: `?theme=demo`, `?theme=json`, `?mode=endless`.

## Packaging for itch.io
Run `sh scripts/build-itch-zip.sh` to generate `dist/asmongold-office-itch.zip` (uses `zip` or falls back to `python3` zipfile) & verify it stays under the 512 MB cap.
