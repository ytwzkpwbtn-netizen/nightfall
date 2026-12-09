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
- [ ] (parked) Weapon synergy super evolutions: needs 8+ more sprites, revisit after Level 2

## Batch 6: Game feel and juice (owner: NO haptics)
- [x] Crits (8%, 1.8x, gold bigger numbers), floating-number cap when crowded
- [x] Hit-stop on crits and boss kills (shake tuning left for owner feedback)
- [x] Boss intro letterbox bars, boss defeat hit-stop + slow-mo
- [x] Level-up burst rings at the player
- [x] Night tint from ~3:20 and drifting fog from ~9:00

## Batch 7: Content depth (forest theme: beasts, hunters, spirits)
- [x] 3 new forest enemies: Dire Spider (fast, spits webs that slow you), Hunter Trapper (drops bear traps that root you), Druid (spirit that summons vines / heals nearby enemies); each with bestiary entry and elite variants
- [x] 2 more weapons: Firefly Swarm (seeking lights, burst at 7, evo Aurora Swarm) and Spore Cloud (poison aura, spreads on death at 7, evo Plague Bloom)
- [x] Mini-bosses: Spider Queen at 3:00 (webs, summons spiders), Hound Master at 8:00 (dashes, summons wolves)
- [x] More events: Blood Moon (faster enemies, 2x XP), Fog (reduced vision), Treasure Goblin (chase it for a chest)
- [x] 6 more achievements with icons (2 weapon unlocks, 2 mini-boss, 2 kill counts; trapper and druid ones are secret)

## Batch 8: Menus and meta polish
- [x] Main menu overhaul: drifting parallax forest with swaying trees, foreground trees and vignette, campfire with embers, wolf companion, breathing hero, logo shimmer and sparkles, shooting stars
- [x] Settings screen: music / SFX volume (10-step), music and SFX on/off, screen shake, damage numbers, low effects mode (joystick is floating so left-handed not needed)
- [x] Stats page (menu: STATS) with runs, combat, collection, favourite weapon
- [x] Run summary shows final weapons and passives with levels plus earned achievements (damage-by-weapon not tracked yet)
- [x] Pause menu shows run stats, loadout with levels and active modifiers
- [x] "DRAG TO MOVE" hint already shown at run start

## Batch 9: Performance and reliability
- [x] Profiled headless with 150-700 enemies (tests/perf.py, tests/prof.py): off-screen culling already in place, batched enemy shadows into one fill, cached mirrored sprites instead of per-draw transforms. Headless is software-rendered so numbers are pessimistic; sprite blits dominate
- [x] Low effects mode in settings (caps particles at 50, fewer motes)
- [x] Save safety: validation of numeric fields, corrupt saves backed up to a _corrupt key
- [x] Update toast when a new service worker takes over
- [x] tests/check.sh runs the whole regression suite

## Batch 10: Level 2 - The Haunted Graveyard (unlocked by defeating the Elder Stag)
Theme: undead. New tileset (graves, crypt walls, dead trees, mist), new music theme, own bestiary/glossary section.
- [x] Enemy roster: Skeletons, Skeleton Archers, Skeleton Knights (30% damage reduction), Zombies (spawn in groups), Restless Ghosts; elites work as normal
- [x] Grave Knight mini-boss (3:00 / 9:00), The Necromancer (6:00 / 12:00; telegraphed horde rings, teleports), The Lich (15:00; 3 phases, horde rings, Soul Drain zones, frost rings, teleports)
- [x] Level 2 playable from Level Select with its own win condition (kill the Lich), ENDLESS, best times and graveyard music (slower minor-key theme)
- [x] 8 Level 2 achievements, bestiary sections (The Undead, Graveyard Bosses), Grave Rise event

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
- Batch 7a: new enemies (Dire Spider webs, Trapper bear traps, Druid heals) and mini-bosses at 3:00 / 8:00. Sim: mid-unlock win rate about 33%, was 40%. Do they feel fair?

- Level 2 (0.30): is it fair? Bot wins ~3/8 with mid unlocks. Boss fights (Necromancer horde rings, Lich Soul Drain) and the new music theme need a real playthrough and a listen.


