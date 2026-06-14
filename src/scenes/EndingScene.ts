import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { getCharacter } from '../data/characters';
import { styledText, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class EndingScene extends Phaser.Scene {
  private playerId = 'jack';
  constructor() { super('Ending'); }
  init(data: { playerId: string }) { this.playerId = data.playerId ?? 'jack'; }

  create() {
    const cx = GAME_WIDTH / 2;
    const p = getCharacter(this.playerId);
    const hero = p.side === 'hero';
    this.cameras.main.setBackgroundColor(hero ? '#160d04' : '#06121f');
    audio.playBgm('bgm_victory');
    sfx.win();
    arcadeFrame(this, hero ? 0xffb13b : 0x9fe8ff);

    // celebratory rays + sparks
    const acc = p.palette.accent;
    const g = this.add.graphics().setDepth(0);
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; g.lineStyle(4, acc, 0.10); g.lineBetween(cx, 180, cx + Math.cos(a) * 700, 180 + Math.sin(a) * 700); }
    this.add.particles(cx, 0, 'spark', { x: { min: 0, max: GAME_WIDTH }, y: -10, lifespan: 2600, speedY: { min: 40, max: 90 }, scale: { start: 0.5, end: 0 }, alpha: { start: 0.7, end: 0 }, tint: [0xffffff, acc], blendMode: 'ADD', frequency: 180 }).setDepth(1);

    this.add.image(cx, 180, `portrait_${p.id}`).setDisplaySize(190, 190).setDepth(2);

    const banner = styledText(this, cx, 330, 'VICTORY!', { size: 70, color: hero ? '#ffd23b' : '#9fe8ff', stroke: 8, font: '"Bungee", sans-serif' }).setDepth(3);
    banner.setScale(0.4);
    this.tweens.add({ targets: banner, scale: 1, duration: 320, ease: 'Back.out' });

    const story = hero
      ? `Mike Ho's syndicate is shattered. Across Hong Kong the courts reopen — ${p.name} restored badminton freedom!`
      : `The resistance has fallen. ${p.name} now rules the city's entire badminton trade.`;
    this.add.text(cx, 392, story, { fontFamily: 'Trebuchet MS', fontSize: '18px', color: '#e8ecff', align: 'center', wordWrap: { width: 760 } }).setOrigin(0.5).setDepth(3);

    styledText(this, cx, 470, '★  THE END  ★', { size: 22, color: '#ffd76a', bold: true }).setDepth(3);
    const prompt = styledText(this, cx, GAME_HEIGHT - 40, 'ENTER / CLICK  —  Title', { size: 16, color: '#cfd6f5' }).setDepth(3);
    this.tweens.add({ targets: prompt, alpha: { from: 1, to: 0.3 }, duration: 700, yoyo: true, repeat: -1 });

    const go = () => { sfx.select(); this.scene.start('Title'); };
    this.input.keyboard!.once('keydown-ENTER', go);
    this.input.keyboard!.once('keydown-ESC', go);
    this.input.once('pointerdown', go);
  }
}
