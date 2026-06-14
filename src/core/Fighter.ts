import Phaser from 'phaser';
import { GROUND_Y, GRAVITY, MAX_METER, SPECIAL_COST, DAMAGE_SCALE } from '../config';
import type { CharacterDef, MoveDef, ProjectileDef } from '../types';
import type { Intent } from './InputManager';
import { sfx } from './Sfx';
import { audio } from '../systems/AudioSystem';

// LPC sprite metrics. Frames are 64x64; the character occupies the lower-centre.
// Hit/hurt geometry is derived per-fighter from its render scale (boss is bigger).
const DEFAULT_SCALE = 2.7;
const FEET_FY = 60;       // feet y within the 64px frame
const PBODY_W = 18;       // physics body, in FRAME px (auto-scaled by sprite scale)
const PBODY_H = 46;
const HALF_FW = 9;        // frame-space half body width
const TOP_FH = 46;        // frame-space feet -> head
const CEN_FH = 24.4;      // frame-space feet -> torso centre

export interface Rect { x: number; y: number; w: number; h: number }

export interface FighterHooks {
  spawnProjectile: (owner: Fighter, pdef: ProjectileDef, angleSpread?: number) => void;
  castFx: (owner: Fighter, big: boolean) => void;
  dust: (x: number, y: number) => void;
  superFx: (owner: Fighter) => void;   // big "I" super effect
  weaponFx: (owner: Fighter) => void;  // funny "K" close-skill weapon
}

type FState = 'idle' | 'walk' | 'crouch' | 'air' | 'attack' | 'block' | 'hurt' | 'ko';
type ActionKind = 'light' | 'heavy' | 'projectile' | 'special';
type Phase = 'startup' | 'active' | 'recovery';

interface Action {
  kind: ActionKind;
  move: MoveDef | null;
  pdef: ProjectileDef | null;
  phase: Phase;
  timer: number;
  hasHit: boolean;
  triggered: boolean;
}

export interface HitResult { blocked: boolean; ko: boolean; dmg: number }

export class Fighter {
  scene: Phaser.Scene;
  def: CharacterDef;
  sprite: Phaser.Physics.Arcade.Sprite;
  hooks: FighterHooks;

  facing: 1 | -1 = 1;
  hp: number;
  meter = 0;
  isCpu: boolean;
  readonly scale: number;
  private halfW: number;
  private bodyTop: number;
  private centerOff: number;

  private state: FState = 'idle';
  private action: Action | null = null;
  private hitstun = 0;     // ms
  private blockstun = 0;   // ms
  private walkTimer = 0;
  private walkFrame = 0;
  private dustTimer = 0;
  private wasGrounded = true;
  alive = true;

  constructor(scene: Phaser.Scene, def: CharacterDef, x: number, facing: 1 | -1, hooks: FighterHooks, isCpu: boolean) {
    this.scene = scene;
    this.def = def;
    this.hooks = hooks;
    this.isCpu = isCpu;
    this.hp = def.stats.maxHp;
    this.facing = facing;
    this.scale = def.scale ?? DEFAULT_SCALE;
    this.halfW = HALF_FW * this.scale;
    this.bodyTop = TOP_FH * this.scale;
    this.centerOff = CEN_FH * this.scale;

    this.sprite = scene.physics.add.sprite(x, GROUND_Y, `f_${def.id}`, 0);
    this.sprite.setScale(this.scale);
    this.sprite.setOrigin(0.5, FEET_FY / 64); // feet sit on sprite.y
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(PBODY_W, PBODY_H);
    body.setOffset((64 - PBODY_W) / 2, FEET_FY - PBODY_H);
    body.setCollideWorldBounds(true);
    body.setGravityY(GRAVITY);
    body.setMaxVelocity(900, 1600);
    (this.sprite as any).fighter = this;
    this.sprite.play(`${def.id}_idle`);
    this.setFacing(facing);
  }

  // ---------- geometry ----------
  get x() { return this.sprite.x; }
  get centerY() { return this.sprite.y - this.centerOff; }
  get grounded() { return (this.sprite.body as Phaser.Physics.Arcade.Body).blocked.down; }

  hurtbox(): Rect {
    const top = this.state === 'crouch' ? this.sprite.y - this.bodyTop * 0.6 : this.sprite.y - this.bodyTop;
    const h = this.sprite.y - top;
    return { x: this.sprite.x - this.halfW, y: top, w: this.halfW * 2, h };
  }

  activeHitbox(): { rect: Rect; move: MoveDef } | null {
    if (this.state !== 'attack' || !this.action || this.action.phase !== 'active') return null;
    if (this.action.hasHit || !this.action.move) return null;
    const m = this.action.move;
    const forwardEdge = this.sprite.x + this.facing * this.halfW;
    const x = this.facing > 0 ? forwardEdge + m.reach : forwardEdge - m.reach - m.range;
    const y = this.centerY + m.voffset - m.vsize / 2;
    return { rect: { x, y, w: m.range, h: m.vsize }, move: m };
  }

