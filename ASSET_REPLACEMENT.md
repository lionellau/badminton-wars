# Asset Replacement Guide

The prototype draws all art procedurally so it runs with zero downloads. When you want a higher-fidelity
look, you can **drop in real sprites without changing any game logic** — thanks to the override seam in
`ArtFactory`: it **skips generating any texture key that already exists**. So if you preload a real image
under the same key, the game uses your image instead of the procedural one.

## Where downloaded files go

Put files under `public/assets/` (Vite serves `public/` at the site root, so a file at
`public/assets/stages/school.png` is reachable at `assets/stages/school.png`):

```
public/assets/
├── fighters/     # per-character pose images (or sprite sheets)
├── portraits/    # character-select / HUD portraits
├── stages/       # 960×540 stage backgrounds
└── vfx/          # optional: hit sparks, shuttle, etc.
```

## Texture keys to override

| What | Key | Notes |
|---|---|---|
| Fighter pose | `f_<id>_<pose>` | `<id>` ∈ jack, sun, mei, tat, coco, mike, pk, wong, ada, victor.<br>`<pose>` ∈ idle, walk1, walk2, crouch, jump, light, heavy, cast, special, block, hurt, ko |
| Portrait | `portrait_<id>` | shown on select screen + HUD |
| Stage background | `bg_<id>` | `<id>` ∈ school, classroom, mtr, church, tower (960×540) |
| Projectile | `shuttle` | tinted per-character at runtime |
| VFX | `spark`, `orb`, `ring`, `dust` | white textures, tinted at runtime |

## How to wire it in (one place)

Open `src/scenes/PreloadScene.ts` and add a `preload()` that loads your files **before**
`ArtFactory.generateAll(this)` runs. Example — swapping in real stage backgrounds and one fighter:

```ts
preload() {
  // Stage backgrounds (override the procedural ones)
  this.load.image('bg_school',    'assets/stages/school.png');
  this.load.image('bg_classroom', 'assets/stages/classroom.png');
  this.load.image('bg_mtr',       'assets/stages/mtr.png');
  this.load.image('bg_church',    'assets/stages/church.png');

  // A character's poses (simplest: one still image per pose)
  this.load.image('f_jack_idle',  'assets/fighters/jack_idle.png');
  this.load.image('f_jack_light', 'assets/fighters/jack_light.png');
  // ...one per pose you want to replace; un-replaced poses stay procedural.

  this.load.image('portrait_jack', 'assets/portraits/jack.png');
}
```

`create()` already calls `ArtFactory.generateAll(this)`, which now leaves any key you preloaded untouched.
That's the whole integration — no other code changes needed.

### Using sprite sheets / animations

For animated fighters, load a sheet and register Phaser animations, then have `Fighter` play them. The
quickest path for a prototype is still one image per pose (above). For full animation, load with
`this.load.spritesheet('jack_sheet', 'assets/fighters/jack.png', { frameWidth, frameHeight })`, create
`this.anims.create(...)`, and replace the `setTexture` calls in `src/core/Fighter.ts:setPose` with
`this.sprite.play('jack_'+pose, true)`.

## Recommended packs (license-verified)

See **[ATTRIBUTION.md](ATTRIBUTION.md)** for the full vetted list with URLs and licenses. Best starting set:

- **VFX**: Kenney Particle Pack (CC0)
- **UI**: Kenney UI Pack (CC0)
- **Fighters**: Raga2D "Boxer Game Character" or Chasersgaming "Vigilante" (CC0)
- **Stages**: ansimuz GothicVania Church (CC0), Midnight68 Classroom 002 (CC0), Kenney Roguelike Modern
  City for MTR (CC0), KARSIORI city parallax for school (CC0)

> Keep the visual style consistent — pick packs with a similar resolution/look, and recolor to match each
> character's warm (heroes) / cold (villains) theme. Remember CC-BY packs need a credit line.

## Why we didn't auto-download

itch.io / OpenGameArt downloads generally require interactive browser sessions (and some are
pay-what-you-want gated), which can't be scripted headlessly here. Instead, the build ships a fully
playable game with original art **plus** this verified shopping list so you can upgrade the look whenever
you like.
