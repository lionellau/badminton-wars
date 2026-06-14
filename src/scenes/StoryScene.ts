import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { STORY } from '../data/story';
import { styledText } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

const MOOD_BG: Record<string, number> = { villain: 0x0a1626, hero: 0x1f0f06, neutral: 0x0a0812 };
const MOOD_ACCENT: Record<string, string> = { villain: '#7ad8ff', hero: '#ffc04d', neutral: '#cdd6ff' };
// which character portrait to show when a line is spoken
const SPEAKER_ID: Record<string, string> = { 'MIKE HO': 'mike', 'JACK KWONG': 'jack', 'PK CHEUNG': 'pk', 'SUN HO': 'sun' };

export class StoryScene extends Phaser.Scene {
  private index = 0;
  private layer!: Phaser.GameObjects.Container;
  private busy = false;
  private burnFlip = false;

  constructor() { super('Story'); }

  private spawnBurningShuttle() {
    this.burnFlip = !this.burnFlip;
    const fromLeft = this.burnFlip;
    const y = Phaser.Math.Between(130, 380);
    const startX = fromLeft ? -40 : GAME_WIDTH + 40;
    const endX = fromLeft ? GAME_WIDTH + 40 : -40;
    const dir = fromLeft ? 1 : -1;
    const s = this.add.image(startX, y, 'shuttle').setScale(1.9).setTint(0xffe0b0)
      .setDepth(3).setFlipX(dir < 0).setBlendMode(Phaser.BlendModes.ADD);
    const fire = this.add.particles(0, 0, 'orb', {
      follow: s, lifespan: 380, speed: { min: 10, max: 60 },
      scale: { start: 0.95, end: 0 }, alpha: { start: 0.8, end: 0 },
      tint: [0xffd23b, 0xff6a1e, 0xff2a00], blendMode: 'ADD', frequency: 16,
    }).setDepth(2);
    this.tweens.add({
      targets: s, x: endX, y: y - 70, duration: 2200, ease: 'Sine.inOut',
      onUpdate: () => { s.rotation += 0.2 * dir; },
      onComplete: () => { fire.stop(); this.time.delayedCall(420, () => fire.destroy()); s.destroy(); },
    });
  }

  create() {
    audio.playBgm('bgm_menu');
    this.index = 0;
    this.layer = this.add.container(0, 0);

    // ambient embers rising (the market is burning)
    this.add.particles(0, GAME_HEIGHT, 'spark', {
      x: { min: 0, max: GAME_WIDTH }, y: GAME_HEIGHT + 8,
      lifespan: 2800, speedY: { min: -70, max: -25 }, speedX: { min: -18, max: 18 },
      scale: { start: 0.5, end: 0 }, alpha: { start: 0.6, end: 0 },
      tint: [0xff8a3b, 0xffd23b], blendMode: 'ADD', frequency: 240,
    }).setDepth(1);

    // burning badminton shuttlecocks arcing across the scene
    this.spawnBurningShuttle();
    this.time.addEvent({ delay: 2600, loop: true, callback: () => this.spawnBurningShuttle() });

    this.showSlide();

    const advance = () => this.next();
    this.input.keyboard!.on('keydown-ENTER', advance);
    this.input.keyboard!.on('keydown-SPACE', advance);
    this.input.on('pointerdown', advance);
    this.input.keyboard!.on('keydown-ESC', () => this.finish());

    styledText(this, GAME_WIDTH - 90, GAME_HEIGHT - 26, 'ESC: skip ▶', { size: 15, color: '#8893b8' }).setOrigin(0.5);
  }

  private next() {
    if (this.busy) return;
    this.index++;
    if (this.index >= STORY.length) { this.finish(); return; }
    sfx.ui();
    this.showSlide();
  }

  private finish() {
    sfx.select();
    this.scene.start('CharacterSelect');
  }

  private showSlide() {
    this.busy = true;
    const s = STORY[this.index];
    this.cameras.main.setBackgroundColor(MOOD_BG[s.mood]);
    this.layer.removeAll(true);
    const cx = GAME_WIDTH / 2;
    const accent = MOOD_ACCENT[s.mood];

    // mood strip
    const strip = this.add.rectangle(cx, 70, GAME_WIDTH, 4, Phaser.Display.Color.HexStringToColor(accent).color, 0.8);
    this.layer.add(strip);

    const title = styledText(this, cx, 120, s.title, { size: 34, color: accent, bold: true, stroke: 5 });
    this.layer.add(title);

    let y = 210;
    const lineObjs: Phaser.GameObjects.Text[] = [];
    for (const line of s.lines) {
      const t = styledText(this, cx, y, line, { size: 24, color: '#eef2ff', stroke: 3 });
      t.setAlpha(0);
      this.layer.add(t);
      lineObjs.push(t);
      y += 42;
    }

    // staggered reveal
    lineObjs.forEach((t, i) => this.tweens.add({ targets: t, alpha: 1, y: t.y - 8, delay: i * 260, duration: 320 }));

    if (s.speech) {
      const boxY = 400;
      const accInt = Phaser.Display.Color.HexStringToColor(accent).color;
      const bx = cx + 60;
      const box = this.add.rectangle(bx, boxY, 600, 96, 0x000000, 0.6).setStrokeStyle(2, accInt, 0.85);
      const sp = styledText(this, bx, boxY - 24, s.speaker ?? '', { size: 18, color: accent, bold: true });
      const sentence = styledText(this, bx, boxY + 12, s.speech, { size: 22, color: '#ffffff' });
      box.setAlpha(0); sp.setAlpha(0); sentence.setAlpha(0);
      this.layer.add([box, sp, sentence]);
      const delay = lineObjs.length * 260 + 120;
      this.tweens.add({ targets: [box, sp, sentence], alpha: 1, delay, duration: 300 });

      // speaker portrait beside the dialogue box
      const pid = SPEAKER_ID[(s.speaker ?? '').toUpperCase()];
      if (pid && this.textures.exists(`portrait_${pid}`)) {
        const px = 150;
        const portrait = this.add.image(px, boxY, `portrait_${pid}`).setDisplaySize(128, 128);
        const frame = this.add.rectangle(px, boxY, 132, 132, 0, 0).setStrokeStyle(3, accInt, 0.95);
        portrait.setAlpha(0); frame.setAlpha(0);
        this.layer.add([portrait, frame]);
        this.tweens.add({ targets: [portrait, frame], alpha: 1, x: { from: px - 40, to: px }, delay, duration: 320, ease: 'Back.out' });
        this.tweens.add({ targets: [portrait, frame], y: boxY - 6, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    }

    const prompt = styledText(this, cx, GAME_HEIGHT - 50, '▶  ENTER / CLICK', { size: 18, color: '#cfd6f5' });
    this.tweens.add({ targets: prompt, alpha: { from: 1, to: 0.3 }, duration: 600, yoyo: true, repeat: -1 });
    this.layer.add(prompt);

    this.time.delayedCall(300, () => { this.busy = false; });
  }
}
