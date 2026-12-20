# v0.27 — Endless race targets

After URA, stage n starts at 1. Use the higher of the original course target and round(URA clear score × 0.5 × 1.2^n). The score is fixed at URA, independent of subsequent training. Existing completed results retain their recorded targets. Missing URA records use the original curve. The regular 72 turns and 6-turn race intervals are unchanged.

# v0.26 — Quick pick

Symbol, relic and final choices open in a dialog. Close to inspect the board and reopen from the board header. Removal mode spends one ticket per red button click, lowest permanent bonus first.

# v0.25 — Symbol artwork

Open index.html with game.js, sfx.js, symbols.js, ui.js and art/ together. 49 portraits with matching detail images and 79 SVG icons. Both WebP sheets use the same row-major 7 × 7 order defined in symbols.js. No gameplay or save changes.

# v0.24 — Quiet Effects

- Original Web Audio synthesized, short sine-glide cues for effect buffs, research, growth, generation, transformation, eating/cooking, destruction, recovery, ordinary production, bingo/skills and race/turn results. No music, external audio assets or asset downloads.
- Quiet default 20% volume. Master amplitude capped at 0.20 even at 100% volume; individual cues use soft 9ms attacks and decays. Single oscillator at a time, no queued sounds, global gap 260ms (170ms for milestone cues), at most 3 starts in any rolling second. Similar effect families are throttled, point-production cues at least 720ms apart. Each multi-target effect is a single cue. Pitch 150–720Hz; durations 55–190ms plus release.
- Toolbar volume slider (0–100%) and mute toggle remember settings independently of game save. A volume change can preview one sound outside playback. AudioContext initialized only on a user gesture; missing/denied audio safely falls back to silence. Instant results, skipping animation, and hidden tab stop playback without queued events. Audio is not coupled to game RNG, and game.js and scoring are unchanged.
- `node sfx.test.js`, `node ui.test.js`, and `node test.js` passed (100-event same-time stress, 1,000-event continuous burst, voice/cap constraints, quiet gain, cancellation, mute/settings persistence, unsupported browser and all prior gameplay regression). Local browser executable unavailable, so actual speaker output and deployed Pages not verified.

# v0.23.1 — Small deck balance tuning

- Speed: high-performance treadmill adjacent speed production +3 → +2; spikes own production with 3+ adjacent speed ×3 → ×2.5. All bingo and skill progression preserved.
- Stamina / food: ordinary cooking all stats +4 → +5, lunch helper per nearby food +2 → +3, dessert McQueen charge stamina +35 → +40. Food stocks, recipes, farm growth and nutrition unchanged.
- Power / destruction: sandbag, iron ball, training dummy and Vodka base production 1 → 2. Their base production is also correctly displayed in draft/detail UI; Gentildonna absorbs the stronger equipment base when broken. Sandbag destruction +10 → +12, iron ball +6 → +8, training dummy +8 → +10. Destruction caps, draft rarity, producer frequencies and synergy multipliers unchanged.
- Guts / adversity: resolve active exposure +3 → +4 (cap +24 retained); adversity recovery bonus Guts +5 → +6 per recovered exposure. Negative penalties, recovery mechanics and permanent growth thresholds unchanged.
- Wisdom / research: research lead adjacent research multiplier ×2 → ×1.75, integrated lab per neighbor ×2 → ×1.8, research network per neighbor ×1.5 → ×1.4. RP gain, levels, base research multiplier, actions and new symbols unchanged.
- Race thresholds (including all first 200 regular/endless targets), roster IDs, rarity and tags, relic IDs, save key and animation sequence unchanged, validated. Existing acquired bonuses and stats preserved. `node test.js` and `node ui.test.js` passed, including targeted numeric fixtures and save UI mock. Browser deployment not verified.
- Same 120 seeded archetype policy runs each, v0.23 → v0.23.1 campaign clears: speed 100→101, food 67→68, destruction 20→24, adversity 49→49, research 107→108. Reached-turn-72 median weighted scores: speed 30179→29034; food 8664→8703; destruction 11836→15407; adversity 16132→16215; research 122608→83071. Destruction stage 2 clears 61→79. Research max turn gain over the 186-turn test declined from 187371968 to 40676710. Still unequal success rates; these are heuristic simulations, not player win rates. Changes may alter sampled trajectories even with identical seeds. General rarity policy 43/300 campaign clears (unchanged).

