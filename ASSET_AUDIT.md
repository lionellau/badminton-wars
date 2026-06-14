# Asset Audit — current placeholder inventory

Audit date: 2026-06-14. Everything below is currently **procedurally generated programmer-art** and must
be replaced with real downloaded game assets, per the Art Recovery Sprint.

Legend — Severity: 🔴 unacceptable (must replace) · 🟠 weak (replace) · 🟡 acceptable placeholder (improve later)

| # | Asset | Where generated | Current state | Severity | Priority |
|---|---|---|---|---|---|
| A1 | 10 fighters × 12 poses (idle/walk/crouch/jump/light/heavy/cast/special/block/hurt/ko) | `src/core/ArtFactory.ts` `drawFighterPose()` | Stick-figure capsules, all the same silhouette, only color differs | 🔴 | **P1** |
| A2 | 10 character portraits | `ArtFactory.makePortrait()` | Flat round face + headband, all identical shape | 🔴 | **P3** |
| A3 | 5 stage backgrounds (school/classroom/mtr/church/tower) | `ArtFactory.makeStage()` + `paint*()` | Flat rectangles for buildings/props | 🔴 | **P2** |
| A4 | Hit/impact VFX (`spark`,`orb`,`ring`,`dust`) | `ArtFactory.makeVfx()` + `Vfx.ts` | Plain circles/stars | 🟠 | **P4** |
| A5 | Projectile (`shuttle`) | `ArtFactory.makeVfx()` | Simple birdie shape | 🟠 | **P4** |
| A6 | HUD: health bars, meter, timer, name plates | `FightScene` + `UiKit` (canvas rects) | Functional but debug-looking | 🟡 | **P5** |
| A7 | Fonts | system `Trebuchet MS` | Not an arcade font | 🟡 | **P5** |
| A8 | Sound effects | `src/core/Sfx.ts` (Web Audio synth) | Synthesized, no music | 🟡 | later (acceptable) |

## Replacement targets (what each becomes)

- **A1 → real animated side-view character sprite sheets** (consistent LPC base), distinct per fighter via
  body/outfit/weapon + warm/cold palette. Animations: idle, walk, jump, attack (light/heavy), cast
  (projectile), hurt, KO/death.
- **A2 → intentional game portraits** derived from each character's real sprite (framed bust), faction-tinted.
- **A3 → real stage/background art** (parallax/scene packs) for school, classroom, subway, church, boss.
- **A4/A5 → real hit-spark / slash / impact / energy particle sprites** (Kenney + CC0 VFX), warm=heroes / cold=villains.
- **A6/A7 → polished arcade HUD** using a UI kit + an OFL arcade font.

## Integration seam (already in place)

`ArtFactory.generateAll()` **skips any texture key that already exists**, so preloading a real PNG under
the same key in `src/scenes/PreloadScene.ts` overrides the placeholder with zero other code changes.
Keys: `f_<id>_<pose>`, `portrait_<id>`, `bg_<id>`, `spark|orb|ring|dust|shuttle`.
(For animated sprites, `Fighter.setPose` switches from `setTexture` to `play(anim)`.)

## Recovery status (completed)

| Item | Status | Replaced with |
|---|---|---|
| A1 Characters | ✅ replaced | 10 composited LPC fighters (wulax, CC-BY-SA), warm/cold palettes, real animations |
| A2 Portraits | ✅ replaced | real busts cropped from the LPC sprites, faction-framed |
| A3 Stages | ✅ replaced | CC0 backgrounds (ansimuz, Midnight68, SangerStudios) fit to 960×540 with floors |
| A4/A5 Effects | ✅ upgraded | CC0 explosion impact (Cuzco) on big hits + procedural sparks/rings |
| A6 HUD | ✅ improved | real portraits + Bungee arcade font on names/timer/banners |
| A7 Font | ✅ replaced | Bungee (OFL) for display text |
| A8 SFX | 🟡 kept | synthesized (see `public/assets/TODO_ASSETS.md`) |

Full credits/licenses: **[ASSETS_ATTRIBUTION.md](ASSETS_ATTRIBUTION.md)**. Remaining gaps:
**[public/assets/TODO_ASSETS.md](public/assets/TODO_ASSETS.md)**.
