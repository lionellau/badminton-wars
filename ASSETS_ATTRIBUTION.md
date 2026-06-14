# Assets Attribution & Licenses (authoritative)

This game now ships **real downloaded game art**. Below is every third-party asset actually used, its
author, source, license, and the modifications made. Sources were chosen per the resource priority list
(OpenGameArt, Kenney, LPC, Google Fonts) and verified to allow free + commercial reuse.

> ⚠️ **Important – share-alike:** the character sprites are **CC-BY-SA 3.0**. The fighter sheets in
> `public/assets/fighters/*.png` are derivative works and are therefore also licensed **CC-BY-SA 3.0**.
> Attribution is **required** for those. All other downloaded assets are **CC0** (no attribution required,
> credited here anyway) or **OFL** (fonts).

## Characters — `public/assets/fighters/*.png`  ·  CC-BY-SA 3.0 / GPL 3.0 (attribution required)

- **"[LPC] Medieval Fantasy Character Sprites"** by **wulax (Johannes Sjölund)**, plus the **Liberated
  Pixel Cup (LPC)** base assets it builds on, plus **hairstyles from the Universal-LPC-Spritesheet
  Character Generator** (afro, bunches, high-and-tight, high-ponytail, long, + Mike Ho's horned helmet) by its many contributors.
  - Sources: https://opengameart.org/content/lpc-medieval-fantasy-character-sprites ·
    https://github.com/sanderfrenken/Universal-LPC-Spritesheet-Character-Generator
  - License: **CC-BY-SA 3.0** and **GPL 3.0** (the LPC/ULPC parts; some parts also CC-BY 3.0 / OGA-BY).
  - Modifications: body / clothing / armor / weapons (Wulax) **composited** with overlaid ULPC
    **hairstyles**, **recolored** to warm (hero) / cold (villain) palettes and distinct hair colours, the
    right-facing animation rows **extracted**, and packed into per-character 64×64 sheets
    (see `art-src/build_fighters.py`).
  - Required credit line to keep when distributing:
    > Character art based on "[LPC] Medieval Fantasy Character Sprites" by Johannes Sjölund (wulax) and the
    > Liberated Pixel Cup contributors — licensed CC-BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/).

## Stages — `public/assets/stages/*.png`  ·  CC0 (public domain)

- **school.png** — from **"Background 9 / brick"** by **SangerStudios** — CC0 —
  https://opengameart.org/content/background-9 — *modified: warm-tinted, cropped to 960×540, floor added.*
- **classroom.png** — **"Classroom 002"** by **Midnight68** — CC0 —
  https://opengameart.org/content/classroom-002 — *modified: cover-fit to 960×540, floor + shading added.*
- **mtr.png** — **"Industrial Parallax Background"** by **ansimuz (Luis Zuno)** — CC0 —
  https://opengameart.org/content/industrial-parallax-background — *modified: layers flattened, floor added.*
- **tower.png** — same Industrial Parallax (ansimuz, CC0) — *modified: darkened + cyan-tinted for the icy boss stage.*
- **church.png** — **"GothicVania Church Pack"** by **ansimuz (Luis Zuno)** — CC0 —
  https://opengameart.org/content/gothicvania-church-pack — *modified: background cover-fit, floor added.*

## Effects — `public/assets/vfx/*.png`  ·  CC0

- **impact.png** (hit/special/KO explosion) — **"Explosion"** by **Cuzco** — CC0 / Public Domain —
  https://opengameart.org/content/explosion — *used as a 64×64 16-frame sprite sheet, tinted warm/cold at runtime.*
- Sparks, rings, dust, cast auras, the **10 distinct per-character projectiles**, the **per-character
  super (I) icons** (golden/dark badminton, fire, flower, bee, poison, big fish, snowman, 大磁場 magnet,
  maths formulas) and the **funny close-skill (K) weapons** (racket, coke, ruler, pencil, banana,
  poker, fish, grass, macbook, Mike's dark-magic smoke) are **original procedural** art drawn at runtime by
  `ArtFactory` / `IconFactory` / `Vfx` / `SuperFx` — CC0.

## Fonts — `public/assets/ui/*.ttf`  ·  SIL Open Font License 1.1

- **Bungee** by **David Jonathan Ross** — OFL 1.1 — https://fonts.google.com/specimen/Bungee
  (used for the logo, HUD names, timer, banners, headers).
- **Press Start 2P** by **CodeMan38 (Cody Boisclair)** — OFL 1.1 — https://fonts.google.com/specimen/Press+Start+2P
  (bundled; available for use).

## Audio (BGM + SFX) — `public/assets/audio/`  ·  CC0

- All music and sound effects are **CC0** by **Juhani Junkala (SubspaceAudio)** from OpenGameArt
  ("5 Chiptunes (Action)" and "512 Sound Effects 8-bit style"). Converted to small MP3 (BGM) / WAV (SFX).
- Full per-file table, usage, and the audio system: **[AUDIO_ASSETS.md](AUDIO_ASSETS.md)**.
- A synthesized Web-Audio blip (`src/core/Sfx.ts`) remains only as a silent-failure fallback.

## Video — `public/assets/video/ending.mp4`

- **Ending / victory animation** — created by the **game developer**; all rights reserved by the developer
  (not a third-party asset). Converted from the original `.mov` to a web-friendly **MP4 (H.264 + AAC,
  `+faststart`, 640×360, CRF 28, ≈4.6 MB)** via ffmpeg. Plays on victory (versus win / arcade boss
  defeated) and is fully skippable; lazy-loaded only on the first win.

## Still original / procedural (CC0)

- **HUD bars / frames, portraits' frames & glow** — drawn at runtime. Portraits are composed from the
  (CC-BY-SA) character sprites, so portraits inherit **CC-BY-SA 3.0**.

## Not shipped

- Cethiel **"Weapon Slash Effect"** (CC0) was downloaded to `art-src/` for evaluation but is **not** used
  in the build, so it is not redistributed. (Listed only for transparency.)

---

### Summary of obligations if you distribute this build
1. Keep the **wulax / LPC** attribution above and the **CC-BY-SA 3.0** notice (and offer the fighter PNGs
   under CC-BY-SA). 2. CC0 stage/effect art and OFL fonts need no attribution (credited here as courtesy).
3. No ripped commercial-game sprites are used.