# v0.23 — Research Overdrive

- Wisdom is now research/board optimization. 128 active symbols (4 new: analysis computer, research notebook, research lead, integrated lab), 66 relics (4 new research relics). 19 research-tagged symbols; basic Wisdom, dedicated recovery, food and destruction Wisdom symbols are excluded from the research multiplier.
- Persistent RP: successful alignment +3, temporary conversion +2, matched neighbor lock +1, final permanent upgrade +5, beneficial Gold Ship redraw +2, successful prior plan +1 (initial draw only, no lock). Placement actors act once, and extra production does not repeat operations. Gold Ship evaluates three candidates per other column and accepts only positive specialty-match gain; deck instances stay unique. Research relics appear preferentially in committed research decks where a slot is available.
- Research thresholds 10/30/60/100/200 grant production ×1.5/2/3/4/6, then +1 multiplier per 100 RP. Research buffs multiply with existing synergy. Tachyon production ×1.5 per 3 current-turn RP, not per point; analysis computer +2 per current RP, notebook +1 per 10 accumulated RP. Existing other-archetype mechanics retained. RP and last-turn gain displayed in status, RP event playback added.
- Campaign remains 72 turns / 12 races. New targets: 19, 55, 105, 185, 290, 460, 720, 1200, 1700, 2400, 3400, 4800. Early two targets retained after heuristic testing; URA final +84.6%. Endless targets rise by 34%, +2 percentage points every 5 stages, max 48%, first target 6440. Existing save key and prior race results retained; unresolved races use updated targets, missing RP defaults to zero.
- Regression: `node test.js` and `node ui.test.js` passed. Verified 70 forced race checkpoints, all 66 relics, successful/no-op/duplicate research guards, isolation, candidate UID uniqueness, old saves, UI mock startup and RP display. Actual browser animation and Pages deployment not tested.
- 120 seeded heuristic runs per archetype, prior → final campaign passes: speed 98→100, food 84→67, destruction 29→20, adversity 59→49, research 2→107. Reached-turn-72 median weighted score: 30179, 8664, 11836, 16132, 122608 respectively. Research remains particularly strong, destruction comparatively inconsistent; heuristic results are not actual player win rates. Baseline and new versions use the same selection/removal policy, but option pools and RNG trajectories differ. Generic high-rarity regression: 43/300 clears.

# v0.22.1 — Overdrive expansion

Food is the primary buff: Oguri ×2.5 per eaten food; Special Week self and adjacent eaters ×1.75 per distinct food eaten globally that turn (requires her own meal); Akebono farm ×2 on eating or ×3 on premium cooking; adjacent primary producers multiply each other ×1.5 on any actual meal; other food supports strengthened. Destruction: Brian ×1.5 per break, Orfevre ×1.75 per global break, research and recycling strengthen adjacent destroyers. Adversity: Resolve ×2 per heal, Adversity source buff ×2, Doto ×4, recovery log adjacent buffs on 2+ heals. Speed cluster, race targets, permanent growth and food stock cap unchanged. Existing saves retained.

# v0.22 — Synergy Overdrive

Retains v0.21 speed mechanics, race thresholds, skill XP and existing growth. Adds multiplicative post-claim synergy for destruction, adversity and food. Buffs resolve after actual successful claims, never repeat a consumed target. Training summary gains milestone labels. Ultimate Training condition clarified (five full specialty columns). No race difficulty change. 14713 regression assertions passed, including stacked destruction/food/recovery and Ultimate Training. First 200 race targets unchanged. Mock DOM startup passed. Actual browser and Pages deployment not verified.

