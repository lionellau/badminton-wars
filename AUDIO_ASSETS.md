# Audio Assets

All shipped audio is **CC0 (public domain)** by **Juhani Junkala (SubspaceAudio)**, downloaded from
OpenGameArt. No attribution is legally required; credited here as courtesy. No copyrighted commercial
music, game/anime OSTs, or unclear-license audio is used.

**Sources (both CC0):**
- BGM: "5 Chiptunes (Action)" — https://opengameart.org/content/5-chiptunes-action
- SFX: "The Essential Retro Video Game Sound Effects Collection [512 sounds]" — https://opengameart.org/content/512-sound-effects-8-bit-style

**Pipeline:** raw WAV → processed with `art-src/convert_audio.py` (Python + `lameenc`) →
- **BGM:** downmixed mono, 32 kHz, **96 kbps MP3** (small; universal browser support).
- **SFX:** downmixed mono, **22.05 kHz 16-bit WAV** (tiny; no MP3 encoder latency → snappy hits).

Total shipped audio ≈ **3.8 MB** (BGM 3.5 MB, SFX 0.3 MB).

## BGM  ·  CC0  ·  attribution not required

| File | Usage | Original track | Author | License | Modification | Status |
|---|---|---|---|---|---|---|
| `bgm/bgm_menu.mp3` | Main menu + story intro | "…Title Screen" | Juhani Junkala | CC0 | WAV→mono 96k MP3 | final |
| `bgm/bgm_select.mp3` | Character + stage select | "…Level 2" | Juhani Junkala | CC0 | WAV→mono 96k MP3 | final |
| `bgm/bgm_fight.mp3` | Normal fight | "…Level 1" | Juhani Junkala | CC0 | WAV→mono 96k MP3 | final |
| `bgm/bgm_boss.mp3` | Boss fight (Mike Ho) | "…Level 3" | Juhani Junkala | CC0 | WAV→mono 96k MP3 | final |
| `bgm/bgm_victory.mp3` | Victory / result | "…Ending" | Juhani Junkala | CC0 | WAV→mono 96k MP3 | final |

## SFX  ·  CC0  ·  attribution not required

All from the 512-sound collection (Juhani Junkala, CC0). Converted to mono 22 kHz WAV.

| File | Game event | Source sound |
|---|---|---|
| `sfx/ui_move.wav` | Menu cursor move | menu_move1 |
| `sfx/ui_confirm.wav` | Menu confirm / start | menu_select1 |
| `sfx/ui_cancel.wav` | Menu back / deny / lose | Blip2 |
| `sfx/round_start.wav` | "ROUND 1" cue | fanfare1 |
| `sfx/fight_start.wav` | "FIGHT!" cue | exp_shortest_hard3 |
| `sfx/swing_light.wav` | Light attack swing | wpn_punch1 |
| `sfx/swing_heavy.wav` | Heavy / close-skill swing | wpn_sword1 |
| `sfx/hit.wav` | Confirmed hit | impact1 |
| `sfx/hit_heavy.wav` | Heavy hit | impact6 |
| `sfx/guard.wav` | Blocked / guard | impact11 |
| `sfx/jump.wav` | Jump | movement_jump1 |
| `sfx/land.wav` | Landing | jump10_landing |
| `sfx/dash.wav` | Dash (reserved; no dash move yet) | wpn_laser5 |
| `sfx/projectile.wav` | Projectile launch | wpn_laser1 |
| `sfx/projectile_hit.wav` | Projectile impact | impact3 |
| `sfx/special.wav` | Special start (reserved) | wpn_laser8 |
| `sfx/super.wav` | Super / special move | wpn_laser12 |
| `sfx/ko.wav` | K.O. | deathscream_human1 |
| `sfx/timer_warning.wav` | Timer ≤ 10s | Blip8 |
| `sfx/victory.wav` | Victory | fanfare3 |

## Audio system

Centralized in `src/systems/AudioSystem.ts` (catalog in `src/data/audio.ts`); the `sfx` facade
(`src/core/Sfx.ts`) routes to it, with a synthesized blip as a silent-failure fallback. Features: preload,
looping BGM with fade in/out, cross-scene BGM switching, normal↔boss switching, one-shot SFX with
per-sound throttling (no stacking), master/BGM/SFX volume, mute (`M`), and a BGM "duck" under super moves.
KO stops the fight track so the victory jingle lands.

## Scene integration

Title/Story → `bgm_menu` · Character/Stage Select → `bgm_select` · Fight → `bgm_fight` (or `bgm_boss` vs
Mike Ho) · Result → `bgm_victory` (win) / `bgm_menu`. SFX trigger on confirmed hits, blocks, swings, jump,
land, projectile launch/impact, super, KO, timer warning, and all menu actions.

## Upgrade options (drop-in, documented for later)

Want richer/distinct tracks? Replace the MP3s in `assets/audio/bgm/` (keep the same filenames) — no code
change needed. Legal, browser-friendly sources with relevant search terms:
- **Pixabay Music** (free license, no attribution): "retro arcade menu", "fighting game battle loop",
  "dark synth boss battle", "victory jingle".
- **OpenGameArt** (CC0/CC-BY): "battle theme", "boss battle", "menu music", "chiptune action".
- **Incompetech / Kevin MacLeod** (CC-BY — must credit track title + author + URL if used).
- **Kenney** audio packs / jingles (CC0). **Freesound** (per-file license — verify).
Record any added file in the tables above with its source, author, license, and status.
