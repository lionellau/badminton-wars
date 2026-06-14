import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { getCharacter } from '../data/characters';
import { styledText, makeButton, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class GameOverScene extends Phaser.Scene {
  private playerId = 'jack';
  private cpuId = 'mike';
  private stageId = 'school';
  constructor() { super('GameOver'); }
  init(data: { playerId: string; cpuId: string; stageId: string }) {
    this.playerId = data.playerId ?? 'jack';
    this.cpuId = data.cpuId ?? 'mike';
    this.stageId = data.stageId ?? 'school';
  }

  create() {
    const cx = GAME_WIDTH / 2;
    this.cameras.main.setBackgroundColor('#08060c');
    audio.playBgm('bgm_menu');
    sfx.lose();
    arcadeFrame(this, 0x7a5cff);

    const cpu = getCharacter(this.cpuId);
    this.add.image(cx, 180, `portrait_${cpu.id}`).setDisplaySize(150, 150).setDepth(2);

    const banner = styledText(this, cx, 310, 'GAME OVER', { size: 64, color: '#ff4d4d', stroke: 8, font: '"Bungee", sans-serif' });
    banner.setScale(0.4);
    this.tweens.add({ targets: banner, scale: 1, duration: 320, ease: 'Back.out' });
    styledText(this, cx, 360, `${cpu.name} stopped your run.`, { size: 18, color: '#cfd6f5' });

    makeButton(this, cx - 130, 440, 220, 56, 'RETRY (R)', 0xffb13b)
      .onClick(() => this.go('Fight', { mode: 'arcade', playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    makeButton(this, cx + 130, 440, 220, 56, 'TITLE (T)', 0xffffff).onClick(() => this.go('Title'));

    const kb = this.input.keyboard!;
    kb.on('keydown-R', () => this.go('Fight', { mode: 'arcade', playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    kb.on('keydown-ENTER', () => this.go('Fight', { mode: 'arcade', playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    kb.on('keydown-T', () => this.go('Title'));
    kb.on('keydown-ESC', () => this.go('Title'));
    void GAME_HEIGHT;
  }

  private go(scene: string, data?: object) { sfx.select(); this.scene.start(scene, data); }
}