# v0.21 — Speed & Skill Evolution

124 active symbols, 62 relics. Speed cluster redesign, five new symbols, eight relics, nine evolvable bingo skills. First completion unlocks Lv1, repeats with real speed cells earn XP once per type per turn; cumulative thresholds 3/8/16/28. New levels affect next spin. Common-skill upgrades add speed-only bonuses, original effects retained. Chiyono keeps plant growth and gains bingo synergy. Existing food, adversity and destruction effects unchanged. Helios multipliers do not stack. Legacy saves with no XP start acquired skills at Lv1. Skill upgrades replay through existing bingo animation. 13,920 regression assertions passed, 300-run general policy 9/300 clears, 64 forced race checkpoints and all 62 relics acquired. Mock DOM fresh, legacy and evolved-skill startup passed. Actual browser animation and Pages deployment not verified.

# v0.20.4 — Targeted gourmet growth buff

Oguri: extra permanent +1 when at least 3 actual foods are eaten in a turn. Special Week: new food +3 → +4; repeated-food nutrition threshold 6 → 5. Akebono: shared farm bonus +2 → +3 per 3 actual foods eaten; existing farm bonus and progress retained, no retroactive adjustment. Generation, cooking, nutrition values, multipliers and other archetype effects unchanged. Regression assertions: 13571.

# v0.20.3 — Gourmet cultivation and growth

Oguri grows +1 per nutrition instead of per 2. Special Week gains +3 for new foods, +1 per 6 repeated-food nutrition, and all stats +3×nutrition per meal. Akebono retains premium cooking; only on turns without successful premium cooking, eats up to 2 adjacent foods in normal consumer phase. Each 3 actual foods eaten by Akebono permanently adds +2 flat production to primary food sources (seed, field, paddy, ranch, cafeteria, delivery), including future copies. Shared farm state survives saves and removal, but does not transfer to transformed food; no generation or multiplier changes. Other builds, animation, race targets, and startup safeguards retained. Regression assertions: 13434.

# v0.20.2 — Minor food reward buff

Raw ingredient stat rewards +2 → +3; ordinary cooking all stats +3 → +4; premium cooking all stats +6 → +8 (power +8 unchanged); dessert McQueen charge stamina +30 → +35. Growth, nutrition, multipliers, food caps, generation and other archetypes unchanged. Startup recovery and animation retained. Regression assertions: 12939. Same-seed 150-run food policies (no removal optimization): [{"version":"0.20.1","mode":"direct","N":150,"wins":0,"meanTurns":35.64,"median24":208,"median48":814,"reached48":29,"median72":null,"reached72":0},{"version":"0.20.1","mode":"cooking","N":150,"wins":0,"meanTurns":36.52,"median24":213,"median48":780,"reached48":31,"median72":null,"reached72":0},{"version":"0.20.2","mode":"direct","N":150,"wins":0,"meanTurns":36.84,"median24":208,"median48":810,"reached48":34,"median72":null,"reached72":0},{"version":"0.20.2","mode":"cooking","N":150,"wins":0,"meanTurns":37.8,"median24":216,"median48":760,"reached48":38,"median72":null,"reached72":0}]. Browser deployment not tested.

# v0.20.1 — startup recovery hotfix

Adds save validation, recoverable race-index repair, original-save backup before fallback, visible initialization error handling and cache-busted scripts. No game engine or balance change. Root cause of reported user's blank screen not confirmed: malformed save fields reproduced identical startup failure; valid saves passed mock-DOM startup. No live browser/network access in this test. Run `node ui.test.js` and `node test.js`.

# v0.20 initial balance notes

