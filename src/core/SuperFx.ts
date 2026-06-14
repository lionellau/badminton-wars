import Phaser from 'phaser';
import type { Fighter } from './Fighter';

const MATH = ['∑', 'π', '√', '∞', '×', '=', 'x²', 'Δ', '%', '÷', 'a²+b²', '42'];

export class SuperFx {
  /** The "I" super move — a unique big effect per character. */
  static playSuper(scene: Phaser.Scene, caster: Fighter, opponent: Fighter) {
    const id = caster.def.id;
    const dir = caster.facing;
    const acc = caster.def.palette.accent;
    const tx = opponent.x, ty = opponent.centerY;
    scene.cameras.main.shake(300, 0.013);

    if (id === 'tat') { SuperFx.maths(scene, tx, ty); return; }

    const key = `super_${id}`;
    if (scene.textures.exists(key)) {
      const big = caster.def.signature ? 2.3 : 1.8;
      const s = scene.add.image(caster.x + dir * 40, caster.centerY, key).setDepth(26).setScale(0.25).setFlipX(dir < 0);
      scene.tweens.add({ targets: s, x: tx, y: ty, scale: big, duration: 430, ease: 'Cubic.easeOut' });
      if (id === 'jack' || id === 'mike' || id === 'wong' || id === 'coco') {
        scene.tweens.add({ targets: s, angle: dir * 220, duration: 760 });
      }
      scene.tweens.add({ targets: s, alpha: 0, scale: big * 1.4, delay: 540, duration: 300, onComplete: () => s.destroy() });
    }

    // impact burst at the opponent
    const e = scene.add.particles(tx, ty, 'orb', {
      emitting: false, lifespan: 520, speed: { min: 90, max: 320 },
      scale: { start: 1.3, end: 0 }, alpha: { start: 0.9, end: 0 }, tint: [0xffffff, acc], blendMode: 'ADD',
    }).setDepth(25);
    scene.time.delayedCall(440, () => { e.explode(28, tx, ty); scene.time.delayedCall(700, () => e.destroy()); });

    if (id === 'victor') SuperFx.banner(scene, tx, ty - 74, '大磁場', '#8fd0ff');
  }

  private static maths(scene: Phaser.Scene, x: number, y: number) {
    for (let i = 0; i < 12; i++) {
      const sym = MATH[i % MATH.length];
      const t = scene.add.text(x + Phaser.Math.Between(-70, 70), y + Phaser.Math.Between(-10, 50), sym, {
        fontFamily: 'Trebuchet MS, sans-serif', fontSize: '30px', color: '#ffd76a', fontStyle: 'bold', stroke: '#5a3a00', strokeThickness: 4,
      }).setOrigin(0.5).setDepth(26).setAlpha(0);
      scene.tweens.add({ targets: t, y: t.y - 100, alpha: { from: 1, to: 0 }, duration: 950, delay: i * 55, onComplete: () => t.destroy() });
    }
    SuperFx.banner(scene, x, y - 74, 'E = mc²', '#ffd76a');
  }

  private static banner(scene: Phaser.Scene, x: number, y: number, str: string, color: string) {
    const t = scene.add.text(x, y, str, { fontFamily: '"Bungee", sans-serif', fontSize: '34px', color, stroke: '#000000', strokeThickness: 6 })
      .setOrigin(0.5).setDepth(27).setScale(0.4);
    scene.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.out' });
    scene.tweens.add({ targets: t, alpha: 0, delay: 720, duration: 300, onComplete: () => t.destroy() });
  }

  /** The "K" close skill — a funny weapon swing per character (Mike billows dark magic smoke). */
  static playWeapon(scene: Phaser.Scene, caster: Fighter) {
    const id = caster.def.id;
    const key = `wpn_${id}`;
    if (!scene.textures.exists(key)) return;
    const dir = caster.facing;
    const hx = caster.x + dir * (caster.scale * 9 + 16);
    const hy = caster.centerY + 6;

    if (id === 'mike') {
      const cloud = scene.add.image(hx, hy, key).setDepth(15).setScale(caster.scale * 0.45).setAlpha(0.95);
      scene.tweens.add({ targets: cloud, scale: caster.scale * 1.15, alpha: 0, x: hx + dir * 28, y: hy - 18, duration: 460, ease: 'Cubic.easeOut', onComplete: () => cloud.destroy() });
      const e = scene.add.particles(hx, hy, 'dust', {
        emitting: false, lifespan: 540,
        angle: dir > 0 ? { min: -70, max: 30 } : { min: 150, max: 250 },
        speed: { min: 30, max: 150 },
        scale: { start: 1.1, end: 0 }, alpha: { start: 0.72, end: 0 }, tint: [0x241a3a, 0x8a4fff, 0x9be8ff],
      }).setDepth(15);
      e.explode(16, hx, hy);
      scene.time.delayedCall(640, () => e.destroy());
      return;
    }

    const s = scene.add.image(hx, hy, key).setDepth(15).setFlipX(dir < 0).setScale(caster.scale * 0.5);
    s.setAngle(dir > 0 ? -55 : 55);
    scene.tweens.add({ targets: s, angle: dir > 0 ? 65 : -65, duration: 220, ease: 'Cubic.easeIn' });
    scene.tweens.add({ targets: s, alpha: 0, delay: 250, duration: 170, onComplete: () => s.destroy() });
  }
}
