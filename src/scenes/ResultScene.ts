import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { getCharacter } from '../data/characters';
import { styledText, makeButton, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class ResultScene extends Phaser.Scene {
  private result: 'win' | 'lose' | 'draw' = 'win';
  private playerId = 'jack';
  private cpuId = 'mike';
  private stageId = 'school';

  constructor() { super('Result'); }

  init(data: { result: 'win' | 'lose' | 'draw'; playerId: string; cpuId: string; stageId: string }) {
    this.result = data.result ?? 'win';
    this.playerId = data.playerId ?? 'jack';
    this.cpuId = data.cpuId ?? 'mike';
    this.stageId = data.stageId ?? 'school';
  }

  create() {
    const cx = GAME_WIDTH / 2;
    this.cameras.main.setBackgroundColor(this.result === 'win' ? '#150d05' : '#05101a');
    audio.playBgm(this.result === 'win' ? 'bgm_victory' : 'bgm_menu');
    arcadeFrame(this, this.result === 'win' ? 0xffb13b : 0x4fd6ff);

    const p = getCharacter(this.playerId);
    const c = getCharacter(this.cpuId);
    const winnerDef = this.result === 'win' ? p : this.result === 'lose' ? c : p;

    this.add.image(cx, 200, `portrait_${winnerDef.id}`).setDisplaySize(180, 180).setDepth(2);

    const titleText = this.result === 'win' ? 'YOU WIN!' : this.result === 'lose' ? 'YOU LOSE' : 'DRAW';
    const titleColor = this.result === 'win' ? '#ffd23b' : this.result === 'lose' ? '#7ad8ff' : '#ffffff';
    const banner = styledText(this, cx, 330, titleText, { size: 60, color: titleColor, stroke: 8, font: '"Bungee", sans-serif' });
    banner.setScale(0.4);
    this.tweens.add({ targets: banner, scale: 1, duration: 300, ease: 'Back.out' });

    const flavour = this.result === 'win'
      ? `${p.name} pushes back the syndicate!`
      : this.result === 'lose'
        ? `${c.name} tightens the grip on the market…`
        : 'Neither side yields. The fight for the courts goes on.';
    styledText(this, cx, 380, flavour, { size: 18, color: '#cfd6f5' });

    this.result === 'win' ? sfx.win() : this.result === 'lose' ? sfx.lose() : sfx.ui();

    // buttons
    const rematch = makeButton(this, cx - 230, 460, 200, 56, 'REMATCH (R)', 0xffb13b)
      .onClick(() => this.go('Fight', { playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    const select = makeButton(this, cx, 460, 200, 56, 'NEW FIGHTER (C)', 0x4fd6ff)
      .onClick(() => this.go('CharacterSelect'));
    const title = makeButton(this, cx + 230, 460, 200, 56, 'TITLE (T)', 0xffffff)
      .onClick(() => this.go('Title'));
    void rematch; void select; void title;

    const kb = this.input.keyboard!;
    kb.on('keydown-R', () => this.go('Fight', { playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    kb.on('keydown-ENTER', () => this.go('Fight', { playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId }));
    kb.on('keydown-C', () => this.go('CharacterSelect'));
    kb.on('keydown-T', () => this.go('Title'));
    kb.on('keydown-ESC', () => this.go('Title'));
  }

  private go(scene: string, data?: object) {
    sfx.select();
    this.scene.start(scene, data);
  }
}