Automatic ingredient generation stops when existing + pending food reaches 8 (manual draft and plant transformations may exceed it). Missing consumer offers are supported from turn 4. Compared with the design proposal, Oguri needs nutrition 2 per +1, dessert McQueen 8 per charge, Special Week adds 2×nutrition to all stats, and completed cooking grants all stats +3 (ordinary) or +6 and power +8 (premium). Cooking never triggers eating bonuses. Recipe fallback remains deterministic. Removed from new drafts: SPD04, SPD05, STA06, WIS06, WIS11; legacy instances remain functional. 150-seed food heuristic with basic-removal policy: initial direct/cooking 0/150 clears each; adjusted direct/cooking 0/150 clears each, but 2/150 each reach URA vs zero initially; median turn 48 scores 786/857 → 877/909. This is not a balanced release; further player feedback is needed. Generic 300-run regression cumulative pass: [279,223,210,189,172,151,106,43,9,7,7,5]. Regression assertions passed: 12791. No physical browser or Pages deployment verification.

# v0.20 — Gourmet & Cooking

119 active symbols (112 + 12 new - 5 retired), 54 relics. Food has ingredient/meal/premium tiers and nutrition 1/3/7. Copy ingredients, cook, eat, then generate next-turn food. Cooking never triggers food rewards. Four eater archetypes; ten food relics; legacy retired IDs remain valid but are absent from draft and transformations. Existing saves retain stats and deck; no retroactive nutrition credit. Other archetype numerical rules and race cutoffs unchanged. UI retains animation playback and adds cooking removal labels. No browser playtest yet.

# v0.19.1 — Minor multiplier adjustment

Overtraining (GUT08) ×3 → ×2.5; risky sprint (SPD22) ×2.5 → ×2. All other engine behavior, growth, recovery, generation and penalties unchanged. High-intensity weights (POW22) remains ×3. UI JS unchanged; cache-busting script URLs updated. Save key unchanged. Regression assertions: 13607. Browser deployment not tested.

# v0.19 — Adversity growth tuning

Recovery-linked permanent growth only: source exposure credits 4→+1, max +1 per turn; resilience 3→+1 max +2; recovery log 2→+1 max +3. Remaining fractional credit persists, excess complete credits above cap discarded. Migraine blocks growth and credit accumulation. Super Creek +1 per recovery; Doto +3 per recovery; Taishin conditional +1. Relic growth, production multipliers, recovery rewards, status penalties, other archetypes and race thresholds unchanged. v0.18.1 animation implementation retained. Save key unchanged, previous stats and bonuses preserved. Engine regression assertions: 13634. UI syntax verified, browser playtest not performed.

# v0.18.1 — Animation playback hotfix

Presentation only. Explicit normal/fast modes override automatic OS reduced-motion skipping; optional device-follow mode preserves accessibility. CSS uses the same decision as JS. Web Animations API failures fall back to CSS transitions. Playback error remains visible instead of being overwritten by final status. Versioned script URLs prevent stale UI assets. Engine, saves, and balance unchanged. JS syntax, eight motion preference combinations, and engine regression tested.

# Luck be a Trainer v0.18 — Adversity Balance

- Overtraining and high-intensity weights ×4 → ×3, risky sprint ×3 → ×2.5, Taishin own growth +3 → +2 and multiplier ×3 → ×2.5.
- Shared source growth on recovery: min(8,2×exposure) → min(2,ceil(exposure/2)); separate relic growth remains. Momentum multiplier 1+0.5×spent → 1+0.25×spent (max ×2).
- Recovery token ×2, all-stat recovery rewards, negative penalties, generation frequencies, recovery thresholds, destruction, and race cutoffs unchanged.
- Same save key; previously acquired growth and stats are retained. Start a new run for a clean balance comparison.
- Targeted adversity policy, 200 identical seeds: v0.17 110 clears (55%), v0.18 53 (26.5%); median reached-turn-30 score 597 → 450; median highest source bonus at turn 30 +20 → +6; median reached-URA score 5474 → 3256. Median scores include only runs reaching the checkpoint.
- Regression: 14880 assertions passed. JS execution and UI syntax verified; actual browser playtest not performed.

# Luck be a Trainer v0.17 — Adversity Risk

