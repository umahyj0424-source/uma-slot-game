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
