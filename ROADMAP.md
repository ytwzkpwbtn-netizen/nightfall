# Roadmap (owner priorities: sound/music, balance, new content; target difficulty: like Vampire Survivors)

Manager rules: work top to bottom, one batch at a time, ship each batch live, then send the owner a short summary + screenshots
(check-in after every batch). Anything needing feel/taste judgement goes to the "Needs owner's eyes" list at the bottom.

## Batch 1: Sound and music
- [x] Sound pass: distinct synthesized SFX for bow shot, axe throw, thorn, wisp, hits, kills, pickups, level-up, boss intro, hurt, UI taps, claim
- [x] Looping procedural background music (calm forest theme, intensifies with time/boss), music + SFX volume, mute respected
- [x] iOS audio unlock handling, pause music on pause/hidden tab

## Batch 2: New gameplay variety
- [x] Elite variants: rare enemies with one stat strongly buffed (speed / HP / damage / size), shown by a coloured glow outline; better drops; bestiary mention
- [x] Events like "Frenzy" (a timed burst: faster enemies, more gems, banner + music change), maybe Blood Moon / Stampede
- [x] New pickups (e.g. magnet pulse, bomb/blast, shield, temporary buff) with matching chunky art; glossary entries

## Batch 3: New weapons and evolutions
- [x] 2 to 3 new weapons (each unlocked via achievements, in glossary), each with 6 levels + an evolution
- [x] New achievements + icons for them (new passives skipped for now)

## Batch 4: Balance and pacing
- [x] Headless balance sim (tests/balance_run.py): fresh unlocks die ~9-11 min, mid unlocks win ~40% with predictive-dodge bot
- [x] Boss tuning (Boar King, Captain softened)
- [x] Shop upgrade costs eased (cost growth 0.35 -> 0.28, a bit more gold per kill); full shop is about 45-55 runs

## Batch 5: More passives and run variety
- [x] 3 new passives: Thick Hide (-8% damage taken), Old Tome (+15% XP), Lucky Clover (+20% gold), each unlocked by a new achievement
- [ ] Weapon synergies / pairing evolutions (e.g. two weapons needed for a super evolution)
- [ ] Run modifiers chosen before a run (e.g. Hard Mode for more gold, Glass Cannon)
- [ ] Treasure chests from elites with a pick-1-of-3 reward

## Later / deferred by owner
Save export/import + GitHub sync, Level 2, second character, secrets.

## Needs owner's eyes
- Batch 2: elite spawn rate (about 1 per 10-15s mid-run), frenzy/stampede frequency (every ~2 min), pickup drop rates (~1% of kills). Needs playtest feel.
- Batch 3: power of Ember Lantern / Crescent Blades / Storm Charm vs old weapons. Only tested with a stationary bot. Needs playtest.
- Batch 1 audio: music tempo/mix and the SFX sound. Needs a listen on the phone (tests only checked levels).

## Done
(see git log)
- Balance v16: does the early game (first 5 min) feel easy enough, and boss fights (Boar King 5:00, Captain 10:00) fair? Tell me if too hard/easy.
- Weapon rework: 7 levels, major buffs at 4 and 7; check each feels distinct.
- Batch 5: are armor/XP/gold passives worth taking vs weapon levels? Does the shop pace feel right (gold per run vs costs)?