Only negative status penalties strengthened; recovery, momentum, growth, sources, destruction and race cutoffs unchanged. Fatigue: adjacent flat -1 and ×0.5. Migraine: adjacent ×0.5, blocks all adjacent permanent growth while active. Failure: own column ×0.2, other columns ×0.65. Night habit: own column ×0.4, other columns ×0.75; night lamp mitigates to ×0.8/×0.95. Existing suppression and expiration rules retained. Save key unchanged (v0.16 compatible). Tests run in JS execution environment; no browser playtest.

200-seed adversity policy comparison: [{"label":"v0.16","pass":138,"N":200,"maxStage":24,"meanTurns":88.77,"median30":727,"reached30":179,"median72":6777,"reached72":141,"heals":4218},{"label":"moderate","pass":116,"N":200,"maxStage":23,"meanTurns":75.09,"median30":656,"reached30":159,"median72":5671,"reached72":117,"heals":3572},{"label":"strong","pass":110,"N":200,"maxStage":23,"meanTurns":72.84,"median30":597,"reached30":158,"median72":5474,"reached72":114,"heals":3476}]

# Luck be a Trainer v0.16 — Adversity Momentum

- Recovery now grants every stat +3 per exposure; recovery manual doubles it. Shared momentum (0–8) is earned per exposure and spent at most 4 on the next turn with a stress source: source production multiplier 1+0.5×spent. No source means momentum is retained. Each recovery also permanently grows displayed stress sources by 2×total recovered exposure (max +8 per turn per source). Migraine still blocks UMA growth while active; treatment can release that block.
- Rest and clinic recover the oldest mature status anywhere on the board. Super Creek treats one anywhere and one adjacent. Recovery log, resilience, and Taishin use board-wide synergies. Recovery token doubles all sources once, regardless of adjacency or number of tokens. Maximum 6 generated negative statuses in the deck. High-intensity weight training and overtraining generate every 2 appearances. Destruction mechanics unchanged.
- New save key lbt_v016_momentum. No migration; v0.15 saves remain separate.
- Regression tests in test.js; no browser run in this update.

# Luck be a Trainer v0.15 — Adversity & Recovery
Open index.html together with game.js and ui.js. No build or dependencies.
- 112 symbols / 44 relics. Campaign and endless cutoffs unchanged.
- Destruction still targets BREAKABLE; NEGATIVE cannot be destroyed. Adversity status exposure is tracked separately (0–4), increments only on unsuppressed appearances with a relevant target, and recovery normally requires 2 exposures. Penalty still applies on recovery turn. Training failure expires after 2 exposures with no recovery reward unless treated. Manual removal and spa are not recovery.
- Recovery grants status attribute n×(n+1) for n exposures (2, 6, 12, 20); first successful recovery per turn generates a temporary recovery token (GUT22). Resilience and recovery logs reward exposure and recovery. Recovery tokens double adjacent stress sources, creating feedback into the next training cycle. Draft choices include a missing common/uncommon adversity role (source, payoff, healer) when an adversity deck is detected; new specialized relics only enter rewards for such decks unless all ordinary relics are exhausted. Adversity relic preference preserves destruction preference.
- New save key lbt_v015_adversity; old v0.14 save remains separate. No migration.
- Run node test.js for regression tests. Browser runtime and balance require additional playtesting.

## Previous release
# Luck be a Trainer v0.14 — Destruction & Relics

Open `index.html` with the two JS files in a modern browser, or upload the folder contents to GitHub Pages. The separate `LBT_Prototype_v0.14.html` is standalone. No build step, network, or external assets needed.

