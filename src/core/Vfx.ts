import Phaser from 'phaser';

export class Vfx {
  static hitSpark(scene: Phaser.Scene, x: number, y: number, color: number, big = false) {
    const n = big ? 26 : 14;
    const e = scene.add.particles(x, y, 'spark', {
      emitting: false,
      lifespan: big ? 480 : 320,
      speed: { min: 120, max: big ? 460 : 300 },
      scale: { start: big ? 1.3 : 0.8, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: [0xffffff, color],
      blendMode: 'ADD',
    });
    e.setDepth(20);
    e.explode(n, x, y);
    scene.time.delayedCall(600, () => e.destroy());

    // impact ring
    const ring = scene.add.image(x, y, 'ring').setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(20);
    ring.setScale(0.2);
    scene.tweens.add({ targets: ring, scale: big ? 2.6 : 1.6, alpha: 0, duration: big ? 360 : 240, onComplete: () => ring.destroy() });

    // white flash core
    const flash = scene.add.image(x, y, 'orb').setBlendMode(Phaser.BlendModes.ADD).setDepth(21).setScale(big ? 2 : 1.2);
    scene.tweens.add({ targets: flash, alpha: 0, scale: 0.2, duration: 160, onComplete: () => flash.destroy() });
  }

  static blockSpark(scene: Phaser.Scene, x: number, y: number, color: number) {
    const e = scene.add.particles(x, y, 'spark', {
      emitting: false,
      lifespan: 240,
      speed: { min: 80, max: 200 },
      scale: { start: 0.6, end: 0 },
      tint: [0xffffff, 0x9fd0ff],
      blendMode: 'ADD',
    });
    e.setDepth(20);
    e.explode(8, x, y);
    scene.time.delayedCall(400, () => e.destroy());
    const ring = scene.add.image(x, y, 'ring').setTint(0xcfe8ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(20).setScale(0.2);
    scene.tweens.add({ targets: ring, scale: 1.1, alpha: 0, duration: 200, onComplete: () => ring.destroy() });
  }

  static dust(scene: Phaser.Scene, x: number, y: number) {
    const e = scene.add.particles(x, y, 'dust', {
      emitting: false,
      lifespan: 360,
      speedX: { min: -40, max: 40 },
      speedY: { min: -50, max: -10 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.5, end: 0 },
      tint: 0xcfc2a8,
    });
    e.setDepth(6);
    e.explode(5, x, y);
    scene.time.delayedCall(420, () => e.destroy());
  }

  static castGlow(scene: Phaser.Scene, x: number, y: number, color: number, big: boolean) {
    const ring = scene.add.image(x, y, 'ring').setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(9).setScale(0.3);
    scene.tweens.add({ targets: ring, scale: big ? 4 : 2.2, alpha: 0, duration: big ? 520 : 320, onComplete: () => ring.destroy() });
    const e = scene.add.particles(x, y, 'orb', {
      emitting: false,
      lifespan: big ? 520 : 320,
      speed: { min: 40, max: big ? 260 : 160 },
      scale: { start: big ? 1.2 : 0.7, end: 0 },
      tint: color,
      blendMode: 'ADD',
    });
    e.setDepth(9);
    e.explode(big ? 24 : 12, x, y);
    scene.time.delayedCall(600, () => e.destroy());
  }

  /** Animated explosion impact (real CC0 sprite sheet), tinted warm/cold. */
  static impact(scene: Phaser.Scene, x: number, y: number, tint: number, scale = 1.8) {
    if (!scene.textures.exists('impact')) return;
    const s = scene.add.sprite(x, y, 'impact', 0).setDepth(22).setBlendMode(Phaser.BlendModes.ADD).setScale(scale);
    s.setTint(tint);
    s.play('impact');
    s.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => s.destroy());
  }

  static damageNumber(scene: Phaser.Scene, x: number, y: number, dmg: number, color: string) {
    const t = scene.add.text(x, y, `${dmg}`, {
      fontFamily: 'Trebuchet MS, sans-serif', fontSize: '26px', color, fontStyle: 'bold',
      stroke: '#000000', strokeThickness: 5,
    }).setOrigin(0.5).setDepth(30);
    scene.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }
}