## Batch 11: Layout rework (0.32-0.35)
- [x] Every screen has its own material and layout: signpost menu, trail map, chalkboard stats, settings list, tarot level-up, disc pause, tombstone game over, sunrise victory, rune-stone shop, medal wall, index-card glossary, polaroid bestiary, boxless HUD, paper toasts.
- Needs owner's eyes: tap-target sizes on the signpost planks, readability of small card text on the level-up cards, HUD readability over busy ground.

## Batch 12: Juice + sound identity (0.36-0.37)
- Type-specific death effects, evolution celebration, dithered screen dissolve, smoother shake
- Game-over tablet shows the weapon that did the most damage
- UI sounds: wood knock on planks, paper swish as level-up cards deal, thud + chime for the tombstone
- Needs owner's ears: are the new UI sounds too loud or too frequent?

## Batch 13: Starting weapon (0.38)
- [x] Trail screen has a row of unlocked weapons; pick which one you start a run with (saved as startW). Shows once you own 2+ weapons.
- Sim per starter (mid unlocks, good bot, 8 seeds each, STARTW env in tests/balance.js): average death 457-584s for every weapon, 0-2 of 8 survive to 16 min. No starter stands out vs the bow, so no rebalance.

## Batch 14: Settings rework (0.39)
- [x] Settings is a stitched leather panel: rope sliders with a swaying lantern knob, lamp indicators instead of toggle switches, and a short HOW TO PLAY section.

## Batch 15: Polish audit (0.40)
- [x] Full screen audit; toasts no longer draw under the pause / level-up overlays, pause dim deepened so HUD ghosts do not show through.

## Batch 16: Early ramp + new passives (0.41)
- [x] Early game busier (+0.6 spawn/s at start easing out by 100s, higher early enemy cap). Sim: kills in minute 1 up ~40%, hp loss unchanged.
- [x] 4 new passives with icons: Sharp Eye (+6% crit), Thorn Mail (damage + knockback when hit), Blood Vial (heal 1 HP per ~8 kills per level), Phoenix Feather (max 2 levels, revive at 50% then 60%). Unlocked by Queen Slayer, Hound Breaker, Trap Springer, Captain's End (previously gold; retro-unlocked for saves that already claimed them).
- Needs owner's eyes: do the new passives feel worth taking? Early-game pace.

## Batch 17: Risk event (0.42)
- [x] Cursed Shrine event (from 2:30, any level): an obelisk appears nearby. Touch it and a 22s curse starts (2x spawns, +12% enemy speed, +50% gem XP, red screen, countdown bar). Survive and it drops 2 treasure chests plus a ring of coins. Ignored shrines vanish after 75s.
- Needs owner's eyes: is the curse too brutal at 2x spawns? Reward worth it?

## Batch 18: Enemy behaviours, sizes, Bog Flask, more passives (0.43)
- [x] Enemy movement patterns: bats dart, wolves circle then pounce, boars wind up and charge, spiders skitter, wisps spiral inward, ghosts weave, zombies lurch, druids keep their distance, archers strafe instead of standing still.
- [x] Size variety on every non-boss enemy: runts (~0.7x, weaker), normal, large, and rare giants (~1.6x, ~2.5x HP, more XP). Sim bot dies a bit earlier than before (poor bot 7/8 dead by ~4.5 min, good bot 2/8); pounce/charge speeds were already softened once. Needs owner's feel.
- [x] New weapon Bog Flask (unlocked by Veteran): lobbed arc, splash damage, slow, lingering puddle; evolves to Tar Cauldron (burning pools, heavy slow).
- [x] 6 new passives: Giant's Ring (area), Twin Charm (+1 projectile, max 2), Hourglass (duration), Ember Charm (ignite), Frost Charm (slow), Wrath Mask (damage at low HP). Unlocked from Into the Frenzy, Apex Huntress, Untouchable, Elite Hunter, Druid Bane, Boar Slayer (retro-unlocked if already claimed).
- [x] Elite name labels removed from above enemies.

