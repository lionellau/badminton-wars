import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { styledText } from '../core/UiKit';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';

/**
 * Plays the player-made ending animation on victory, then continues to `next`.
 * Always skippable (Enter / Esc / Space / click). Robust to autoplay blocks and
 * load failures (falls straight through to `next`).
 */
export class VictoryVideoScene extends Phaser.Scene {
  private next = 'Title';
  private nextData: object | undefined;
  private done = false;
  private video?: Phaser.GameObjects.Video;

  constructor() { super('VictoryVideo'); }

  init(data: { next?: string; nextData?: object }) {
    this.next = data.next ?? 'Title';
    this.nextData = data.nextData;
    this.done = false;
  }

  preload() {
    this.cameras.main.setBackgroundColor('#000000');
    if (!this.cache.video.exists('ending')) {
      this.load.video('ending', 'assets/video/ending.mp4');
    }
    styledText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2, '🏸 …', { size: 28, color: '#ffd76a' });
    this.load.on('loaderror', () => this.finish());
  }

  create() {
    this.cameras.main.setBackgroundColor('#000000');
    audio.stopBgm(150); // the animation has its own audio

    const cx = GAME_WIDTH / 2, cy = GAME_HEIGHT / 2;
    if (!this.cache.video.exists('ending')) { this.finish(); return; }

    const v = this.add.video(cx, cy, 'ending').setDepth(0);
    this.video = v;
    const fit = () => {
      const w = v.width, h = v.height;
      if (!w || !h) return;
      const s = Math.min(GAME_WIDTH / w, GAME_HEIGHT / h);
      v.setDisplaySize(w * s, h * s);
    };
    v.on('play', fit);
    v.on('created', fit);
    v.on('complete', () => this.finish());
    v.on('error', () => this.finish());
    v.play(false);
    fit();

    // skip UI
    styledText(this, cx, GAME_HEIGHT - 26, 'ENTER / ESC / CLICK  to skip', { size: 14, color: '#cfd6f5', stroke: 3 }).setDepth(5);
    styledText(this, GAME_WIDTH - 84, 30, 'SKIP ▶', { size: 18, color: '#ffd76a', bold: true, stroke: 4 }).setDepth(5);

    const kb = this.input.keyboard!;
    kb.on('keydown-ENTER', () => this.finish());
    kb.on('keydown-ESC', () => this.finish());
    kb.on('keydown-SPACE', () => this.finish());
    this.input.on('pointerdown', () => this.finish());

    // hard safety: never soft-lock even if the video can't autoplay
    this.time.delayedCall(50_000, () => this.finish());
  }

  private finish() {
    if (this.done) return;
    this.done = true;
    sfx.select();
    try { this.video?.stop(); } catch { /* */ }
    this.scene.start(this.next, this.nextData);
  }
}
