import Phaser from 'phaser';
import {
  GAME_WIDTH, GAME_HEIGHT, GROUND_Y, STAGE_LEFT, STAGE_RIGHT, ROUND_TIME, MAX_METER, SPECIAL_COST, UI,
} from '../config';
import { getCharacter } from '../data/characters';
import { getStage } from '../data/stages';
import { Fighter, FighterHooks, Rect } from '../core/Fighter';
import { AIController } from '../core/AIController';
import { InputManager, Intent } from '../core/InputManager';
import { Projectile } from '../core/Projectile';
import { Vfx } from '../core/Vfx';
import { SuperFx } from '../core/SuperFx';
import { sfx } from '../core/Sfx';
import { audio } from '../systems/AudioSystem';
import { styledText } from '../core/UiKit';
import type { MoveDef } from '../types';

type Phase = 'intro' | 'fight' | 'done';

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class FightScene extends Phaser.Scene {
  private playerId = 'jack';
  private cpuId = 'mike';
  private stageId = 'school';

  private player!: Fighter;
  private cpu!: Fighter;
  private ai!: AIController;
  private inputMgr!: InputManager;
  private projectiles: Projectile[] = [];
  private auras: { f: Fighter; glow: Phaser.GameObjects.Image; em: Phaser.GameObjects.Particles.ParticleEmitter; ring: Phaser.GameObjects.Image }[] = [];

  private phase: Phase = 'intro';
  private timeLeftMs = ROUND_TIME * 1000;
  private hitstop = 0;
  private warned = false;

  private hudG!: Phaser.GameObjects.Graphics;
  private timerText!: Phaser.GameObjects.Text;
  private readyP!: Phaser.GameObjects.Text;
  private readyC!: Phaser.GameObjects.Text;

  // mode / rounds / pause / hints
  private mode: 'arcade' | 'versus' = 'versus';
  private round = 1;
  private pWins = 0;
  private cWins = 0;
  private static readonly WINS_NEEDED = 2;
  private paused = false;
  private pauseLayer?: Phaser.GameObjects.Container;
  private hintBar?: Phaser.GameObjects.Container;
  private hintsOn = true;

  constructor() { super('Fight'); }

  init(data: { playerId: string; cpuId: string; stageId: string; mode?: 'arcade' | 'versus' }) {
    this.playerId = data.playerId ?? 'jack';
    this.cpuId = data.cpuId ?? 'mike';
    this.stageId = data.stageId ?? 'school';
    this.mode = data.mode ?? 'versus';
    this.phase = 'intro';
    this.round = 1;
    this.pWins = 0;
    this.cWins = 0;
    this.paused = false;
    this.hintsOn = true; // always show the control hints at the start of a match (toggle with H)
    this.timeLeftMs = ROUND_TIME * 1000;
    this.hitstop = 0;
    this.warned = false;
    this.projectiles = [];
  }

  create() {
    const stage = getStage(this.stageId);
    const pDef = getCharacter(this.playerId);
    const cDef = getCharacter(this.cpuId);

    this.add.image(0, 0, `bg_${stage.id}`).setOrigin(0).setDepth(0);

    // physics world: bounds bottom acts as the floor
    this.physics.world.setBounds(STAGE_LEFT, 0, STAGE_RIGHT - STAGE_LEFT, GROUND_Y);

    const hooks: FighterHooks = {
      spawnProjectile: (owner, pdef, spread = 0) => {
        const idx = owner === this.player ? 0 : 1;
        const sp = owner.projectileSpawn();
        this.projectiles.push(new Projectile(this, sp.x, sp.y, owner.facing, pdef, idx, owner.def.id, spread));
      },
      castFx: (owner, big) => Vfx.castGlow(this, owner.x, owner.centerY, owner.def.palette.accent, big),
      dust: (x, y) => Vfx.dust(this, x, y),
      superFx: (owner) => SuperFx.playSuper(this, owner, owner === this.player ? this.cpu : this.player),
      weaponFx: (owner) => SuperFx.playWeapon(this, owner),
    };

    this.player = new Fighter(this, pDef, 300, 1, hooks, false);
    this.cpu = new Fighter(this, cDef, 660, -1, hooks, true);
    this.player.sprite.setDepth(10);
    this.cpu.sprite.setDepth(10);

    this.physics.add.collider(this.player.sprite, this.cpu.sprite);

    this.makeAuras();
    this.inputMgr = new InputManager(this);
    this.ai = new AIController(this.cpu, this.player, 0.5);

    this.buildHud(pDef, cDef);
    this.runIntro(pDef, cDef);

    // boss music for Mike Ho, normal fight music otherwise
    audio.playBgm(this.cpuId === 'mike' ? 'bgm_boss' : 'bgm_fight');

    this.buildHintBar();
    const kb = this.input.keyboard!;
    kb.on('keydown-ESC', () => this.togglePause());
    kb.on('keydown-P', () => this.togglePause());
    kb.on('keydown-Q', () => { if (this.paused) { sfx.ui(); this.scene.start('Title'); } });
    kb.on('keydown-H', () => { this.hintsOn = !this.hintsOn; this.hintBar?.setVisible(this.hintsOn); });
    kb.on('keydown-M', () => sfx.toggleMute());
  }

  // bottom control-hint strip (toggle with H)
  private buildHintBar() {
    const cx = GAME_WIDTH / 2, y = GAME_HEIGHT - 14;
    const bg = this.add.rectangle(cx, y, GAME_WIDTH, 26, 0x05040a, 0.62);
    const txt = styledText(this, cx, y,
      '←/→ Move   ↑ Jump   ↓ Crouch   J Light   K Heavy   U Shot   I Special   L Guard      H hide · Esc pause',
      { size: 13, color: '#cfd6f5', stroke: 2 });
    this.hintBar = this.add.container(0, 0, [bg, txt]).setDepth(33);
    this.hintBar.setVisible(this.hintsOn);
  }

  private togglePause() {
    if (this.phase === 'done') return;
    this.paused = !this.paused;
    if (this.paused) {
      this.freeze(true);
      const cx = GAME_WIDTH / 2, cy = GAME_HEIGHT / 2;
      const dim = this.add.rectangle(cx, cy, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6);
      const t = styledText(this, cx, cy - 40, 'PAUSED', { size: 64, color: '#ffffff', stroke: 8, font: '"Bungee", sans-serif' });
      const h = styledText(this, cx, cy + 36, 'Esc / P  Resume        Q  Quit to Title', { size: 20, color: '#cfd6f5' });
      this.pauseLayer = this.add.container(0, 0, [dim, t, h]).setDepth(40);
    } else {
      this.pauseLayer?.destroy();
      this.pauseLayer = undefined;
    }
  }

  // 鬥氣 battle aura for the leads (Jack / Mike) — pulsing glow + rising energy
  private makeAuras() {
    this.auras = [];
    for (const f of [this.player, this.cpu]) {
      if (!f.def.signature) continue;
      const acc = f.def.palette.accent;
      const sc = f.scale;
      const glow = this.add.image(f.x, f.centerY, 'orb').setTint(acc).setBlendMode(Phaser.BlendModes.ADD).setDepth(9).setScale(sc * 1.5).setAlpha(0.55);
      this.tweens.add({ targets: glow, scale: sc * 1.95, alpha: 0.3, duration: 560, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      const em = this.add.particles(f.x, f.centerY + 36, 'spark', {
        speed: { min: 35, max: 120 }, angle: { min: 245, max: 295 }, lifespan: 650,
        scale: { start: 0.65, end: 0 }, alpha: { start: 0.85, end: 0 }, tint: [0xffffff, acc], blendMode: 'ADD', frequency: 40, quantity: 2,
      }).setDepth(9);
      // pulsing power ring rising from the feet
      const ring = this.add.image(f.x, f.sprite.y - 4, 'ring').setTint(acc).setBlendMode(Phaser.BlendModes.ADD).setDepth(9).setScale(sc * 0.7).setAlpha(0.6);
      this.tweens.add({ targets: ring, scale: sc * 1.7, alpha: 0, duration: 900, repeat: -1, ease: 'Cubic.easeOut' });
      this.auras.push({ f, glow, em, ring });
    }
  }

  // ---------------- HUD ----------------
  private buildHud(pDef: ReturnType<typeof getCharacter>, cDef: ReturnType<typeof getCharacter>) {
    this.add.image(64, 52, `portrait_${pDef.id}`).setDisplaySize(72, 72).setDepth(31);
    this.add.image(GAME_WIDTH - 64, 52, `portrait_${cDef.id}`).setDisplaySize(72, 72).setFlipX(true).setDepth(31);

    const BUNGEE = '"Bungee", sans-serif';
    styledText(this, 112, 26, pDef.name.toUpperCase(), { size: 15, color: '#ffd76a', stroke: 4, font: BUNGEE }).setOrigin(0, 0.5).setDepth(31);
    styledText(this, GAME_WIDTH - 112, 26, cDef.name.toUpperCase(), { size: 15, color: '#9fe8ff', stroke: 4, font: BUNGEE }).setOrigin(1, 0.5).setDepth(31);

    this.hudG = this.add.graphics().setDepth(30);

    this.timerText = styledText(this, GAME_WIDTH / 2, 40, `${ROUND_TIME}`, { size: 40, color: '#ffffff', stroke: 6, font: BUNGEE }).setDepth(31);

    this.readyP = styledText(this, 250, 92, 'SPECIAL READY', { size: 13, color: '#fff06a', bold: true }).setDepth(31).setVisible(false);
    this.readyC = styledText(this, GAME_WIDTH - 250, 92, 'SPECIAL READY', { size: 13, color: '#fff06a', bold: true }).setDepth(31).setVisible(false);

    if (this.mode === 'arcade') {
      const ladder = (this.registry.get('arcadeLadder') as string[]) ?? [];
      const idx = (this.registry.get('arcadeIndex') as number) ?? 0;
      styledText(this, GAME_WIDTH / 2, 76, `FIGHT ${idx + 1} / ${ladder.length}`, { size: 13, color: '#ffd76a', bold: true }).setDepth(31);
    }
  }

  private drawBar(x: number, y: number, w: number, h: number, pct: number, color: number, rightToLeft: boolean) {
    const g = this.hudG;
    g.fillStyle(UI.hpBack, 1);
    g.fillRect(x, y, w, h);
    const fw = Math.max(0, Math.min(1, pct)) * (w - 4);
    g.fillStyle(color, 1);
    if (rightToLeft) g.fillRect(x + 2 + (w - 4 - fw), y + 2, fw, h - 4);
    else g.fillRect(x + 2, y + 2, fw, h - 4);
    g.lineStyle(2, 0xffffff, 0.6);
    g.strokeRect(x, y, w, h);
  }

  private hpColor(pct: number): number {
    return pct > 0.5 ? UI.hpFull : pct > 0.25 ? UI.hpMid : UI.hpLow;
  }

  private updateHud() {
    const g = this.hudG;
    g.clear();
    const barW = 360, barH = 26, top = 44;
    const pPct = this.player.hp / this.player.def.stats.maxHp;
    const cPct = this.cpu.hp / this.cpu.def.stats.maxHp;
    this.drawBar(100, top, barW, barH, pPct, this.hpColor(pPct), false);
    this.drawBar(GAME_WIDTH - 100 - barW, top, barW, barH, cPct, this.hpColor(cPct), true);

    // meters
    const mW = 300, mH = 10, mTop = 76;
    const pM = this.player.meter / MAX_METER, cM = this.cpu.meter / MAX_METER;
    const pMeterCol = this.player.meter >= SPECIAL_COST ? UI.meterFull : UI.meter;
    const cMeterCol = this.cpu.meter >= SPECIAL_COST ? UI.meterFull : UI.meter;
    this.drawBar(100, mTop, mW, mH, pM, pMeterCol, false);
    this.drawBar(GAME_WIDTH - 100 - mW, mTop, mW, mH, cM, cMeterCol, true);

    this.readyP.setVisible(this.player.meter >= SPECIAL_COST && this.phase === 'fight');
    this.readyC.setVisible(this.cpu.meter >= SPECIAL_COST && this.phase === 'fight');
    this.timerText.setText(`${Math.ceil(this.timeLeftMs / 1000)}`);
    if (this.timeLeftMs <= 10000) {
      this.timerText.setColor('#ff5252');
      if (!this.warned && this.phase === 'fight') { this.warned = true; sfx.timerWarn(); }
    }

    // round-win pips (best of 3)
    const pipY = 96;
    for (let i = 0; i < FightScene.WINS_NEEDED; i++) {
      const px = 104 + i * 18, cxp = GAME_WIDTH - 104 - i * 18;
      g.lineStyle(2, 0xffd76a, 0.8); g.strokeCircle(px, pipY, 6);
      if (this.pWins > i) { g.fillStyle(0xffd76a, 1); g.fillCircle(px, pipY, 5); }
      g.lineStyle(2, 0x9fe8ff, 0.8); g.strokeCircle(cxp, pipY, 6);
      if (this.cWins > i) { g.fillStyle(0x9fe8ff, 1); g.fillCircle(cxp, pipY, 5); }
    }
  }

  // ---------------- intro ----------------
  private runIntro(pDef: ReturnType<typeof getCharacter>, cDef: ReturnType<typeof getCharacter>) {
    const cx = GAME_WIDTH / 2;
    const q1 = styledText(this, cx, 250, `${pDef.name}: ${pDef.quote}`, { size: 20, color: '#ffd76a', bold: true });
    const q2 = styledText(this, cx, 290, `${cDef.name}: ${cDef.quote}`, { size: 20, color: '#9fe8ff', bold: true });
    q1.setAlpha(0); q2.setAlpha(0);
    this.tweens.add({ targets: q1, alpha: 1, x: { from: cx - 60, to: cx }, duration: 400 });
    this.tweens.add({ targets: q2, alpha: 1, x: { from: cx + 60, to: cx }, duration: 400, delay: 300 });

    this.time.delayedCall(1300, () => {
      q1.destroy(); q2.destroy();
      sfx.roundStart();
      this.banner('ROUND 1', '#ffffff', 700);
    });
    this.time.delayedCall(2100, () => {
      sfx.fightStart();
      this.banner('FIGHT!', '#ffd23b', 800);
      this.phase = 'fight';
    });
  }

  private curBanner?: Phaser.GameObjects.Text;
  private banner(text: string, color: string, life: number, big = false) {
    this.curBanner?.destroy();
    const t = styledText(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 - 40, text, { size: big ? 80 : 60, color, stroke: 8, font: '"Bungee", sans-serif' }).setDepth(35);
    this.curBanner = t;
    t.setScale(0.4);
    this.tweens.add({ targets: t, scale: 1, duration: 220, ease: 'Back.out' });
    this.tweens.add({ targets: t, alpha: 0, duration: 260, delay: life, onComplete: () => { if (this.curBanner === t) this.curBanner = undefined; t.destroy(); } });
  }

  // ---------------- main loop ----------------
  update(_time: number, delta: number) {
    const dt = Math.min(delta, 40); // clamp big frame gaps
    this.inputMgr.update();
    for (const a of this.auras) { a.glow.setPosition(a.f.x, a.f.centerY); a.em.setPosition(a.f.x, a.f.centerY + 36); a.ring.setPosition(a.f.x, a.f.sprite.y - 4); }

    if (this.paused) return;
    if (this.phase !== 'fight') { this.updateHud(); this.updateProjectiles(dt, false); return; }

    // hitstop freezes the fighters but lets HUD/UI breathe
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      this.freeze(true);
      this.updateHud();
      return;
    }
    this.freeze(false);

    // build player intent: held movement/guard, edge-triggered attacks
    const h = this.inputMgr.state.held, pr = this.inputMgr.state.pressed;
    const pIntent: Intent = {
      left: h.left, right: h.right, up: pr.up, down: h.down,
      light: pr.light, heavy: pr.heavy, projectile: pr.projectile, special: pr.special, guard: h.guard,
    };

    const aIntent = this.ai.update(dt);

    this.player.update(dt, pIntent, this.cpu.x);
    this.cpu.update(dt, aIntent, this.player.x);

    this.resolveMelee(this.player, this.cpu);
    this.resolveMelee(this.cpu, this.player);
    this.updateProjectiles(dt, true);

    // timer
    this.timeLeftMs -= dt;
    if (this.timeLeftMs <= 0) { this.timeLeftMs = 0; this.endByTime(); }

    // KO check
    if (this.phase === 'fight' && (!this.player.alive || !this.cpu.alive)) this.endByKo();

    this.updateHud();
  }

  private freeze(on: boolean) {
    (this.player.sprite.body as Phaser.Physics.Arcade.Body).moves = !on;
    (this.cpu.sprite.body as Phaser.Physics.Arcade.Body).moves = !on;
  }

  private resolveMelee(attacker: Fighter, defender: Fighter) {
    if (!attacker.alive || !defender.alive) return;
    const hb = attacker.activeHitbox();
    if (!hb) return;
    if (!overlaps(hb.rect, defender.hurtbox())) return;

    attacker.markHitLanded();
    const m = hb.move;
    this.applyHit(attacker, defender, m, m.hitstop, m.name);
    attacker.addMeter(m.meterGain);
  }

  private applyHit(attacker: Fighter, defender: Fighter, m: { damage: number; knockback: number; knockup: number; hitstun: number }, hitstop: number, label: string, isProjectile = false) {
    const res = defender.receiveHit({ ...m, hitstop }, attacker.x);
    const ix = (attacker.x + defender.x) / 2;
    const iy = defender.centerY - 6;
    const accent = attacker.def.palette.accent;

    if (res.blocked) {
      Vfx.blockSpark(this, ix, iy, accent);
      sfx.block();
      this.hitstop = Math.max(this.hitstop, 60);
      this.cameras.main.shake(80, 0.004);
    } else {
      const big = m.damage >= 85;
      Vfx.hitSpark(this, ix, iy, accent, big);
      if (big) Vfx.impact(this, ix, iy, attacker.def.side === 'hero' ? 0xffc888 : 0x8cd2ff, 2.3);
      Vfx.damageNumber(this, defender.x, defender.centerY - 40, res.dmg, big ? '#fff06a' : '#ffffff');
      if (isProjectile) sfx.projectileHit(); else if (big) sfx.heavy(); else sfx.hit();
      this.hitstop = Math.max(this.hitstop, hitstop);
      this.cameras.main.shake(big ? 220 : 110, big ? 0.016 : 0.008);
    }
  }

  private updateProjectiles(dt: number, doHits: boolean) {
    for (const p of this.projectiles) {
      if (this.hitstop > 0 && this.phase === 'fight') break; // frozen
      p.update(dt);
      if (!doHits) continue;
      const target = p.ownerIndex === 0 ? this.cpu : this.player;
      if (p.alive && target.alive && overlaps(p.rect(), target.hurtbox())) {
        const pdef = p.pdef;
        this.applyHit(p.ownerIndex === 0 ? this.player : this.cpu, target,
          { damage: pdef.damage, knockback: pdef.knockback, knockup: pdef.knockup, hitstun: pdef.hitstun }, 80, pdef.name, true);
        p.alive = false;
      }
    }
    const dead = this.projectiles.filter((p) => !p.alive);
    dead.forEach((p) => p.destroy());
    this.projectiles = this.projectiles.filter((p) => p.alive);
  }

  // ---------------- round / match flow (best of 3) ----------------
  private endByKo() {
    this.phase = 'done';
    sfx.ko();
    this.cameras.main.shake(400, 0.02);
    this.cameras.main.flash(160, 255, 255, 255);
    const loser = this.player.alive ? this.cpu : this.player;
    Vfx.impact(this, loser.x, loser.centerY, 0xffffff, 3.4);
    this.banner('K.O.!', '#ff4d4d', 1400, true);
    this.onRoundDecided(this.player.alive ? 'p' : 'c');
  }

  private endByTime() {
    if (this.phase === 'done') return;
    this.phase = 'done';
    const pPct = this.player.hp / this.player.def.stats.maxHp;
    const cPct = this.cpu.hp / this.cpu.def.stats.maxHp;
    this.banner('TIME UP', '#ffffff', 1400, true);
    this.onRoundDecided(pPct >= cPct ? 'p' : 'c'); // tie favours the player
  }

  private onRoundDecided(winner: 'p' | 'c') {
    this.freeze(true);
    if (winner === 'p') this.pWins++; else this.cWins++;
    const matchOver = this.pWins >= FightScene.WINS_NEEDED || this.cWins >= FightScene.WINS_NEEDED;
    if (matchOver) audio.stopBgm(300); // let the final KO + victory jingle land
    this.time.delayedCall(1700, () => {
      if (matchOver) this.matchEnd(this.pWins > this.cWins);
      else this.startNextRound();
    });
  }

  private startNextRound() {
    this.round++;
    this.timeLeftMs = ROUND_TIME * 1000;
    this.warned = false;
    this.hitstop = 0;
    this.projectiles.forEach((p) => p.destroy());
    this.projectiles = [];
    this.player.reset(300, 1);
    this.cpu.reset(660, -1);
    this.freeze(false);
    this.phase = 'intro';
    const label = this.round >= FightScene.WINS_NEEDED + 1 ? 'FINAL ROUND' : `ROUND ${this.round}`;
    sfx.roundStart();
    this.banner(label, '#ffffff', 800);
    this.time.delayedCall(900, () => {
      sfx.fightStart();
      this.banner('FIGHT!', '#ffd23b', 700);
      this.phase = 'fight';
    });
  }

  private matchEnd(playerWon: boolean) {
    if (this.mode === 'arcade') {
      if (playerWon) this.advanceArcade();
      else this.scene.start('GameOver', { playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId });
    } else if (playerWon) {
      // versus win → play the ending animation, then the result screen
      this.scene.start('VictoryVideo', { next: 'Result', nextData: { result: 'win', playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId } });
    } else {
      this.scene.start('Result', { result: 'lose', playerId: this.playerId, cpuId: this.cpuId, stageId: this.stageId });
    }
  }

  private advanceArcade() {
    const ladder = (this.registry.get('arcadeLadder') as string[]) ?? [];
    const stages = (this.registry.get('arcadeStages') as string[]) ?? [];
    const idx = ((this.registry.get('arcadeIndex') as number) ?? 0) + 1;
    this.registry.set('arcadeIndex', idx);
    if (idx < ladder.length) {
      this.scene.start('Fight', { mode: 'arcade', playerId: this.playerId, cpuId: ladder[idx], stageId: stages[idx] ?? 'school' });
    } else {
      // boss beaten → ending animation, then the ending screen
      this.scene.start('VictoryVideo', { next: 'Ending', nextData: { playerId: this.playerId } });
    }
  }
}