## Destruction rules
- All three destroyers target only adjacent `BREAKABLE` symbols. Gentildonna: up to 2, absorbs base including permanent bonus. Vodka (now uncommon): up to 1, triple own production if successful. Narita Brian: up to 3, permanent +2 each. Hammer adds one to each cap. Existing flag relic extends UMA adjacency as before.
- Eight breakable symbols: sandbag, weights, iron ball, scrap, training manual, reinforced weights, timing device, training dummy. Ordinary basic symbols, food, characters and unrelated facilities are protected from destruction. Removal tokens, food consumption and other mechanics remain separate.
- Repair tool claims adjacent scrap before destruction and produces iron ball; iron ball, weights and training dummy produce scrap when destroyed. New outputs enter on the next turn. Multiple destroyers cannot destroy the same target. Destroyed symbols don't produce normally, but pre-removal buffs and bingo still apply per existing phase rules.
- Five new symbols (105 total): timing device, supply cart, training dummy, cheering squad, recycling lab. Kawakami and Orfevre now reward local destruction (Orfevre no longer rewards consumption). Existing visual effects and combos retained.

## Relics
18 new relics (36 total), including 8 destruction-specific effects. If a destroyer is owned, at least one available destruction relic is offered at a race reward when possible. All 36 relic descriptions available in the new relic codex. After all are obtained, token fallback remains.

## Progression and saves
72 turns, 12 campaign stages, cutoff 2600, endless growth 28–38% unchanged. New save key `lbt_v014_break`, version 3; no automatic migration of v0.13. Provisional balance: the same 300-seed simple high-rarity policy passed the campaign 63/300 (21%) vs v0.13 122/300 (40.7%). This is not a skilled-player or destruction-build-specific success rate; no cutoff adjustment was made.

## Tests
`node test.js`: 300 seeded runs, forced 55-stage progression including full relic collection, endless failure, exact locked-board destruction/recycling/relic effect tests, trace totals, no double destruction, target protection, cap checks. Browser file navigation blocked by environment; browser smoke uses injected standalone HTML and mock localStorage. Real device persistence unverified.

## v0.15 validation
All v0.14 regression tests and new adversity fixtures passed in the JS execution environment. Simple rarity-policy baseline: 24/300 campaign clears (8.0%), lower than v0.14 63/300 (21%). Cutoffs unchanged. No real browser execution this revision.

## v0.16 validation
Same 300-seed high-rarity baseline: 117/300 campaign clears (39.0%), v0.15 24/300 (8.0%). Existing destruction regression assertions and new global recovery/momentum tests passed. Targeted adversity policy on 200 identical seeds: [{"version":"v0.15","pass":2,"maxStage":17,"heals":914,"withRecovery":150,"meanTurns":38.19,"medianURA":2585,"reachedURA":5,"meanMaxSourceBonus":0.68,"maxMomentum":0},{"version":"v0.16","pass":138,"maxStage":24,"heals":4218,"withRecovery":167,"meanTurns":88.77,"medianURA":6777,"reachedURA":141,"meanMaxSourceBonus":63.89,"maxMomentum":8}]. This is a heuristic policy test, not player win rate. Browser UI syntax checked; no real browser playtest. Campaign and endless cutoffs unchanged.

Final regression: 17246 assertions passed; 300-seed existing rarity policy cleared 71/300 (23.7%), versus v0.16 117/300 (39%). Growth block, stacking, suppression fixtures passed.

## v0.19 targeted comparison
200 identical seeds, adversity heuristic policy, checkpoint medians conditional on reaching checkpoint: [{"version":"0.18.1","pass":53,"reached24":157,"median24":276,"reached30":152,"median30":450,"medianSourceGrowth30":6,"reached72":60,"median72":3256,"heals":2359},{"version":"0.19","pass":13,"reached24":151,"median24":259,"reached30":148,"median30":390,"medianSourceGrowth30":3,"reached72":24,"median72":2664,"heals":2003}]. Regular rarity-policy 24/300 clear (8%). Animation block byte-for-byte unchanged from v0.18.1.

