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
- [x] Treasure chests (bosses, gilded elites, 15% of other elites): pick 1 of 3 rewards (full heal, gold, free level-up, 25s Fury)
- [x] Run modifiers, each unlocked by an achievement, toggled on the Select Level card: Nightmare (+50% enemy HP, +30% dmg, +50% gold), Glass Cannon (2x damage, half HP, +25% gold), Swarm (60% more enemies, +50% XP, +20% gold)
- [ ] Weapon synergy "super evolutions" (a maxed weapon plus a specific passive evolves into something bigger)

## Batch 6: Game feel and juice (owner: NO haptics)
- [ ] Damage numbers pass: crits (rare bigger hits with gold text), colour by damage source, merge floating numbers when crowded
- [ ] Hit-stop and screen-shake tuning, enemy hit flash and death puffs per enemy kind
- [ ] Boss intro cinematic (screen letterbox, name card, health bar slide-in), boss defeat slow-mo and loot shower
- [ ] Level-up / evolution celebration (burst, flash, sound sting)
- [ ] Ambient world polish: drifting fireflies/leaves, day-night tint that shifts with run time, fog during late game

## Batch 7: Content depth (forest theme: beasts, hunters, spirits)
- [ ] 3 new forest enemies: Dire Spider (fast, spits webs that slow you), Hunter Trapper (drops bear traps that root you), Druid (spirit that summons vines / heals nearby enemies); each with bestiary entry and elite variants
- [ ] 2 more weapons: Firefly Swarm (seeking light motes) and Spore Cloud (poison aura); each 7 levels + major buffs at 4/7 + evolution + sprites
- [ ] Mini-bosses at about 3:00 and 8:00 (e.g. Giant Spider Queen, Hunter Hound Master)
- [ ] More events (Blood Moon: faster enemies but 2x XP; Fog: reduced vision; Treasure Goblin: chase it for a chest)
- [ ] 6 more achievements with icons covering new content, plus a secret one or two

## Batch 8: Menus and meta polish
- [ ] Main menu overhaul: animated parallax forest, hero idle animation, logo shimmer, better button layout
- [ ] Settings screen: music / SFX volume sliders, screen shake toggle, damage numbers toggle, left-handed joystick
- [ ] Stats page: total kills, best time, runs, favourite weapon, most-defeated enemy
- [ ] Run summary screen redesign: kills, damage by weapon, items collected, gold breakdown, new-unlock callouts
- [ ] Pause menu polish and in-run weapon/passive list with levels
- [ ] First-run tutorial hints (move, auto-attack, collect gems) shown only once

## Batch 9: Performance and reliability
- [ ] Profile headless frame cost with 300+ enemies; cull off-screen draw work and cap particles on slow devices
- [ ] Quality toggle (low / high) saved in settings
- [ ] Save safety: validate and migrate saves so new fields never break old data; protect against corrupted localStorage
- [ ] Offline/PWA check: service worker update flow, "new version ready" toast
- [ ] Automated regression: extend tests (all weapons, all evolutions, all events, menus render) and run before every deploy

## Batch 10: Level 2 - The Haunted Graveyard (unlocked by defeating the Elder Stag)
Theme: undead. New tileset (graves, crypt walls, dead trees, mist), new music theme, own bestiary/glossary section.
- [ ] Enemy roster, progressing over time: Skeletons -> Skeleton Archers -> Skeleton Knights (tanky, shielded); Zombies (slow but spawn in big numbers); Ghosts/Bats as flavour; elite variants
- [ ] Boss 1: The Necromancer (AOE summon of skeleton hordes, teleports); Final boss: The Lich (bigger AOE hordes, phases, soul-drain attacks)
- [ ] Level select screen already exists; make Level 2 playable, with its own win condition and ENDLESS mode
- [ ] Level 2 achievements, glossary and bestiary entries, level-specific events (e.g. Grave Rise: corpses burst from the ground)

## Later / deferred by owner
Save export/import + GitHub sync, second playable character, secret content. (Level 2 is now Batch 10.)

## Needs owner's eyes
- Batch 2: elite spawn rate (about 1 per 10-15s mid-run), frenzy/stampede frequency (every ~2 min), pickup drop rates (~1% of kills). Needs playtest feel.
- Batch 3: power of Ember Lantern / Crescent Blades / Storm Charm vs old weapons. Only tested with a stationary bot. Needs playtest.
- Batch 1 audio: music tempo/mix and the SFX sound. Needs a listen on the phone (tests only checked levels).

## Done
(see git log)
- Balance v16: does the early game (first 5 min) feel easy enough, and boss fights (Boar King 5:00, Captain 10:00) fair? Tell me if too hard/easy.
- Weapon rework: 7 levels, major buffs at 4 and 7; check each feels distinct.
- Batch 5: are armor/XP/gold passives worth taking vs weapon levels? Does the shop pace feel right (gold per run vs costs)?