  markHitLanded() { if (this.action) this.action.hasHit = true; }

  // ---------- combat state ----------
  setFacing(dir: 1 | -1) {
    this.facing = dir;
    this.sprite.setFlipX(dir < 0);
  }

  isBusy() { return this.state === 'attack' || this.state === 'hurt' || this.state === 'ko'; }
  isActionable() { return this.alive && this.hitstun <= 0 && this.blockstun <= 0 && this.state !== 'attack' && this.state !== 'ko'; }
  isAttacking() { return this.state === 'attack' && !!this.action && this.action.phase !== 'recovery'; }
  get stateName(): FState { return this.state; }

  addMeter(v: number) { this.meter = Phaser.Math.Clamp(this.meter + v, 0, MAX_METER); }

  /** Called by the combat resolver when this fighter is struck. */
  receiveHit(m: { damage: number; knockback: number; knockup: number; hitstun: number; hitstop: number }, attackerX: number): HitResult {
    if (!this.alive) return { blocked: false, ko: false, dmg: 0 };
    const fromDir: 1 | -1 = attackerX < this.sprite.x ? 1 : -1; // push direction away from attacker
    const facingAttacker = (attackerX < this.sprite.x && this.facing < 0) || (attackerX > this.sprite.x && this.facing > 0);
    const blocking = this.state === 'block' && this.grounded && facingAttacker;

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    if (blocking) {
      const chip = Math.max(1, Math.round(m.damage * 0.12 * DAMAGE_SCALE));
      this.hp = Math.max(0, this.hp - chip);
      this.blockstun = Math.max(this.blockstun, m.hitstun * 0.5);
      body.setVelocityX(fromDir * Math.min(180, m.knockback * 0.4));
      this.addMeter(4);
      if (this.hp <= 0) return this.toKo(true, chip);
      return { blocked: true, ko: false, dmg: chip };
    }

    const dmg = Math.round(m.damage * DAMAGE_SCALE);
    this.hp = Math.max(0, this.hp - dmg);
    this.addMeter(Math.round(m.damage * 0.05));
    const w = this.def.stats.weight;
    body.setVelocityX((fromDir * m.knockback) / w);
    if (m.knockup > 0) body.setVelocityY(-m.knockup / w);
    if (this.hp <= 0) return this.toKo(false, dmg);
    this.state = 'hurt';
    this.hitstun = m.hitstun;
    this.cancelAction();
    this.setPose('hurt');
    return { blocked: false, ko: false, dmg };
  }

  private toKo(blocked: boolean, dmg: number): HitResult {
    this.alive = false;
    this.state = 'ko';
    this.cancelAction();
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX((this.sprite.x > 480 ? 1 : -1) * 120);
    this.setPose('ko');
    return { blocked, ko: true, dmg };
  }

  private cancelAction() { this.action = null; }

  // ---------- action start ----------
  private tryStart(kind: ActionKind): boolean {
    if (!this.isActionable() || !this.grounded) return false;
    let move: MoveDef | null = null;
    let pdef: ProjectileDef | null = null;
    if (kind === 'light') move = this.def.light;
    else if (kind === 'heavy') move = this.def.heavy;
    else if (kind === 'special') {
      if (this.meter < SPECIAL_COST) { sfx.ui(); return false; }
      this.meter -= SPECIAL_COST;
      move = this.def.special;
    } else if (kind === 'projectile') {
      pdef = this.def.projectile;
    }
    this.state = 'attack';
    (this.sprite.body as Phaser.Physics.Arcade.Body).setVelocityX(0);
    this.action = {
      kind, move, pdef, phase: 'startup',
      timer: kind === 'projectile' ? pdef!.startup : move!.startup,
      hasHit: false, triggered: false,
    };
    this.setPose(kind === 'light' ? 'light' : kind === 'heavy' ? 'heavy' : kind === 'projectile' ? 'cast' : 'special');
    return true;
  }