150 identical seeds per policy (heuristic, no removal optimization; cooking prioritizes Akebono in both versions): [{"version":"0.20.2","mode":"direct","N":150,"wins":0,"meanTurns":36.84,"median24":208,"reached48":34,"median48":810,"reached72":0,"median72":null,"farmActive":0,"maxFarm":0,"medianOguri":1},{"version":"0.20.2","mode":"cooking","N":150,"wins":0,"meanTurns":38.16,"median24":219,"reached48":42,"median48":767,"reached72":0,"median72":null,"farmActive":0,"maxFarm":0,"medianOguri":1},{"version":"0.20.3","mode":"direct","N":150,"wins":0,"meanTurns":39.36,"median24":223,"reached48":57,"median48":834,"reached72":0,"median72":null,"farmActive":2,"maxFarm":12,"medianOguri":4},{"version":"0.20.3","mode":"cooking","N":150,"wins":1,"meanTurns":42.24,"median24":237,"reached48":78,"median48":839,"reached72":1,"median72":3176,"farmActive":51,"maxFarm":40,"medianOguri":6}]. Mock DOM startup with fresh, legacy, farm state passed. Animation block unchanged. Real browser and Pages deployment not verified.

Speed-focused policy, 150 identical seeds (basic removal, speed-focused choices, no positional optimization): [{"version":"0.20.4","N":150,"wins":3,"meanTurns":10.8,"reached24":12,"median24":192,"reached48":4,"median48":1751,"reached72":3,"median72":3504,"evolved":0,"medianLevelSum":0,"maxLevel":0},{"version":"0.21","N":150,"wins":64,"meanTurns":34.56,"reached24":64,"median24":918,"reached48":64,"median48":14931,"reached72":64,"median72":45647,"evolved":64,"medianLevelSum":0,"maxLevel":5}]. Scores conditional on reaching checkpoint; not human win rates.

120 same-seed heuristic runs per archetype, to turn 186: [{"version":"0.21","mode":"break","N":120,"wins":10,"meanTurns":29.85,"reached24":61,"median24":205,"reached48":22,"median48":977,"median72":3231,"maxEnd":7,"maxGain":2286},{"version":"0.21","mode":"adversity","N":120,"wins":36,"meanTurns":46.25,"reached24":65,"median24":272,"reached48":51,"median48":1326,"median72":3833,"maxEnd":8,"maxGain":5827},{"version":"0.21","mode":"food","N":120,"wins":19,"meanTurns":43.45,"reached24":89,"median24":245,"reached48":64,"median48":1021,"median72":2873,"maxEnd":3,"maxGain":1539},{"version":"0.22","mode":"break","N":120,"wins":27,"meanTurns":49.45,"reached24":66,"median24":216,"reached48":35,"median48":1522,"median72":7897,"maxEnd":18,"maxGain":745091},{"version":"0.22","mode":"adversity","N":120,"wins":49,"meanTurns":68,"reached24":66,"median24":358,"reached48":60,"median48":2411,"median72":11699,"maxEnd":17,"maxGain":137267},{"version":"0.22","mode":"food","N":120,"wins":49,"meanTurns":63.65,"reached24":91,"median24":268,"reached48":77,"median48":1366,"median72":4114,"maxEnd":11,"maxGain":26189}]. Scores conditional on reaching checkpoint; no claim of equal balance.

Regression 15554 assertions passed; 3 mock DOM boot cases; 200 race targets identical; animation unchanged. Same 120-seed heuristic policies as v0.22: [{"mode":"break","N":120,"wins":30,"meanTurns":56.7,"reached24":66,"median24":226,"reached48":40,"median48":1673,"median72":14028,"maxEnd":19,"maxGain":5364889},{"mode":"adversity","N":120,"wins":54,"meanTurns":74.35,"reached24":68,"median24":368,"reached48":63,"median48":2674,"median72":13274,"maxEnd":18,"maxGain":233115},{"mode":"food","N":120,"wins":67,"meanTurns":84.05,"reached24":93,"median24":303,"reached48":82,"median48":2121,"median72":7485,"maxEnd":14,"maxGain":211068}]. Actual browser and Pages not verified.

