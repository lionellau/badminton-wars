import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { styledText, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    const cx = GAME_WIDTH / 2;
    this.cameras.main.setBackgroundColor('#0a0612');
    audio.playBgm('bgm_menu');

    // backdrop gradient bands
    const g = this.add.graphics();
    for (let i = 0; i < 30; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.IntegerToColor(0x2a1040),
        Phaser.Display.Color.IntegerToColor(0x07070d), 30, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), 1);
      g.fillRect(0, (GAME_HEIGHT * i) / 30, GAME_WIDTH, GAME_HEIGHT / 30 + 1);
    }
    arcadeFrame(this, 0xffb13b);

    // warm vs cold splash
    this.add.rectangle(cx - 240, 150, 360, 6, 0xff8a2b).setAngle(-8);
    this.add.rectangle(cx + 240, 150, 360, 6, 0x4fd6ff).setAngle(8);

    const t1 = styledText(this, cx, 128, 'SMASH LEGENDS', { size: 56, color: '#ffd76a', stroke: 7, strokeColor: '#5a1d00', font: '"Bungee", sans-serif' });
    styledText(this, cx, 184, 'HONG KONG BADMINTON WARS', { size: 20, color: '#9fe8ff', bold: true, stroke: 4 });
    this.tweens.add({ targets: t1, scale: { from: 0.96, to: 1.04 }, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    styledText(this, cx, 250, '🏸', { size: 50 });

    const prompt = styledText(this, cx, 330, 'PRESS  ENTER  /  CLICK  TO  START', { size: 26, color: '#ffffff', bold: true, stroke: 4 });
    this.tweens.add({ targets: prompt, alpha: { from: 1, to: 0.25 }, duration: 700, yoyo: true, repeat: -1 });

    // controls panel
    const panel = this.add.rectangle(cx, 430, 760, 120, 0x0c0814, 0.8).setStrokeStyle(2, 0xffb13b, 0.5);
    styledText(this, cx, 392, 'CONTROLS', { size: 18, color: '#ffd76a', bold: true });
    styledText(this, cx, 426,
      '←/→ Move    ↑ Jump    ↓ Crouch    L (hold) Guard',
      { size: 18, color: '#dfe6ff' });
    styledText(this, cx, 456,
      'J Light    K Heavy/Close    U Projectile    I Special (needs meter)',
      { size: 18, color: '#dfe6ff' });

    styledText(this, cx, 510, 'M: mute   ·   free CC0 / CC-BY assets — see ATTRIBUTION   ·   prototype', { size: 13, color: '#7d88a8' });

    const start = () => { sfx.unlock(); sfx.select(); this.scene.start('Story'); };
    this.input.keyboard!.once('keydown-ENTER', start);
    this.input.keyboard!.once('keydown-SPACE', start);
    this.input.once('pointerdown', start);
    this.input.keyboard!.on('keydown-M', () => sfx.toggleMute());
  }
}
