import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import { getCharacter, CHARACTERS } from '../data/characters';
import { styledText, makeButton, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

export class ModeSelectScene extends Phaser.Scene {
  private playerId = 'jack';
  constructor() { super('ModeSelect'); }
  init(data: { playerId: string }) { this.playerId = data.playerId ?? 'jack'; }

  create() {
    const cx = GAME_WIDTH / 2;
    this.cameras.main.setBackgroundColor('#0a0812');
    audio.playBgm('bgm_select');
    arcadeFrame(this, 0xffffff);

    const p = getCharacter(this.playerId);
    const warm = p.side === 'hero';
    this.add.image(cx, 150, `portrait_${p.id}`).setDisplaySize(120, 120);
    styledText(this, cx, 224, p.name.toUpperCase(), { size: 18, color: warm ? '#ffd76a' : '#9fe8ff', bold: true });
    styledText(this, cx, 56, 'CHOOSE A MODE', { size: 30, color: '#ffffff', stroke: 5, font: '"Bungee", sans-serif' });

    makeButton(this, cx, 300, 420, 60, 'ARCADE', 0xffb13b).onClick(() => this.arcade());
    styledText(this, cx, 340, 'Fight the whole syndicate, all the way to the boss', { size: 14, color: '#cfd6f5' });
    // Versus is the default option (highlighted, confirmed with Enter)
    makeButton(this, cx, 400, 420, 60, 'VERSUS', 0x4fd6ff).onClick(() => this.versus()).setFocus(true);
    styledText(this, cx, 440, 'Single quick match — pick your stage', { size: 14, color: '#cfd6f5' });

    styledText(this, cx, 500, 'V / ENTER  Versus      A  Arcade      Esc  Back', { size: 14, color: '#8893b8' });

    const kb = this.input.keyboard!;
    kb.on('keydown-A', () => this.arcade());
    kb.on('keydown-V', () => this.versus());
    kb.on('keydown-ENTER', () => this.versus()); // default = Versus
    kb.on('keydown-ESC', () => { sfx.ui(); this.scene.start('CharacterSelect'); });
  }

  private arcade() {
    sfx.select();
    const p = getCharacter(this.playerId);
    const opp = CHARACTERS.filter((c) => c.side !== p.side);
    const bossId = p.side === 'hero' ? 'mike' : 'jack';
    const ladder = [...opp.map((c) => c.id).filter((id) => id !== bossId), bossId];
    const stages = ['school', 'classroom', 'mtr', 'church', 'tower'];
    this.registry.set('arcadeLadder', ladder);
    this.registry.set('arcadeStages', stages);
    this.registry.set('arcadeIndex', 0);
    this.scene.start('Fight', { mode: 'arcade', playerId: this.playerId, cpuId: ladder[0], stageId: stages[0] });
  }

  private versus() {
    sfx.select();
    const p = getCharacter(this.playerId);
    const opp = CHARACTERS.filter((c) => c.side !== p.side);
    const cpu = Phaser.Utils.Array.GetRandom(opp) as { id: string };
    this.scene.start('StageSelect', { playerId: this.playerId, cpuId: cpu.id });
  }
}
