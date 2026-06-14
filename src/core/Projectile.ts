import Phaser from 'phaser';
import { GAME_WIDTH } from '../config';
import type { ProjectileDef } from '../types';
import type { Rect } from './Fighter';
import { projStyle, ProjStyle } from '../data/projectiles';

export class Projectile {
  scene: Phaser.Scene;
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  pdef: ProjectileDef;
  ownerIndex: number; // 0 = P1, 1 = P2 — only damages the other index
  life: number;
  alive = true;
  private emitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private baseY: number;
  private t = 0;
  private style: ProjStyle;

  constructor(scene: Phaser.Scene, x: number, y: number, dir: 1 | -1, pdef: ProjectileDef, ownerIndex: number, id: string, spreadDeg = 0) {
    this.scene = scene;
    this.pdef = pdef;
    this.ownerIndex = ownerIndex;
    this.life = pdef.lifespan;
    const st = projStyle(id);
    this.style = st;

    const ang = Phaser.Math.DegToRad(spreadDeg) * dir;
    this.vx = Math.cos(ang) * pdef.speed * dir;
    this.vy = Math.sin(ang) * pdef.speed;
    this.baseY = y;

    const tex = scene.textures.exists(`proj_${id}`) ? `proj_${id}` : 'shuttle';
    this.sprite = scene.add.image(x, y, tex);
    if (tex === 'shuttle') this.sprite.setTint(st.color);
    this.sprite.setFlipX(dir < 0);
    this.sprite.setScale((pdef.radius / 16) * st.scale);
    this.sprite.setDepth(8);
    // bubbles / toxic read better with normal blending; energy shots glow
    if (st.shape !== 'bubble' && st.shape !== 'toxic') this.sprite.setBlendMode(Phaser.BlendModes.ADD);

    this.emitter = scene.add.particles(0, 0, st.trailTex, {
      follow: this.sprite,
      speed: 0,
      lifespan: 220,
      scale: { start: (pdef.radius / 22) * st.scale, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: st.trailTint,
      blendMode: 'ADD',
      frequency: 24,
    });
    this.emitter.setDepth(7);
  }

  rect(): Rect {
    const r = this.pdef.radius;
    return { x: this.sprite.x - r, y: this.sprite.y - r, w: r * 2, h: r * 2 };
  }

  update(dt: number) {
    const s = dt / 1000;
    this.t += dt;
    this.sprite.x += this.vx * s;
    this.baseY += this.vy * s;
    this.sprite.y = this.baseY + (this.style.wobble ? Math.sin(this.t / 90) * this.style.wobble : 0);
    if (this.style.spin) this.sprite.rotation += this.style.spin * (this.vx >= 0 ? 1 : -1);
    this.life -= dt;
    if (this.life <= 0 || this.sprite.x < -40 || this.sprite.x > GAME_WIDTH + 40) this.alive = false;
  }

  destroy() {
    this.emitter?.stop();
    const e = this.emitter;
    this.scene.time.delayedCall(240, () => e?.destroy());
    this.sprite.destroy();
  }
}
