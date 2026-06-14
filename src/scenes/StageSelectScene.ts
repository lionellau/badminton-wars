import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { STAGES } from '../data/stages';
import { getCharacter } from '../data/characters';
import { styledText, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class StageSelectScene extends Phaser.Scene {
  private cursor = 0;
  private cards: Phaser.GameObjects.Container[] = [];
  private playerId = 'jack';
  private cpuId = 'mike';
  private subtitle!: Phaser.GameObjects.Text;

  constructor() { super('StageSelect'); }

  init(data: { playerId: string; cpuId: string }) {
    this.playerId = data.playerId ?? 'jack';
    this.cpuId = data.cpuId ?? 'mike';
  }

  create() {
    this.cursor = 0;
    this.cards = [];
    this.cameras.main.setBackgroundColor('#0a0812');
    audio.playBgm('bgm_select');
    arcadeFrame(this, 0xffffff);

    const p = getCharacter(this.playerId);
    const c = getCharacter(this.cpuId);

    // matchup banner
    this.add.image(GAME_WIDTH / 2 - 200, 70, `portrait_${p.id}`).setDisplaySize(80, 80);
    this.add.image(GAME_WIDTH / 2 + 200, 70, `portrait_${c.id}`).setDisplaySize(80, 80).setFlipX(true);
    styledText(this, GAME_WIDTH / 2 - 200, 122, p.name, { size: 15, color: '#ffc04d', bold: true });
    styledText(this, GAME_WIDTH / 2 + 200, 122, c.name, { size: 15, color: '#7ad8ff', bold: true });
    styledText(this, GAME_WIDTH / 2, 70, 'VS', { size: 40, color: '#ffffff', stroke: 5, font: '"Bungee", sans-serif' });

    styledText(this, GAME_WIDTH / 2, 175, 'SELECT STAGE', { size: 28, color: '#ffffff', stroke: 5, font: '"Bungee", sans-serif' });
    styledText(this, GAME_WIDTH / 2, 205, '←/→ choose   ·   ENTER fight!', { size: 15, color: '#9aa6cc' });

    const xs = [150, 330, 510, 690, 870];
    STAGES.forEach((s, i) => {
      const thumb = this.add.image(0, 0, `bg_${s.id}`).setDisplaySize(160, 90);
      const border = this.add.rectangle(0, 0, 166, 96, 0, 0).setStrokeStyle(3, s.accent, 0.5);
      const label = styledText(this, 0, 64, s.hidden ? `★ ${s.name}` : s.name, { size: 13, color: '#e8ecff', bold: true });
      const cont = this.add.container(xs[i], 290, [thumb, border, label]).setSize(166, 96);
      cont.setData('accent', s.accent);
      cont.setInteractive(new Phaser.Geom.Rectangle(-83, -48, 166, 96), Phaser.Geom.Rectangle.Contains);
      cont.on('pointerover', () => { if (this.cursor !== i) { this.cursor = i; sfx.hover(); this.refresh(); } });
      cont.on('pointerdown', () => { this.cursor = i; this.confirm(); });
      this.cards.push(cont);
    });

    this.subtitle = styledText(this, GAME_WIDTH / 2, 400, '', { size: 18, color: '#cfd6f5' });
    this.refresh();

    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => this.move(-1));
    kb.on('keydown-RIGHT', () => this.move(1));
    kb.on('keydown-A', () => this.move(-1));
    kb.on('keydown-D', () => this.move(1));
    kb.on('keydown-ENTER', () => this.confirm());
    kb.on('keydown-SPACE', () => this.confirm());
    kb.on('keydown-ESC', () => this.scene.start('CharacterSelect'));
  }

  private move(d: number) {
    this.cursor = Phaser.Math.Wrap(this.cursor + d, 0, STAGES.length);
    sfx.hover();
    this.refresh();
  }

  private refresh() {
    this.cards.forEach((card, i) => {
      const sel = i === this.cursor;
      const border = card.list[1] as Phaser.GameObjects.Rectangle;
      const accent = card.getData('accent') as number;
      border.setStrokeStyle(sel ? 5 : 3, accent, sel ? 1 : 0.45);
      this.tweens.add({ targets: card, scale: sel ? 1.1 : 1, duration: 110 });
      card.setDepth(sel ? 5 : 1);
    });
    this.subtitle.setText(STAGES[this.cursor].subtitle);
  }

  private confirm() {
    sfx.select();
    this.scene.start('Fight', { playerId: this.playerId, cpuId: this.cpuId, stageId: STAGES[this.cursor].id });
  }
}
