# Test Checklist — Smash Legends

Run `npm run dev`, open the printed URL, and walk this list. The right column records the result from the
automated browser-preview verification done during development.

## Acceptance criteria (from the brief)

| # | Requirement | How to verify | Verified |
|---|---|---|---|
| 1 | Runs locally in the browser | `npm run dev`, open URL → title screen appears | ✅ Title renders, no console errors |
| 2 | Can select a character | Title → start → (skip story) → Character Select; pick any of 10 | ✅ 10 fighters, warm/cold split, bios/quotes |
| 3 | Can select a stage | Confirm a fighter → Stage Select; pick any of 5 | ✅ 5 stages incl. ★ boss stage, VS banner |
| 4 | Can enter a fight | Confirm a stage → match starts with VS intro | ✅ Intro quotes → ROUND 1 → FIGHT! |
| 5 | 90-second countdown timer | Watch the centre timer count down from 90 | ✅ Counts 90→… (turns red ≤10s) |
| 6 | Both sides have health bars | Two bars top-left / top-right | ✅ Deplete from correct sides, color by % |
| 7 | Move | `←` / `→` | ✅ Walk animation + dust |
| 8 | Jump | `↑` | ✅ Air state + jump SFX |
| 9 | Attack | `J` light, `K` heavy | ✅ Damage applied, sparks, damage numbers |
| 10 | Guard / defend | hold `L` | ✅ Incoming hits reduced to chip damage |
| 11 | Special move (simple input) | `I` at 50%+ meter (single key) | ✅ Fires, consumes 50 meter, big VFX |
| 12 | Close-range skill | `K` | ✅ Heavy close-range hit |
| 13 | Projectile / energy skill | `U` | ✅ Shuttle projectile with trail flies & hits |
| 14 | Hit effects / fighting VFX | land any hit | ✅ Sparks, impact ring, flash, shake, damage # |
| 15 | CPU opponent fights back | stand idle and watch | ✅ CPU approaches, attacks, blocks, KOs player |
| 16 | Short story intro | start from title | ✅ 5-beat arcade intro with dialogue |
| 17 | Can be built for the browser | `npm run build` → `dist/` | ✅ Self-contained build, 0 vulnerabilities |
| 18 | Asset sources & licenses documented | read the docs | ✅ ATTRIBUTION.md + ASSET_REPLACEMENT.md |

## Manual smoke test (do these by hand)

- [ ] Title: `Enter`/click starts; `M` toggles mute.
- [ ] Story: `Enter` advances each beat; `Esc` skips to Character Select.
- [ ] Character Select: arrow keys move the cursor across both rows; bio/moves update; `Enter` confirms.
- [ ] A random **opposite-faction** CPU is chosen (hero → villain, villain → hero).
- [ ] Stage Select: arrows change stage; subtitle updates; `Enter` starts the fight.
- [ ] Fight: move, jump, crouch, light, heavy, projectile, guard all respond.
- [ ] Meter fills; at 50%+ the "SPECIAL READY" indicator shows and `I` fires the special.
- [ ] Land hits → health bar drops, damage numbers pop, screen shakes.
- [ ] Reduce a fighter to 0 HP → **K.O.!** → Result screen.
- [ ] Let the timer hit 0 with unequal HP → **TIME UP** → higher-HP side wins (equal = DRAW).
- [ ] Result: `R` rematch, `C` new fighter, `T`/`Esc` title — all work (also clickable).
- [ ] Play 2–3 different fighters and stages; confirm distinct colors/themes and that the game stays stable.

## Notes

- The game **pauses when the browser tab/window is not focused** (standard Phaser behavior) — click the
  game to resume. This is expected.
- Difficulty is tuned to be beatable for casual players; adjust the CPU `difficulty` (0–1) in
  `src/scenes/FightScene.ts` and `DAMAGE_SCALE` in `src/config.ts` to taste.