## Holistic audit (after 0.43) - for owner approval
Data: mid-unlock good bot, 3 seeds, per-minute averages.
- Danger hump: HP lost/min rises to ~110 at minute 6, then falls to ~0 from minute 9 on while kills run ~450/min and only ~30 enemies are alive. Late game is empty, 10 to 15 min has no pressure and no boss.
- Early level-up spam: ~6 levels in minute 1, then ~1 per minute after minute 10 (xpNext*1.22+3). Frequent card interruptions early, almost none late.
- No off-screen indicators for bosses, the shrine, chests or the goblin.
- Enemy shots and boss telegraphs are small and low-contrast in a crowd; busy swarms are one colour.
- Meta: the run-end screen does not show progress toward the next unlock; shop steps are small (+3%) and feel flat.
Proposed order: (1) pressure curve, (2) off-screen indicators, (3) xp curve smoothing, (4) shot/telegraph contrast, (5) run-end progress + shop feel.

## Batch 19: Holistic pass (0.44)
- [x] Pressure curve: extra mini-boss at 12:40 (Boar King x2.2 HP; Grave Knight x2.8 at 13:30 in the Graveyard), spawn ramp from 7:00, tougher enemy HP after 8:00, faster swarms after 8:00, new "Hunt" event (ring of elites) from 6:40. Sim: damage per minute now climbs through minutes 9-12 instead of dropping to zero.
- [x] Off-screen edge arrows for the boss, shrine, goblin and nearest chest.
- [x] XP curve: gentler early levels, no more exponential wall. ~3.5 levels/min early, ~2.5 late (was 6 then ~1).
- [x] Danger visibility: enemy shots glow red-orange, charge telegraph lines (bosses and boars), exclamation above pouncing wolves.
- [x] Game-over screen shows progress toward the next weapon/passive/modifier unlock. Shop purchases float a "+x% stat" and "MAXED!"/"MASTERED!".
- Needs owner's feel: late-game difficulty (sim only), level-up cadence, whether edge arrows are too busy.

## Batch 20: Comprehensive pass, part 1 (0.45)
- [x] Hit flash is now a white overlay on the sprite instead of a flat white silhouette (enemies and player).
- [x] Small enemy HP bars only on giants (elites keep their coloured bar) - late game no longer covered in red bars.
- [x] Giants capped so big base sprites (treants, druids) never reach boss size.
- [x] Thorn/flask puddle ticks no longer spam damage numbers; their damage now counts toward "most damage".
- [x] Trees/crypts fade when the huntress walks behind them.
- [x] Wisp Guard orbs redrawn as warm star-orbs with a trail, so they can't be mistaken for enemy wisps.
- [x] Level-up draw is weighted toward upgrades of things you own (new content had diluted the pool), evolution offer chance 25% -> 40%.
- [x] 2 rerolls per run on the level-up screen; level pips on each card; larger card text.

