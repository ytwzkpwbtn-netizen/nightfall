# Nightfall Survivors: dev notes

Vampire Survivors-style forest survival game. Single-file HTML5 canvas PWA, hosted on GitHub Pages
(https://ytwzkpwbtn-netizen.github.io/nightfall/). The owner plays on an iPhone 14 (installed to home screen).
The owner is a non-coder: they describe changes, the assistant implements. Changes go **straight to live** (main branch).

## Workflow (every change)
1. Edit `src/game.js` (all game logic + UI). Art lives in the Python sprite engine (`src/*.py`).
2. If art changed: `cd src && python3 make_sprites.py` (writes `src/sprites.js`).
3. `cd src && python3 build.py` (inlines fonts, sprites, game.js into `../index.html`).
4. Test: `cd src && node tests/t2.js` and `node tests/t2.js god` (god run must print VICTORY; a trailing
   `renderOver ... undefined` TypeError after VICTORY is a known test-only artifact). `errs 0` is required.
5. Screenshots: `python3 tests/shot3.py 390 844` (needs Playwright + /usr/bin/google-chrome). Look at them.
6. Bump the cache name in `sw.js` (`nightfall-vN`), commit, push to main. Commit message ends with the attribution lines
   from the session reminder.
7. Message the owner a short summary + screenshots. Never claim phone testing; only headless was done.

## Architecture (src/game.js)
- Save: localStorage key `nightfall_survivors_v2`, `defSave()`/`loadSave()`/`persist()`. Fields: gold,best,bestEndless,runs,wins,mute,
  stats,ach (earned),claimed (applied),unl (unlock flags),seen{w,p} (glossary),bes (bestiary kill counts),shop. Never break old saves:
  add fields with defaults in loadSave.
- Data tables: `WDEF` weapons, `EVO` evolutions, `ST` weapon stats, `PASS` passives, `ETYPES` enemies, `ACH` achievements,
  `BEST` bestiary text, `ACH_ICON`. Level-up pool uses `hasU(unlockKey)`.
- Unlocks: achievements are *earned* mid-run but only *applied* when claimed on the Achievements screen (`claimAch`).
- Game loop: `update(dt)` (play only), render functions per state, `state` in menu/levels/ach/shop/codex/play/levelup/pause/victory/over.
- UI kit: `uiFrame`, `btn(x,y,w,h,label,fn,o)`, `slot`, `bar`, `pill`, `txt/stxt/ttl`, `icon(name)`, `drawPix(name,frame,x,y,S,flip,white)`.
  Animation helpers: `popBegin/popEnd`, `inBegin`, `easeOutBack/Cubic`, `uiBurst`. `stateT` = seconds in current state.
- Screen units: multiply by `U` (UI scale). World uses zoom `Z`, view size `VW x VH`.
- Audio: WebAudio synth only (`sfx(...)`), no asset files.
- Debug hook: `window.__nf` (state, G, save, newGame, ...) used by tests.

## Art direction (do not drift)
Chunky Vampire-Survivors / Realm-of-the-Mad-God style: bold dark outline, flat 3-tone cel shading, small sprites scaled up.
UI: forest-and-bronze pixel frames (not generic). Brunette feminine huntress. Sprites are generated procedurally in
`src/art3.py`, `hero4.py`, `mobs3.py`, `env3.py`, assembled by `chunky.py` / `make_sprites.py`. Icons are 8x8 in `make_sprites.py`.

## Rules
- Mobile portrait, one-thumb floating joystick, auto-attacks. Respect safe areas.
- Keep the 60fps feel: cap particles/entities (see existing caps).
- Owner prefers: less "Claude-generic" look, polished animations, achievements/mystery unlocks, hidden achievements shown as ???.
- Save backup/export and GitHub sync are deliberately deferred by the owner. Do not build them unless asked.
- Politics/sources preference in the owner's profile is irrelevant to this work.

## Versioning
Version is `const VERSION` at the top of `src/game.js` (currently 0.17, shown bottom-right of the main menu). Each deploy bumps the minor number (0.18, 0.19, ...); 1.0 is reserved for the full release. `build.py` writes the matching service-worker cache name into `sw.js` automatically.

## Regression check
Run `bash src/tests/check.sh` before every deploy: builds, syntax-checks, runs normal/god/per-weapon sims and renders the menus, settings, modifiers and evolutions in headless Chrome checking for page errors.
