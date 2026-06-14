# public/assets

Drop-in folder for **optional** real art that overrides the procedural look. The game works fully without
anything here.

- `fighters/`  — per-character pose images or sprite sheets (key: `f_<id>_<pose>`)
- `portraits/` — character portraits (key: `portrait_<id>`)
- `stages/`    — 960×540 stage backgrounds (key: `bg_<id>`)
- `vfx/`       — optional hit sparks / shuttle / particles

To use files placed here, preload them in `src/scenes/PreloadScene.ts` under the matching texture key.
See **[../ASSET_REPLACEMENT.md](../ASSET_REPLACEMENT.md)** for the exact keys, code snippet, and a
license-verified list of free packs (Kenney / OpenGameArt / itch.io).
