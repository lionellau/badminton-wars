import Phaser from 'phaser';
import { SPECIAL_COST } from '../config';
import { blankIntent, Intent } from './InputManager';
import type { Fighter } from './Fighter';

/**
 * Simple, readable finite-state CPU. Produces the same Intent struct the
 * keyboard does, so it flows through the exact same Fighter move pipeline.
 * difficulty: 0 (easy) .. 1 (hard) — scales reaction speed & aggression.
 */
export class AIController {
  intent: Intent = blankIntent();
  private think = 0;
  private moveDir = 0;       // -1 / 0 / 1 held between decisions
  private holdGuard = false;
  private jumpQueued = false;

  constructor(private self: Fighter, private foe: Fighter, public difficulty = 0.6) {}

  update(dt: number) {
    // one-shot inputs are cleared every frame; held inputs persist via fields
    const it = this.intent;
    it.light = it.heavy = it.projectile = it.special = it.up = false;
    it.left = it.right = it.down = false;
    it.guard = false;

    if (!this.self.alive || !this.foe.alive) { return it; }

    const dist = Math.abs(this.self.x - this.foe.x);
    const towardRight = this.foe.x > this.self.x;

    // --- reactive guard (checked every frame) ---
    if (this.foe.isAttacking() && dist < 150) {
      const reflex = 0.12 + this.difficulty * 0.5;
      if (Math.random() < reflex) this.holdGuard = true;
    }

    this.think -= dt;
    if (this.think > 0) {
      // keep holding prior movement / guard between decisions
      it.guard = this.holdGuard;
      if (!this.holdGuard) {
        if (this.moveDir < 0) it.left = true;
        if (this.moveDir > 0) it.right = true;
      }
      if (this.jumpQueued) { it.up = true; this.jumpQueued = false; }
      return it;
    }

    // --- new decision ---
    this.think = Phaser.Math.Between(130, 340) * (1.5 - this.difficulty);
    this.holdGuard = false;
    this.moveDir = 0;

    const meterReady = this.self.meter >= SPECIAL_COST;

    if (dist > 340) {
      // FAR: zone with projectiles or close the gap
      if (Math.random() < 0.45) it.projectile = true;
      else this.moveDir = towardRight ? 1 : -1;
    } else if (dist > 140) {
      // MID: approach, occasional projectile / jump-in
      const r = Math.random();
      if (r < 0.18) it.projectile = true;
      else if (r < 0.30 && this.difficulty > 0.4) this.jumpQueued = true;
      else this.moveDir = towardRight ? 1 : -1;
    } else {
      // CLOSE: commit to offense (with some defense mixed in)
      const r = Math.random();
      if (meterReady && r < 0.25) it.special = true;
      else if (r < 0.55) it.heavy = true;
      else if (r < 0.80) it.light = true;
      else if (r < 0.90) this.holdGuard = true;
      else this.moveDir = towardRight ? -1 : 1; // back off / spacing
    }

    // apply held outputs immediately this frame
    it.guard = this.holdGuard;
    if (!this.holdGuard) {
      if (this.moveDir < 0) it.left = true;
      if (this.moveDir > 0) it.right = true;
    }
    if (this.jumpQueued) { it.up = true; this.jumpQueued = false; }
    return it;
  }
}
