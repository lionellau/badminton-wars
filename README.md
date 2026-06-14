# 🏸 Smash Legends: Hong Kong Badminton Wars

> A small, slightly ridiculous browser fighting game about badminton — **just for fun.**
>
> **▶ Play it in your browser: https://lionellau.github.io/badminton-wars/**

---

## The story behind this game

In Hong Kong, badminton is practically a religion. There's only one problem, and every player knows it
by heart: **you can never book a court.** The reservation slots vanish the instant they open — gone before
you've even finished typing your name.

My nephew loves badminton. My nephew also can *never* get a court.

So I made him this: a place where the shuttlecock always flies and nobody has to fight the booking system —
only each other. It's a goofy little arcade brawler where badminton heroes rise up against a syndicate that
has cornered the entire court-and-shuttlecock market (sound familiar?), so you can smash out a little of
that real-life frustration when every court in town is "fully booked."

No deeper meaning. **Just for fun.** A gift for a kid who'd rather be on the court.

And the whole thing was **vibe-coded with [Claude Code](https://claude.com/claude-code)** — described in
plain language, shaped through conversation, and built piece by piece without writing the code by hand.

---

## The story *inside* the game

Big Boss **Mike Ho** and his syndicate have seized Hong Kong's badminton trade — the supply, the shops, the
courts, and the price of every shuttlecock in the city. **Jack Kwong**, **Sun Ho**, and a ragtag team of
fighters rise up to smash back and win the courts for everyone. Battle through the syndicate, all the way to
the boss, and set badminton free.

## Play

**Single-button controls — no quarter-circles, no combo memorisation.** Easy to pick up.

| Action | Keys |
|---|---|
| Move | `←` `→` (or `A` `D`) |
| Jump | `↑` (or `W`) · Crouch `↓` |
| Light attack | `J` · Heavy / close skill `K` |
| Projectile / energy | `U` · Special / Super (needs meter) `I` |
| Guard (hold) | `L` |
| Pause | `Esc` / `P` · Hide hints `H` · Mute `M` |

- **Arcade** — fight the whole opposing faction (best-of-3 each) up to the boss; win it all for the ending.
- **Versus** — a single quick best-of-3 on the stage of your choice.
- On victory a short hand-made **ending animation** plays (skippable with `Enter` / `Esc` / click).
- 10 fighters, each with a unique look, projectile (氣功), super move, and a *funny* close-range weapon.
- 5 stages: school gym, classroom, MTR platform, gothic church, and the boss tower.

## Run it locally

Requires **Node.js 20.19+ / 22+**.

```bash
npm install
npm run dev      # play at the URL Vite prints
npm run build    # static bundle in dist/
npm run preview  # serve the production build locally
```

## Tech

**Phaser 3 · TypeScript · Vite.** All art is built from free, legally-licensed game assets
(CC0 / CC-BY-SA / OFL) plus some procedural runtime art; music & SFX are CC0; the ending clip is mine.
Full credits and licenses:
- [ASSETS_ATTRIBUTION.md](ASSETS_ATTRIBUTION.md) — art, fonts, video
- [AUDIO_ASSETS.md](AUDIO_ASSETS.md) — music & sound effects

> ⚠️ **Licensing note:** the character sprites are **CC-BY-SA 3.0** (wulax / Liberated Pixel Cup), so the
> derived fighter sheets are CC-BY-SA 3.0 too. No ripped commercial-game assets are used.

## Deploy (GitHub Pages)

```bash
npm run deploy   # builds and pushes dist/ to the gh-pages branch
```

## License

Code: **MIT**. Art/audio: mixed (see attribution files). Made with ❤️ for a nephew who just wants a court.
