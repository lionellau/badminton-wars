import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { CHARACTERS, getCharacter } from '../data/characters';
import { styledText, arcadeFrame } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';
import type { CharacterDef } from '../types';

const HEROES = CHARACTERS.filter((c) => c.side === 'hero');
const VILLAINS = CHARACTERS.filter((c) => c.side === 'villain');
const ORDER: CharacterDef[] = [...HEROES, ...VILLAINS]; // 0-4 heroes, 5-9 villains
const COLS = 5;

export class CharacterSelectScene extends Phaser.Scene {
  private cursor = 0;
  private cells: Phaser.GameObjects.Container[] = [];
  private infoName!: Phaser.GameObjects.Text;
  private infoTitle!: Phaser.GameObjects.Text;
  private infoBio!: Phaser.GameObjects.Text;
  private infoQuote!: Phaser.GameObjects.Text;
  private infoMoves!: Phaser.GameObjects.Text;

  constructor() { super('CharacterSelect'); }

  create() {
    this.cursor = 0;
    this.cells = [];
    this.cameras.main.setBackgroundColor('#0a0812');
    audio.playBgm('bgm_select');
    arcadeFrame(this, 0xffffff);

    styledText(this, GAME_WIDTH / 2, 40, 'SELECT YOUR FIGHTER', { size: 30, color: '#ffffff', stroke: 5, font: '"Bungee", sans-serif' });
    styledText(this, GAME_WIDTH / 2, 72, '←/→ ↑/↓ choose   ·   ENTER confirm', { size: 15, color: '#9aa6cc' });

    styledText(this, 70, 72, 'HEROES', { size: 15, color: '#ffc04d', bold: true }).setOrigin(0, 0.5);
    styledText(this, 70, 232, 'SYNDICATE', { size: 15, color: '#7ad8ff', bold: true }).setOrigin(0, 0.5);

    const xs = [156, 324, 492, 660, 828];
    const rowY = [150, 300];
    ORDER.forEach((c, i) => {
      const x = xs[i % COLS];
      const y = rowY[Math.floor(i / COLS)];
      const cell = this.makeCell(c, x, y);
      this.cells.push(cell);
    });

    // info panel
    const panY = 460;
    this.add.rectangle(GAME_WIDTH / 2, panY, GAME_WIDTH - 60, 146, 0x05040a, 0.85).setStrokeStyle(2, 0xffffff, 0.3);
    this.infoName = styledText(this, 60, panY - 56, '', { size: 26, color: '#fff', bold: true }).setOrigin(0, 0.5);
    this.infoTitle = styledText(this, 60, panY - 30, '', { size: 16, color: '#ffd76a' }).setOrigin(0, 0.5);
    this.infoBio = this.add.text(60, panY - 12, '', { fontFamily: 'Trebuchet MS', fontSize: '15px', color: '#cfd6f5', wordWrap: { width: 540 } });
    this.infoQuote = styledText(this, 60, panY + 48, '', { size: 16, color: '#aef0ff' }).setOrigin(0, 0.5);
    this.infoMoves = this.add.text(GAME_WIDTH - 70, panY - 58, '', { fontFamily: 'Trebuchet MS', fontSize: '14px', color: '#dfe6ff', align: 'right' }).setOrigin(1, 0);

    this.refresh();

    const kb = this.input.keyboard!;
    kb.on('keydown-LEFT', () => this.move(-1));
    kb.on('keydown-RIGHT', () => this.move(1));
    kb.on('keydown-A', () => this.move(-1));
    kb.on('keydown-D', () => this.move(1));
    kb.on('keydown-UP', () => this.moveRow(-1));
    kb.on('keydown-DOWN', () => this.moveRow(1));
    kb.on('keydown-W', () => this.moveRow(-1));
    kb.on('keydown-S', () => this.moveRow(1));
    kb.on('keydown-ENTER', () => this.confirm());
    kb.on('keydown-SPACE', () => this.confirm());
    kb.on('keydown-ESC', () => this.scene.start('Title'));
  }

  private makeCell(c: CharacterDef, x: number, y: number) {
    const img = this.add.image(0, 0, `portrait_${c.id}`).setDisplaySize(104, 104);
    const frameCol = c.frameColor ?? c.palette.accent;
    const border = this.add.rectangle(0, 0, 110, 110, 0x000000, 0).setStrokeStyle(3, frameCol, 0.5);
    const name = styledText(this, 0, 60, c.name, { size: 13, color: '#e8ecff', bold: true });
    const cont = this.add.container(x, y, [img, border, name]).setSize(110, 110);
    cont.setData('accent', frameCol);
    cont.setInteractive(new Phaser.Geom.Rectangle(-55, -55, 110, 110), Phaser.Geom.Rectangle.Contains);
    const idx = ORDER.indexOf(c);
    cont.on('pointerover', () => { if (this.cursor !== idx) { this.cursor = idx; sfx.hover(); this.refresh(); } });
    cont.on('pointerdown', () => { this.cursor = idx; this.confirm(); });
    return cont;
  }

  private move(d: number) {
    const row = Math.floor(this.cursor / COLS);
    let col = (this.cursor % COLS) + d;
    col = Phaser.Math.Wrap(col, 0, COLS);
    this.cursor = row * COLS + col;
    sfx.hover();
    this.refresh();
  }

  private moveRow(d: number) {
    this.cursor = Phaser.Math.Wrap(this.cursor + d * COLS, 0, ORDER.length);
    sfx.hover();
    this.refresh();
  }

  private refresh() {
    this.cells.forEach((cell, i) => {
      const sel = i === this.cursor;
      const border = cell.list[1] as Phaser.GameObjects.Rectangle;
      const accent = cell.getData('accent') as number;
      border.setStrokeStyle(sel ? 5 : 3, accent, sel ? 1 : 0.45);
      this.tweens.add({ targets: cell, scale: sel ? 1.08 : 1, duration: 110 });
      cell.setDepth(sel ? 5 : 1);
    });
    const c = ORDER[this.cursor];
    this.infoName.setText(c.name).setColor(c.side === 'hero' ? '#ffc04d' : '#7ad8ff');
    this.infoTitle.setText(`${c.title}  ·  ${c.archetype}`);
    this.infoBio.setText(c.bio);
    this.infoQuote.setText(c.quote);
    this.infoMoves.setText([
      `VFX: ${c.vfxTheme}`,
      `Light: ${c.light.name}`,
      `Heavy: ${c.heavy.name}`,
      `Projectile: ${c.projectile.name}`,
      `Special: ${c.special.name}`,
    ].join('\n'));
  }

  private confirm() {
    const player = ORDER[this.cursor];
    sfx.select();
    this.scene.start('ModeSelect', { playerId: player.id });
  }
}
