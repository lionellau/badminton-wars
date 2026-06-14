# Art Recovery Plan

**Principle: resource-first.** No final art is drawn from scratch. We download legal assets (CC0 preferred),
organize them, and integrate them. Where a perfect asset can't be obtained, we use a *consistent base* +
palette/effect/portrait differentiation and log the gap in `public/assets/TODO_ASSETS.md`.

## Strategy per category

### 1. Characters (P1) — consistent animated base, differentiated
- **Base:** the **LPC (Liberated Pixel Cup) universal character system** — one consistent art style with a
  standard animation layout (spellcast, thrust, walk, slash, shoot, hurt). Source: **Wulax "LPC Medieval
  Fantasy Character Sprites"** + LPC base (OpenGameArt, CC-BY-SA 3.0 / GPL 3.0) and the **Universal-LPC
  generator** layers (GitHub) for body/hair/clothes/weapons.
- **10 distinct fighters** by compositing different body + outfit + hair + weapon (via Pillow) and applying
  **warm palettes (heroes)** / **cold palettes (villains)**.
- **Animation mapping** (LPC → game state): idle = walk frame 0 · walk = walk row · attack(light) = slash ·
  heavy/close = thrust · projectile = spellcast/shoot · hurt = hurt row · KO = hurt final frames.
- **Gaps:** LPC has no native "jump"/"crouch"/"block" frames → reuse closest pose (document in TODO).

### 2. Stages (P2) — real backgrounds
- **ansimuz CC0 environment packs** (GothicVania = church/boss, Sunny Land / Industrial = gym/warehouse),
  **Kenney backgrounds (CC0)**, **Midnight68 "Classroom 002" (CC0)** for classroom, a CC0 city/subway
  backdrop for MTR. Adapt/relabel to the five themes; composite into 960×540 scenes with a ground line.

### 3. Portraits (P3) — derived from real sprites
- Generate each portrait from the character's **real LPC sprite** (upscaled idle bust) inside a styled
  arcade frame, faction-tinted. Consistent with the in-game character; no hand-drawn faces.

### 4. Effects (P4) — real VFX
- **Kenney Particle Pack (CC0)**, **CC0 slash/impact/explosion sheets** (OpenGameArt), energy/projectile
  sprites. Warm tints for heroes, cold tints for villains.

### 5. UI (P5) — polish
- **Kenney UI Pack (CC0)** panels/bars + an **OFL arcade font** (Press Start 2P / Bungee). Restyle health
  bars, meter, timer, name plates to read like an arcade fighter.

## Source list (prioritized) with license

| Category | Pack | Source | License | Attribution |
|---|---|---|---|---|
| Characters | Wulax LPC Medieval Fantasy Character Sprites | OpenGameArt | CC-BY-SA 3.0 + GPL 3.0 | **required** |
| Characters | LPC base assets / Universal-LPC layers | OpenGameArt / GitHub | CC-BY-SA 3.0 / GPL / some CC0 | **required** |
| Stages | ansimuz environment packs (GothicVania, Sunny Land, Industrial) | OpenGameArt / itch | CC0 | not required |
| Stages | Classroom 002 (Midnight68) | OpenGameArt | CC0 | not required |
| Stages | Kenney backgrounds / Roguelike Modern City | Kenney/OGA | CC0 | not required |
| Effects | Kenney Particle Pack, Smoke Particles | Kenney/OGA | CC0 | not required |
| Effects | CC0 slash/impact/explosion sheets | OpenGameArt | CC0 | not required |
| UI | Kenney UI Pack | Kenney/OGA | CC0 | not required |
| Font | Press Start 2P / Bungee | Google Fonts | OFL 1.1 | not required (redistribute OK) |

All CC-BY / CC-BY-SA usage is recorded in **[ASSETS_ATTRIBUTION.md](ASSETS_ATTRIBUTION.md)** with author,
URL, license, and modifications. **No** ripped commercial-game sprites (KOF/SF/MK/DBZ/Naruto). No random
web images. The Spriters Resource is excluded.

## Download / integration pipeline

1. `curl` packs from OpenGameArt (scrape `sites/default/files/*` link) / Kenney / GitHub raw into
   `art-src/` (raw, **not shipped**).
2. **Pillow** processing scripts (`art-src/*.py`): slice LPC sheets into per-pose frames, recolor for
   faction palettes, composite layers, build portraits, assemble 960×540 stages → output to
   `public/assets/{fighters,portraits,stages,vfx,ui}/`.
3. `PreloadScene.preload()` loads the processed PNGs/sheets under the existing texture keys (override seam).
4. Rework `Fighter.setPose` to play sprite-sheet **animations** instead of swapping single textures.
5. Test each step in the browser preview (screenshot), iterate, then move to the next category.

## Execution order & quality gate

Order: **P1 characters → P2 stages → P3 portraits → P4 effects → P5 UI** (no new gameplay until visuals pass).

Quality gate (must all hold): no character is a circle/rectangle/stick figure · no background is flat
rectangles · portraits look intentional · characters & stages look stylistically consistent · effects look
like real VFX · a screenshot reads as an indie prototype, not a debug demo.

## Gap handling

Anything not obtainable cleanly → logged in **`public/assets/TODO_ASSETS.md`** (exact asset, required
style, 2–3 candidate sources) with a clearly-marked temporary placeholder kept in place. The game stays
playable throughout.