## Batch 21: Comprehensive pass, part 2 (0.46)
- [x] Chests are a real moment: the chest drops in, shakes, bursts open with light rays, then the cards fly out. Chests now always offer an evolution if a weapon is ready, plus a free upgrade for an owned weapon (gold stays at 30 per owner's earlier call).
- [x] In-run achievement toasts queue one at a time near the bottom and wait out boss intros, instead of stacking over the boss bar.
- [x] Hard ceiling of 400 enemies (far ordinary enemies quietly retire) to protect phone frame rate in long Graveyard runs.
- [x] Music hits top intensity during Blood Moon and the shrine curse too.

## Batch 22: Comprehensive pass, part 3 (0.47)
- [x] Rapid hits on the same enemy merge into one growing number instead of a stack of identical numbers.
- [x] Below 30% HP: pulsing red edge and a soft heartbeat, so danger is felt without looking at the bar.

## Batch 23 (v0.48)
- Frenzy, swarm, stampede and hunt events removed as banner events. They are now silent spawn formations (ring, pack rush, boar/ghost charge line, late elite ring) rolled inside normal spawning every ~16-40s. Moon, fog, shrine, goblin, graverise remain named events.
- "Into the Frenzy" achievement became "Into the Fray" (survive 6 ambushes; same id so claims are kept).
- Chests no longer offer a choice: 1-3 cards auto-apply after the animation: coins always, then an upgrade to an owned weapon/passive, then an evolution if one is ready (evolution makes 3 cards likelier).

## Batch 24 (v0.49)
- Three behavioural elites (from 4 min): Packleader (calls wolves/skeletons every 9s), Juggernaut (slow, armoured, telegraphed ground slam), Hexer (keeps distance, wards nearby enemies for 60% less damage every 6s). Also appear in the late elite ring.
- Boss second phases at 50% hp (Boar King, Hunter Captain, Spider Queen, Hound Master, Elder Stag, Grave Knight): banner, red glow, extra summons, faster attacks. Necromancer and Lich already had phases.
- Gravedigger (graveyard, from 5 min): keeps distance and digs a telegraphed grave beside you every 7s; skeletons rise from it. New sprite.

## Batch 25 (v0.50)
- Enemy traits: Poacher lobs a telegraphed bola at your position; Treant raises roots under you; Boar is dazed ~1s after each charge; Zombies (28%) glow green and burst when killed; Skeletons (20%) reassemble once from a bone pile; Ghosts fade and take 70% less damage briefly; Skeleton Knights raise a guard (55% less damage); Skeleton Archers shoot a fan of three.

## Batch 26 (v0.51)
- New weapon Hunter's Snare (evolves to Iron Maw): lays steel traps that damage and root foes; bosses are only slowed. Unlocked by defeating 40 Poachers.
- New passives: Wolf Fang (kills give a short speed boost; unlock: 120 wolves) and Hunter's Mark (+12% damage to elites and bosses; unlock: 25 elites).
- Prismatic achievement now needs all 7 elite kinds.

## Batch 27 (v0.52) refinement
- Sim check vs v0.47: new content made 5-6 minute deaths more common (Boar King phase 2 plus formations). Eased: ring 12+t/30 (cap 40), pack rush speed x1.15, charge line 7+t/80 (cap 26), first formation at 38s then every 30-46s before 8 min, behavioural elites from 5:30, Juggernaut damage x1.15, Boar King phase 2 now summons 3 boars instead of a charge line, slower charge cycle, 7 weaker stone shots.
- Removed dead frenzy code; redrew the Wolf Fang icon.

## Batch 28 (v0.53)
- Menu toasts: at most 2 visible; a new one pushes the oldest up and off screen (spam-claiming no longer queues).
- Poacher net telegraph now shows a crosshair target at the landing spot with a dashed path from the poacher. Hunter's Mark icon redrawn as an arrow along a path.

## Batch 29 (v0.54) fire-rate rebalance
- All weapon cooldowns start 20% slower (evolutions 15%) and weapon levels only deliver 60% of their old cooldown gains. Damage per hit is raised 20% to keep level 1 on par, and only 40% of the lost growth is paid back, so a lone maxed weapon is roughly 20% weaker and builds need several weapons. Spore, Wisp and their evolutions -10% damage as they ignore cooldowns.
- Quickening (fire rate, -12% cooldowns per level, 5 levels) is now available from the start; the Trigger Happy achievement pays 150 gold instead.

## Batch 30 (v0.55)
- Poacher net is now a projectile: a red aiming line widens for 0.9s, then a net flies along it and webs the player (slow) on hit. The crosshair target telegraph was removed.

## Batch 31 (v0.56-0.57) test and refine
- Solo-weapon sim (bot limited to the starting weapon, mid unlocks, 6-8 seeds each): bow, axe, thorn, lantern, flask, spore/wisp/storm mostly died by min 5; crescent, firefly and snare could carry alone. Nerfed crescent x0.8, firefly x0.95, snare x0.9; storm x1.1; spore/wisp no longer nerfed. Sims are noisy; recheck with real play.
- Level text: weapon upgrades say "slightly faster" where they still shave cooldown; bow no longer says it fires faster every level.
- Skeleton archers fire their 3-arrow fan every ~5s (was 2.4s) to cut bullet clutter in the graveyard.

## Batch 32 (v0.58)
- Wolves circle at 170-220px, then on a shared pack signal (every 6-8.5s) they crouch/flash for 0.4s and rush together along a locked line for 0.75s.
- Bats bite and flutter away for ~0.9s before diving back in.

## Batch 33 (v0.59) - Meta progression
- Shop expanded from 6 to 14 permanent traits: Haste (fire rate), Recovery (regen), Bulwark (damage resisted), Reach (weapon area), Keen Eye (crit chance), Treasure Sense (better chests), Fate (extra rerolls), Head Start (free levels at run start).
- Same rank x mastery machinery; Fate/Head Start use stepped tables (+mastery).

## Batch 34 (v0.60) - Shop traits refined
- Removed Head Start (refunded); default rerolls 0, Fate is ranks 0-3, no mastery.
- Treasure Sense is now Luck (no mastery): better chests, higher evolution offer chance, chance for coins to double.
- Bulwark renamed Armour; traits ordered by theme (survival, offence, utility).
- Only the six basic stats are open; the other traits unlock via achievements (rw 'trait:<id>').

## Batch 35 (v0.61) - Background events per level
- Silent spawn events now level-specific. Shared: ring, pack, stampede, pincer (two packs from opposite sides), elite ring.
- Forest: bat migration (a river of bats crossing the screen), spider nest bursting nearby, hunter ambush ring, treant grove closing in with wisps.
- Graveyard: the dead rising from the ground around you, zombie procession shambling across, ghosts flickering in close, skeleton phalanx marching in a line, skeleton archer volley row.
- Same event never twice in a row; event summons are quiet (no boom/shake).
- Boss abilities no longer show text banners (phase 2, Raise the Dead, Lich phases, Soul Drain, Drained).

## Batch 36 (v0.62) - Hunter telegraphs swapped
- Archer: stops, marks a line toward you (follows the archer), then fires an arrow along it.
- Poacher: stops and winds up, a target circle appears on the ground, then the net lands over it (slows and hurts if you are inside).

## Batch 37 (v0.63) - Telegraph pass
- Shared teleShot helper: attacker stops ~0.6-0.85s and marks each shot's path with a line, then fires along it. Used by Archer, Spider (web), Spider Queen (web fan), Hunter Captain (fan + ring), Necromancer (fan), Lich (burst), Elder Stag (burst).
- Boss teleports (Necromancer, Lich) show a target circle at the destination before they blink there.
- Fire rates of those attacks slightly slower to account for the wind-up.
- Balance (bot does not dodge telegraphs): mid 4/8 survive to 14 min; fresh deaths 312-447s, mostly Boar King.

## Batch 38 (v0.64) - Relics, map features, pickup/XP/gold tuning
- Relics (12): rare chest card (7% base, +luck, pity), replaces the coins card. Moonstone, Stormglass, Blood Chalice, Gambler's Die, Cursed Idol, Aegis Charm, Lantern of the Lost, Executioner's Axe, Scholar's Candle, Ashen Egg, Heartstone, Hunter's Trophy. HUD row bottom right, Codex section.
- Map features, seeded per level (640px cells, ~60% occupied, none near spawn). Forest: bog (slows you and foes), thorn thicket (hurts you), campfire (heals), standing stones (+25% fire rate), fairy ring (+40% XP). Graveyard: cursed ground (slows), disturbed grave (ambush + loot), spirit brazier (heals), ritual circle (+25% fire rate).
- Terminology: traits = shop (permanent); upgrades = in-run passives.
- Magnetism trait 8->3 per rank, Magnetite +12%/level, hard cap 170px. Wisdom 3->2.5, Old Tome +12%, Lucky Clover +15%. XP multiplier soft cap at x2 (extra counts half), run gold multiplier soft cap x2.5. Cursed Idol nerfed to +35%/-25%.

## Batch 39 (v0.65) - Weapon forms + starter weapons
- Every weapon has 3 forms; at Lv4 and Lv7 it takes a new name and icon (level-up card tagged NEW FORM, gold burst on pick). E.g. Short Bow > Longbow > War Bow, Woodsman's Axe > Throwing Axes > Battle Axes. Forms listed in the Codex. New icons in src/tier_icons.py (10x10).
- Projectile looks follow the form for bow, axe, spear, knives, sling.
- New free starter weapons (weak, meant to be paired): Spear (straight line, pierces 2/3/5), Knives (fast, thrown the way you face), Sling (heavy knockback, ricochet at Lv7). Evolutions: Impaler, Bladestorm, Meteor Sling.
- Solo sims (fresh, 4 seeds): bow 274-418s, spear 284-429s, knives 233-387s, sling 252-311s.

## Batch 40 (v0.66) - Starting weapon per character
- Removed the starting-weapon picker. CHARS table: the Huntress always starts with the bow; spear, knives, sling and the other free weapons are found by levelling up.
- Huntress redesign started in SpriteCook (2 concept options generated, awaiting the owner's pick).

## Batch 41 (v0.67) - New Huntress + weapon sounds
- Huntress rebuilt from the approved SpriteCook base (src/huntress_base.png, hero_b.py): hooded green cloak, 48x64. Frames: stand, walk x3, idle breathe, hurt, bow drawn, release. Wired into drawPlayer.
- Knife now a short airy swish, spear a low thrust-whoosh, sling a whirr-snap (were reusing the boss dash sound).
- Not done: death frames, a unique run/idle for other characters.

## Batch 42 (v0.68) - Performance
- Frame cap 60 fps (120Hz phones no longer render double); optional Battery saver = 30 fps in Settings.
- Pixel ratio capped at 1.5 (was 2.5); auto-drops to 1.0 plus low effects if the frame rate stays low for 4s.
- All full-screen overlays (light pool, tints, darkness, vignette, hurt/fog/moon) now drawn once on a quarter-res layer and stretched: roughly 8 big fills down to 1.
- Fewer ambient motes. Headless software-render test: 30 fps -> 70 fps with 180 enemies.

## Batch 43 (v0.69) - Heat (iPhone 14)
- Opaque canvas (alpha:false): cheaper compositing on iOS.
- Pixel ratio 1.25 (was 1.5); auto-drops to 1.0 if frames struggle.
- Menus, pause, level-up, game over run at 30 fps; gameplay 60 (or 30 with Battery saver).
- Per-object glows and shadows now one cached image each instead of a new gradient/ellipse path per object per frame.
- Audio engine fully suspended when music and sound effects are both off.
- Low-health heartbeat no longer assumes 60 fps (game speed is frame-rate independent).
- Headless measure: work per frame about 1/5 of v0.67.

## Batch 44 (v0.70) - Elites, level-up cards, sound pass, Huntress death
- Old buffed enemies renamed CHAMPIONS (bestiary, achievements, stats, Blood Chalice / Hunter's Mark text).
- New ELITES (src/elites.py sprites; huntAI in game.js): map-independent, from 5:00 a 42-80% roll every 75-115s, max 1 (2 after 12:00), never while a boss is alive. Never despawn, sprint when far, crimson aura + magic outline, name + health bar, off-screen skull pointers, red edge pulse + horn on arrival, music goes intense. Enrage under 50% HP.
  - Nightstalker: cloaks while circling (half damage), red lunge line (tracks then locks 0.3s), 660 speed dash, exposed 0.8s after (+35% damage). Enraged: double dash.
  - Blood Witch: keeps ~230 range, seeking blood bolts (5/7), hex circles on you and ahead of you (3/5), blinks away when you close in leaving a blast, heals 5% when she hits.
  - Iron Revenant: 30% armour, no knockback, lane-telegraphed charge that shoves enemies and ends in a shockwave, 130-degree cleave arc up close, exposed after each.
  - HP 1500/1500/2500 base. Bot test (mid build): Nightstalker ~30s to kill, Revenant killed the bot (it ignores lane/arc telegraphs). Achievements: Blood for Blood, Apex Predator.
- Level-up cards: forms strip (Lv1 > Lv4 > Lv7 > evolution) with the new form highlighted, light sweep on special cards, picked card pops while others drop away.
- Sounds: softer bow twang, three hit sounds (pierce / blunt / magic), no square or sawtooth tones on frequent weapon sounds, firefly chime, snare clank, new Elite cues.
- Huntress: hit squash + white/red flash instead of blinking, 1.8s death fall (white flash, topples, soul motes), stays fallen behind the game-over stone.

## Batch 45 (v0.71) - Recap screen, Huntress run/idle, hit and death feel, boss telegraphs
- Game-over screen rebuilt as a recap: gold-earned hero panel (count-up, coin burst), six stat cards (survived + new best, kills, level, bosses slain, elites and champions, damage taken), loadout, most-damage bar, achievements earned, next unlock. New run stats: g.run.taken, champs, hunted.
- Huntress: 6-frame run cycle (lean, long strides, streaming cloak, bob), 2 idle sway frames, shear-lean bow draw.
- Enemies: hit squash on every hit; death animation by type (beasts and hunters flatten and slide, undead collapse, spirits dissolve upward).
- Boss telegraphs: charge lanes (Boar King, Hound Master, Grave Knight) now a width-accurate filled lane with chevrons, sized to the real charge length, white lock in the last 0.2s; ground circles and arrow lines flash white at lock.

## Batch 46 (v0.72) - Lag fix, campfire glow, low-res Huntress
- Lag: pixel ratio back to 1.5 (exact 2x upscale on a 3x iPhone; 1.25 shimmered), frame gate no longer drops frames on timestamp jitter, only Pause runs at 30 fps (menus and level-up are 60 again).
- Campfire and brazier healing: green aura, ground ring, green tint and rising motes on the player while healing.
- Huntress sprite halved to 24x32 (16 colours, chunkier). Bow now has a real draw pose (string pulled back, arrow nocked, pulling arm) and a release pose (string snaps, hand flung back); draw pose shows 0.2s before each shot, release 0.14s after. Fixed: draw pose no longer flickers when no target is in range.

## Batch 47 (v0.73) - Bow animation more visible
- Draw pose now shows for the last 0.32s before each shot (was 0.2), release 0.2s after (was 0.14), upper body leans back 1px while drawing.

## Batch 48 (v0.74) - Eyes, bow speed scaling
- Huntress eyes are tagged in the source art and painted at a fixed low-res position in every frame (they were lost depending on pixel alignment). Draw string now passes behind the head instead of across the face.
- Bow draw/release timing scales with attack speed: draw = min(0.32s, 55% of cooldown), release = min(0.2s, 35% of cooldown).

## Design principle (owner, Dec 2026)
- Each character's STARTER weapon is fully animated (draw, release, etc. tied to its fire cycle). Every other weapon just fires by itself with no character animation. Huntress = bow. CHARS table already holds each character's starter weapon, so new characters need only their own starter-weapon animation set.

## Batch 49 (v0.75) - Opening-seconds glitch
- Fixed: with no enemy in range the bow's retry loop kept triggering the draw pose, which overrode the run animation until enemies spawned. The draw pose now only plays when a target is in range.

## Batch 50 (v0.76)
- Three new Elites: Plague Doctor (poison vial pools), Shade (real + decoys), Hex Hound (pounce telegraph, revives once). Bestiary + Apex Predator now needs all six.
- Boss telegraphs pt2: windup glow on shooters, light beam on ground casts.
- Weapon hit feel: per-weapon impacts (sparks / dust ring + hitstop / magic ripple).
- Level 2 ambience: fog banks, ghost lights, crow flocks.
- Pause menu redesign (stat cards, loadout, quick toggles); damage numbers colour/size scaled, no combo counter.
- Perf check of worst-case Elite fight: JS cost small (update ~4%, GC ~3%), no trims needed.

## Batch 51 (v0.77)
- Perf report: per-second frame/update/render times, entity counts, heap and quality-drop events recorded during play; "COPY PERF REPORT" on pause and recap screens (also autosaved to localStorage every 30s).

## Batch 52 (v0.78)
- Spider Queen phase 2 (half HP): a map-wide web spreads from her, slowing the player ~32% while on it; lasts until she dies, then fades.
