import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { ArtFactory } from '../core/ArtFactory';
import { IconFactory } from '../core/IconFactory';
import { CHARACTERS } from '../data/characters';
import { STAGES } from '../data/stages';
import { styledText } from '../core/UiKit';
import { audio } from '../systems/AudioSystem';

const IDS = CHARACTERS.map((c) => c.id);

// Frame layout inside every f_<id>.png sheet (see art-src/build_fighters.py / manifest.json)
const ANIM = {
  idle: [0, 0], walk: [1, 8], slash: [9, 14], thrust: [15, 22], cast: [23, 29], hurt: [30, 32],
} as const;

export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  preload() {
    this.cameras.main.setBackgroundColor('#07070d');
    styledText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 20, '🏸 SMASH LEGENDS', { size: 40, color: '#ffd76a', bold: true, stroke: 5 });
    const bar = styledText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 30, 'Loading fighters… 0%', { size: 18, color: '#9fb8ff' });
    this.load.on('progress', (p: number) => bar.setText(`Loading fighters… ${Math.round(p * 100)}%`));

    for (const id of IDS) {
      this.load.spritesheet(`f_${id}`, `assets/fighters/${id}.png`, { frameWidth: 64, frameHeight: 64 });
      this.load.image(`portrait_${id}`, `assets/portraits/${id}.png`);
    }
    for (const s of STAGES) {
      this.load.image(`bg_${s.id}`, `assets/stages/${s.id}.png`);
    }
    this.load.spritesheet('impact', 'assets/vfx/impact.png', { frameWidth: 64, frameHeight: 64 });
    audio.preload(this);
  }

  create() {
    // build per-character animations from the loaded sheets
    for (const id of IDS) {
      const mk = (name: keyof typeof ANIM, fps: number, repeat: number) => {
        const key = `${id}_${name}`;
        if (this.anims.exists(key)) return;
        const [a, b] = ANIM[name];
        this.anims.create({
          key,
          frames: this.anims.generateFrameNumbers(`f_${id}`, { start: a, end: b }),
          frameRate: fps,
          repeat,
        });
      };
      mk('idle', 1, -1);
      mk('walk', 11, -1);
      mk('slash', 15, 0);
      mk('thrust', 13, 0);
      mk('cast', 12, 0);
      mk('hurt', 10, 0);
    }
    if (!this.anims.exists('impact')) {
      this.anims.create({ key: 'impact', frames: this.anims.generateFrameNumbers('impact', { start: 0, end: 15 }), frameRate: 30, repeat: 0 });
    }

    // still-procedural assets (portraits, VFX, stages) — replaced in later sprint steps
    ArtFactory.generateAll(this);
    IconFactory.generate(this); // per-character super icons + funny weapons

    const splash = document.getElementById('boot-splash');
    if (splash) splash.style.display = 'none';

    // wait for the arcade font to load so the first menu render uses it
    const start = () => this.scene.start('Title');
    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    if (fonts && fonts.load) {
      Promise.all([fonts.load('24px "Bungee"'), fonts.load('24px "PressStart2P"')])
        .then(() => fonts.ready).then(start).catch(start);
    } else {
      start();
    }
  }
}