  // ---------- per-frame update ----------
  update(dt: number, intent: Intent, opponentX: number) {
    const ms = dt;
    if (this.hitstun > 0) this.hitstun -= ms;
    if (this.blockstun > 0) this.blockstun -= ms;

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;

    const gnd = this.grounded;
    if (gnd && !this.wasGrounded && this.alive) sfx.land();
    this.wasGrounded = gnd;

    if (this.state === 'ko') { this.setPose('ko'); return; }

    // recover from hurt once hitstun ends and grounded
    if (this.state === 'hurt' && this.hitstun <= 0) this.state = 'idle';

    // advance an in-progress action
    if (this.state === 'attack' && this.action) { this.stepAction(ms); return; }

    if (this.hitstun > 0 || this.blockstun > 0) return; // stunned, no input

    // face the opponent while free
    this.setFacing(opponentX < this.sprite.x ? -1 : 1);

    // ----- attacks (rooted) -----
    if (intent.special && this.tryStart('special')) return;
    if (intent.projectile && this.tryStart('projectile')) return;
    if (intent.heavy && this.tryStart('heavy')) return;
    if (intent.light && this.tryStart('light')) return;

    // ----- movement -----
    if (!this.grounded) {
      // air control
      const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
      body.setVelocityX(dir * this.def.stats.walkSpeed * 0.7);
      this.state = 'air';
      this.setPose('jump');
      return;
    }

    if (intent.up) {
      body.setVelocityY(-this.def.stats.jumpV);
      this.state = 'air';
      this.setPose('jump');
      sfx.jump();
      return;
    }

    if (intent.guard) {
      body.setVelocityX(0);
      this.state = 'block';
      this.setPose('block');
      return;
    }

    if (intent.down) {
      body.setVelocityX(0);
      this.state = 'crouch';
      this.setPose('crouch');
      return;
    }

    const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
    if (dir !== 0) {
      body.setVelocityX(dir * this.def.stats.walkSpeed);
      this.state = 'walk';
      this.stepWalk(ms);
      // kick up dust when changing direction along the ground
      this.dustTimer -= ms;
      if (this.dustTimer <= 0) { this.hooks.dust(this.sprite.x - this.facing * 14, this.sprite.y); this.dustTimer = 220; }
    } else {
      body.setVelocityX(0);
      this.state = 'idle';
      this.setPose('idle');
    }
  }

  private stepAction(ms: number) {
    const a = this.action!;
    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocityX(0);
    a.timer -= ms;
    if (a.timer > 0) return;

    if (a.phase === 'startup') {
      a.phase = 'active';
      if (a.kind === 'projectile') {
        this.hooks.spawnProjectile(this, a.pdef!);
        this.addMeter(a.pdef!.meterGain);
        this.hooks.castFx(this, false);
        sfx.projectile();
        a.timer = 110;
      } else if (a.kind === 'special') {
        this.hooks.castFx(this, true);
        sfx.special();
        audio.duck(700, 0.3); // dramatic dip of the BGM under the super
        this.hooks.superFx(this); // unique big "I" effect per character
        if (this.def.superProjectiles > 0) {
          for (let i = 0; i < this.def.superProjectiles; i++) {
            const spread = (i - (this.def.superProjectiles - 1) / 2) * 9;
            this.hooks.spawnProjectile(this, this.def.projectile, spread);
          }
        }
        a.timer = a.move!.active;
      } else {
        if (a.kind === 'heavy') { sfx.swingHeavy(); this.hooks.weaponFx(this); } // funny "K" weapon
        else sfx.swingLight();
        a.timer = a.move!.active;
      }
    } else if (a.phase === 'active') {
      a.phase = 'recovery';
      a.timer = a.kind === 'projectile' ? 240 : a.move!.recovery;
    } else {
      this.action = null;
      this.state = 'idle';
      this.setPose('idle');
    }
  }

  private stepWalk(_ms: number) {
    this.setPose('walk');
  }

  private curPose = '';
  private setPose(p: string) {
    if (this.curPose === p) return;
    this.curPose = p;
    const id = this.def.id;
    const play = (a: string) => this.sprite.play(`${id}_${a}`, true);
    switch (p) {
      case 'walk': play('walk'); break;
      case 'idle': play('idle'); break;
      case 'light': this.sprite.play(`${id}_slash`); break;       // restart one-shots
      case 'heavy': this.sprite.play(`${id}_thrust`); break;
      case 'cast': this.sprite.play(`${id}_cast`); break;
      case 'special': this.sprite.play(`${id}_cast`); break;
      case 'hurt': this.sprite.play(`${id}_hurt`); break;
      case 'ko': this.sprite.anims.stop(); this.sprite.setFrame(32); break;   // fallen frame
      case 'jump': this.sprite.anims.stop(); this.sprite.setFrame(4); break;  // mid-stride (LPC has no jump)
      case 'crouch': this.sprite.anims.stop(); this.sprite.setFrame(0); break;
      case 'block': this.sprite.anims.stop(); this.sprite.setFrame(23); break; // cast windup ≈ guard
      default: play('idle');
    }
  }

  reset(x: number, facing: 1 | -1) {
    this.hp = this.def.stats.maxHp;
    this.meter = 0;
    this.alive = true;
    this.state = 'idle';
    this.action = null;
    this.hitstun = 0;
    this.blockstun = 0;
    this.sprite.setPosition(x, GROUND_Y);
    (this.sprite.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
    this.setFacing(facing);
    this.setPose('idle');
  }

  /** Spawn position for this fighter's projectiles (front-hand height). */
  projectileSpawn(): { x: number; y: number } {
    return { x: this.sprite.x + this.facing * (this.halfW + 12), y: this.centerY - 6 };
  }

  destroy() { this.sprite.destroy(); }
}
