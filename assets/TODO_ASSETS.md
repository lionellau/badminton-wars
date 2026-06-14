# TODO_ASSETS — known gaps & temporary placeholders

The Art Recovery Sprint replaced the major placeholder art (characters, stages, portraits, impact VFX,
fonts). The items below are remaining gaps where a perfect asset wasn't obtained; each has a clearly-marked
temporary stand-in and candidate sources. The game is fully playable as-is.

## 1. Missing character animations (jump / crouch / block)
- **Gap:** the LPC set has idle/walk/slash/thrust/cast/hurt but **no jump, crouch, or block** animations.
- **Current placeholder:** jump = mid-stride walk frame, crouch = idle frame, block = cast wind-up frame
  (`Fighter.setPose`). Functional but not ideal.
- **Sources:** Universal-LPC-Spritesheet generator (GitHub, has **run/jump/sit**), "LPC Revised" jump
  animations (OpenGameArt), or a dedicated CC0 brawler with full states (e.g. Pixel Frog "Kings & Pigs", CC0).

## 2. School stage is a generic brick "gym", not a literal HK school / badminton court
- **Current placeholder:** warm-tinted brick wall + wood floor (reads as a dojo/gym).
- **Sources:** CraftPix "Free School/Classroom" backgrounds, a CC0 sports-hall/gym background, or a
  badminton-court mockup. Keep the warm palette for the hero home stage.

## 3. MTR and Boss Tower reuse the same industrial art (recolored)
- **Current placeholder:** ansimuz Industrial Parallax — green for MTR, cyan-darkened for the tower.
- **Sources:** a distinct subway/metro platform (e.g. Spiral Atlas "Subway Backgrounds", CC-BY 4.0) and a
  distinct cold high-tech interior for the boss.

## 4. Sound effects & music are synthesized (no recorded audio, no music track)
- **Current:** Web Audio synth SFX, no music.
- **Sources:** Kenney "Interface/Impact/Digital" SFX (CC0), OpenGameArt CC0 SFX; music from OpenGameArt
  CC0/CC-BY or incompetech (CC-BY). Add a menu loop + a battle loop.

## 5. Slash / projectile flourish VFX
- **Current:** procedural sparks + rings + the Cuzco explosion on big hits.
- **Available but not yet integrated:** Cethiel "Weapon Slash Effect" (CC0) is downloaded in `art-src/fx/`
  — could be played as a slash arc on light/heavy hits.

## 6. Portrait polish & stronger character silhouettes
- **Current:** portraits are real busts cropped from the LPC sprites (good & consistent), but faces are
  small and the LPC idle gaze points slightly down. Several heroes share body+hair (differ by color).
- **Sources:** more LPC hair/clothing variety (Universal-LPC layers) for distinct silhouettes; an LPC
  face/portrait generator for nicer busts.

All replacements should keep the warm (hero) / cold (villain) palette split and a consistent pixel-art style.
