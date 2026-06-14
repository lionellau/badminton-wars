import Phaser from 'phaser';
import { TEX_W, TEX_H, GAME_WIDTH, GAME_HEIGHT, GROUND_Y } from '../config';
import { CHARACTERS } from '../data/characters';
import { STAGES } from '../data/stages';
import { PROJ_STYLES, ProjStyle } from '../data/projectiles';
import type { CharacterDef, Palette, StageDef } from '../types';

export type PoseName =
  | 'idle' | 'walk1' | 'walk2' | 'crouch' | 'jump'
  | 'light' | 'heavy' | 'cast' | 'special' | 'block' | 'hurt' | 'ko';

interface Pose {
  lean: number; hipY: number;
  bThigh: number; bShin: number; fThigh: number; fShin: number;
  bUp: number; bFore: number; fUp: number; fFore: number;
  racket?: boolean;
  prone?: boolean;
}

const D = Math.PI / 180;

// Limb geometry (px)
const THIGH = 22, SHIN = 24, TORSO = 40, UARM = 18, FARM = 18, HEADR = 13;
const CX = TEX_W / 2;
const FOOT_Y = TEX_H - 6;

// All poses are authored facing RIGHT (+x = forward). Sprites flip for facing left.
const POSES: Record<PoseName, Pose> = {
  idle:   { lean: 8,  hipY: 100, bThigh: -14, bShin: 10, fThigh: 14, fShin: -8,  bUp: 55,  bFore: 120, fUp: 65,  fFore: 122 },
  walk1:  { lean: 10, hipY: 100, bThigh: -34, bShin: 20, fThigh: 30, fShin: -18, bUp: 70,  bFore: 110, fUp: 50,  fFore: 118 },
  walk2:  { lean: 10, hipY: 100, bThigh: 26,  bShin: -16,fThigh: -30,fShin: 22,  bUp: 50,  bFore: 118, fUp: 70,  fFore: 110 },
  crouch: { lean: 18, hipY: 120, bThigh: -40, bShin: 46, fThigh: 40, fShin: -46, bUp: 60,  bFore: 120, fUp: 75,  fFore: 120 },
  jump:   { lean: 14, hipY: 96,  bThigh: -30, bShin: 60, fThigh: 36, fShin: -56, bUp: 120, bFore: 150, fUp: 130, fFore: 150 },
  light:  { lean: 14, hipY: 100, bThigh: -16, bShin: 12, fThigh: 16, fShin: -10, bUp: 60,  bFore: 110, fUp: 92,  fFore: 92, racket: true },
  heavy:  { lean: 22, hipY: 102, bThigh: -30, bShin: 18, fThigh: 30, fShin: -16, bUp: 70,  bFore: 120, fUp: 100, fFore: 96, racket: true },
  cast:   { lean: 6,  hipY: 100, bThigh: -18, bShin: 12, fThigh: 18, fShin: -12, bUp: 80,  bFore: 95,  fUp: 88,  fFore: 90, racket: true },
  special:{ lean: -6, hipY: 98,  bThigh: -26, bShin: 14, fThigh: 26, fShin: -14, bUp: 150, bFore: 160, fUp: 120, fFore: 70, racket: true },
  block:  { lean: -8, hipY: 102, bThigh: -18, bShin: 12, fThigh: 16, fShin: -10, bUp: 95,  bFore: 150, fUp: 95,  fFore: 150 },
  hurt:   { lean: -20,hipY: 100, bThigh: -28, bShin: 16, fThigh: 22, fShin: -12, bUp: 40,  bFore: 30,  fUp: 50,  fFore: 35 },
  ko:     { lean: 0,  hipY: 130, bThigh: 0,   bShin: 0,  fThigh: 0,  fShin: 0,   bUp: 0,   bFore: 0,   fUp: 0,   fFore: 0, prone: true },
};

function endpoint(x: number, y: number, len: number, angDeg: number): [number, number] {
  const a = angDeg * D;
  return [x + len * Math.sin(a), y + len * Math.cos(a)];
}

function limb(g: Phaser.GameObjects.Graphics, x1: number, y1: number, x2: number, y2: number, w: number, color: number) {
  g.lineStyle(w, color, 1);
  g.lineBetween(x1, y1, x2, y2);
  g.fillStyle(color, 1);
  g.fillCircle(x1, y1, w / 2);
  g.fillCircle(x2, y2, w / 2);
}

function drawRacket(g: Phaser.GameObjects.Graphics, hx: number, hy: number, ang: number, accent: number) {
  const [tipx, tipy] = endpoint(hx, hy, 26, ang);
  // handle
  g.lineStyle(4, 0x2a2a2a, 1);
  g.lineBetween(hx, hy, tipx, tipy);
  // head ellipse with accent rim
  const [hcx, hcy] = endpoint(hx, hy, 34, ang);
  g.lineStyle(3, accent, 1);
  g.strokeEllipse(hcx, hcy, 22, 14);
  g.lineStyle(1, accent, 0.5);
  g.strokeEllipse(hcx, hcy, 14, 8);
}

function drawFighterPose(g: Phaser.GameObjects.Graphics, p: Palette, pose: Pose) {
  g.clear();

  if (pose.prone) {
    // KO: slumped horizontal figure on the floor
    const baseY = TEX_H - 22;
    limb(g, CX - 30, baseY, CX + 30, baseY - 4, 22, p.outfit);          // body
    g.fillStyle(p.skin, 1); g.fillCircle(CX + 38, baseY - 6, HEADR);    // head
    g.fillStyle(p.hair, 1); g.fillCircle(CX + 40, baseY - 12, HEADR * 0.8);
    limb(g, CX - 10, baseY, CX - 34, baseY + 12, 11, p.outfitDark);     // legs out
    limb(g, CX + 6, baseY, CX + 30, baseY + 12, 11, p.outfit);
    g.fillStyle(p.accent, 0.5); g.fillCircle(CX + 38, baseY - 24, 3);   // dizzy spark
    return;
  }

  const hipX = CX, hipY = pose.hipY;
  const shoulderAng = 180 - pose.lean;
  const [shx, shy] = endpoint(hipX, hipY, TORSO, shoulderAng);
  const [hdx, hdy] = endpoint(shx, shy, HEADR + 4, shoulderAng);

  // ---- back leg & back arm (behind torso, darker) ----
  const [bKnee0, bKnee1] = endpoint(hipX, hipY, THIGH, pose.bThigh);
  const [bFoot0, bFoot1] = endpoint(bKnee0, bKnee1, SHIN, pose.bShin);
  limb(g, hipX, hipY, bKnee0, bKnee1, 13, p.outfitDark);
  limb(g, bKnee0, bKnee1, bFoot0, bFoot1, 11, p.outfitDark);
  g.fillStyle(0x1c1c1c, 1); g.fillEllipse(bFoot0, bFoot1 + 2, 18, 8);

  const [bElb0, bElb1] = endpoint(shx, shy, UARM, pose.bUp);
  const [bHand0, bHand1] = endpoint(bElb0, bElb1, FARM, pose.bFore);
  limb(g, shx, shy, bElb0, bElb1, 9, p.outfitDark);
  limb(g, bElb0, bElb1, bHand0, bHand1, 8, p.outfitDark);
  g.fillStyle(p.skin, 1); g.fillCircle(bHand0, bHand1, 5);

  // ---- torso ----
  limb(g, hipX, hipY, shx, shy, 26, p.outfit);
  // belt / sash (accent)
  g.fillStyle(p.accent, 1); g.fillCircle(hipX, hipY, 9);
  // chest emblem
  g.fillStyle(p.accent, 0.85);
  g.fillCircle((hipX + shx) / 2, (hipY + shy) / 2 - 2, 4);

  // ---- head ----
  g.fillStyle(p.skin, 1); g.fillCircle(hdx, hdy, HEADR);
  g.fillStyle(p.hair, 1);
  g.beginPath();
  g.slice(hdx, hdy, HEADR + 1, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
  g.fillPath();
  // headband (accent stripe) — themes the character color
  g.fillStyle(p.accent, 1);
  g.fillRect(hdx - HEADR, hdy - 3, HEADR * 2, 4);
  // eye hint
  g.fillStyle(0x101010, 1); g.fillCircle(hdx + 5, hdy + 1, 1.6);

  // ---- front leg ----
  const [fKnee0, fKnee1] = endpoint(hipX, hipY, THIGH, pose.fThigh);
  const [fFoot0, fFoot1] = endpoint(fKnee0, fKnee1, SHIN, pose.fShin);
  limb(g, hipX, hipY, fKnee0, fKnee1, 13, p.outfit);
  limb(g, fKnee0, fKnee1, fFoot0, fFoot1, 11, p.outfit);
  g.fillStyle(0x111111, 1); g.fillEllipse(fFoot0, fFoot1 + 2, 20, 9);

  // ---- front arm ----
  const [fElb0, fElb1] = endpoint(shx, shy, UARM, pose.fUp);
  const [fHand0, fHand1] = endpoint(fElb0, fElb1, FARM, pose.fFore);
  limb(g, shx, shy, fElb0, fElb1, 10, p.outfit);
  limb(g, fElb0, fElb1, fHand0, fHand1, 9, p.outfit);
  g.fillStyle(p.skin, 1); g.fillCircle(fHand0, fHand1, 6);

  if (pose.racket) drawRacket(g, fHand0, fHand1, pose.fFore, p.accent);
}

export class ArtFactory {
  /** Generate every texture the game needs. Call once during preload. */
  static generateAll(scene: Phaser.Scene) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);

    // Fighter bodies now come from real downloaded LPC sprite sheets (loaded in
    // PreloadScene). ArtFactory only fills in still-procedural assets:
    // portraits, VFX, and stage backgrounds (each replaced in later sprint steps).
    for (const c of CHARACTERS) ArtFactory.makePortrait(scene, g, c);

    ArtFactory.makeVfx(scene, g);
    ArtFactory.makeProjectiles(scene, g);

    for (const s of STAGES) ArtFactory.makeStage(scene, g, s);

    g.destroy();
  }

  private static makePortrait(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, c: CharacterDef) {
    if (scene.textures.exists(`portrait_${c.id}`)) return; // drop-in override
    const W = 140, H = 140, p = c.palette;
    g.clear();
    // background glow tinted by side
    g.fillStyle(c.side === 'hero' ? 0x2a1606 : 0x06182a, 1);
    g.fillRect(0, 0, W, H);
    g.fillStyle(p.accent, 0.18);
    g.fillCircle(W / 2, H / 2 - 6, 60);
    // shoulders
    g.fillStyle(p.outfit, 1);
    g.fillEllipse(W / 2, H + 24, 120, 90);
    g.fillStyle(p.outfitDark, 1);
    g.fillEllipse(W / 2, H + 28, 86, 70);
    // neck + head
    g.fillStyle(p.skin, 1);
    g.fillRect(W / 2 - 12, H / 2 + 6, 24, 26);
    g.fillCircle(W / 2, H / 2 - 6, 34);
    // hair
    g.fillStyle(p.hair, 1);
    g.beginPath();
    g.slice(W / 2, H / 2 - 6, 36, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
    g.fillPath();
    // headband
    g.fillStyle(p.accent, 1);
    g.fillRect(W / 2 - 34, H / 2 - 14, 68, 9);
    // eyes
    g.fillStyle(0x101010, 1);
    g.fillCircle(W / 2 - 11, H / 2 - 2, 3);
    g.fillCircle(W / 2 + 11, H / 2 - 2, 3);
    // frame
    g.lineStyle(3, p.accent, 0.9);
    g.strokeRect(2, 2, W - 4, H - 4);
    g.generateTexture(`portrait_${c.id}`, W, H);
  }

  private static makeVfx(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
    // spark: 4-point white star (tinted at runtime)
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(16, 0, 21, 16, 11, 16);
    g.fillTriangle(16, 32, 21, 16, 11, 16);
    g.fillTriangle(0, 16, 16, 11, 16, 21);
    g.fillTriangle(32, 16, 16, 11, 16, 21);
    g.fillCircle(16, 16, 5);
    g.generateTexture('spark', 32, 32);

    // orb: soft filled gradient circle
    g.clear();
    for (let i = 10; i >= 0; i--) {
      g.fillStyle(0xffffff, i === 0 ? 1 : 0.08);
      g.fillCircle(20, 20, 4 + i * 1.5);
    }
    g.generateTexture('orb', 40, 40);

    // ring: stroked circle (impact)
    g.clear();
    g.lineStyle(4, 0xffffff, 1);
    g.strokeCircle(24, 24, 20);
    g.generateTexture('ring', 48, 48);

    // dust: soft puff
    g.clear();
    g.fillStyle(0xffffff, 0.5);
    g.fillCircle(12, 12, 10);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(12, 12, 5);
    g.generateTexture('dust', 24, 24);

    // shuttle: a badminton birdie (cork + feather cone), white & tintable
    g.clear();
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 16, 7);                       // cork
    g.fillStyle(0xffffff, 0.85);
    g.fillTriangle(13, 9, 32, 4, 32, 16);         // upper feathers
    g.fillTriangle(13, 23, 32, 28, 32, 16);       // lower feathers
    g.fillTriangle(13, 12, 32, 16, 13, 20);       // middle
    g.lineStyle(1, 0xcccccc, 0.8);
    g.strokeTriangle(13, 9, 32, 4, 32, 16);
    g.generateTexture('shuttle', 36, 32);
  }

  /** Distinct projectile (氣功) texture per character. */
  private static makeProjectiles(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
    const S = 44, c = 22;
    for (const id in PROJ_STYLES) {
      g.clear();
      ArtFactory.drawProj(g, PROJ_STYLES[id], c);
      g.generateTexture(`proj_${id}`, S, S);
    }
  }

  private static drawProj(g: Phaser.GameObjects.Graphics, st: ProjStyle, c: number) {
    const C = st.color, C2 = st.color2;
    switch (st.shape) {
      case 'smash': // golden shuttlecock + sparkle (Jack)
        g.fillStyle(C2, 0.4); g.fillCircle(c, c, 16);
        g.fillStyle(C, 0.95);
        g.fillTriangle(c - 3, c - 9, c + 14, c - 13, c + 14, c);
        g.fillTriangle(c - 3, c + 9, c + 14, c + 13, c + 14, c);
        g.fillStyle(0xffffff, 1); g.fillCircle(c - 8, c, 6);
        g.fillStyle(C2, 1); g.fillCircle(c - 8, c, 3);
        g.fillStyle(0xffffff, 1);
        g.fillTriangle(c + 4, c - 16, c + 6, c - 7, c + 2, c - 7);
        g.fillTriangle(c + 4, c + 2, c + 6, c - 7, c + 2, c - 7);
        break;
      case 'bolt': // lightning (Sun)
        g.fillStyle(C2, 0.45); g.fillCircle(c, c, 14);
        g.lineStyle(6, C, 1); g.beginPath();
        g.moveTo(c - 17, c - 7); g.lineTo(c - 3, c - 2); g.lineTo(c - 9, c + 2); g.lineTo(c + 9, c + 4); g.lineTo(c, c); g.lineTo(c + 17, c + 7); g.strokePath();
        g.lineStyle(2, 0xffffff, 1); g.beginPath();
        g.moveTo(c - 17, c - 7); g.lineTo(c - 3, c - 2); g.lineTo(c - 9, c + 2); g.lineTo(c + 9, c + 4); g.lineTo(c, c); g.lineTo(c + 17, c + 7); g.strokePath();
        break;
      case 'flower': // spinning flower (Mei)
        g.fillStyle(C, 1);
        for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.fillCircle(c + Math.cos(a) * 9, c + Math.sin(a) * 9, 6); }
        g.fillStyle(C2, 1); g.fillCircle(c, c, 6);
        g.fillStyle(0xffffff, 0.85); g.fillCircle(c, c, 3);
        break;
      case 'fireball': // ember (Uncle Tat)
        g.fillStyle(C2, 1); g.fillCircle(c, c, 15);
        g.fillStyle(C, 1); g.fillCircle(c, c, 10);
        g.fillStyle(0xffffff, 0.9); g.fillCircle(c - 2, c - 2, 4);
        g.fillStyle(C, 0.8); g.fillTriangle(c - 16, c, c - 4, c - 5, c - 4, c + 5);
        break;
      case 'bubble': // bubbles (Coco)
        g.fillStyle(C, 0.18); g.fillCircle(c, c, 13);
        g.lineStyle(3, C, 1); g.strokeCircle(c, c, 13);
        g.fillStyle(0xffffff, 0.85); g.fillCircle(c - 5, c - 5, 4);
        g.lineStyle(2, C, 0.8); g.strokeCircle(c + 10, c + 9, 4);
        break;
      case 'frost': // ice crystal (Mike)
        g.fillStyle(C2, 0.45); g.fillCircle(c, c, 17);
        g.fillStyle(C, 1);
        g.fillTriangle(c, c - 16, c - 12, c, c + 12, c);
        g.fillTriangle(c, c + 16, c - 12, c, c + 12, c);
        g.fillStyle(C, 0.85); g.fillTriangle(c + 12, c - 4, c + 21, c, c + 12, c + 4);
        g.fillTriangle(c - 12, c - 4, c - 21, c, c - 12, c + 4);
        g.lineStyle(2, 0xffffff, 0.9); g.lineBetween(c, c - 16, c, c + 16); g.lineBetween(c - 12, c, c + 12, c);
        g.fillStyle(0xffffff, 1); g.fillCircle(c, c, 3);
        break;
      case 'glitch': { // counterfeit ghost shuttles (PK)
        const sh = (ox: number, oy: number, col: number, al: number) => {
          g.fillStyle(col, al); g.fillCircle(c - 8 + ox, c + oy, 5);
          g.fillTriangle(c - 4 + ox, c - 7 + oy, c + 12 + ox, c - 10 + oy, c + 12 + ox, c + oy);
          g.fillTriangle(c - 4 + ox, c + 7 + oy, c + 12 + ox, c + 10 + oy, c + 12 + ox, c + oy);
        };
        sh(3, -3, C2, 0.55); sh(-3, 3, C, 0.55); sh(0, 0, C, 1);
        break;
      }
      case 'toxic': // toxic blob (Wong)
        g.fillStyle(C2, 1); g.fillCircle(c, c, 13);
        g.fillStyle(C, 1); g.fillCircle(c - 3, c - 2, 9); g.fillCircle(c + 6, c + 3, 6); g.fillCircle(c - 6, c + 6, 5);
        g.fillStyle(0xffffff, 0.5); g.fillCircle(c - 4, c - 4, 3);
        g.fillStyle(C2, 1); g.fillCircle(c + 2, c + 15, 3);
        break;
      case 'needle': // ice needle (Ada)
        g.fillStyle(C2, 0.4); g.fillEllipse(c, c, 34, 8);
        g.fillStyle(C, 1); g.fillTriangle(c + 18, c, c - 14, c - 5, c - 14, c + 5);
        g.fillStyle(0xffffff, 1); g.fillTriangle(c + 18, c, c, c - 2, c, c + 2);
        break;
      case 'orb': // tech orb (Victor)
        g.fillStyle(C2, 1); g.fillCircle(c, c, 12);
        g.lineStyle(3, C, 1); g.strokeCircle(c, c, 12);
        g.fillStyle(C, 1);
        g.fillRect(c - 2, c - 16, 4, 5); g.fillRect(c - 2, c + 11, 4, 5); g.fillRect(c - 16, c - 2, 5, 4); g.fillRect(c + 11, c - 2, 5, 4);
        g.lineStyle(2, 0xffffff, 0.7); g.strokeCircle(c, c, 7);
        g.fillStyle(0xffffff, 1); g.fillCircle(c, c, 4);
        break;
    }
  }

  private static makeStage(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, s: StageDef) {
    if (scene.textures.exists(`bg_${s.id}`)) return; // drop-in override
    const W = GAME_WIDTH, H = GAME_HEIGHT;
    g.clear();

    // sky gradient (banded)
    const [top, bot] = s.sky;
    const bands = 40;
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      const col = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.IntegerToColor(top),
        Phaser.Display.Color.IntegerToColor(bot),
        bands - 1, i,
      );
      g.fillStyle(Phaser.Display.Color.GetColor(col.r, col.g, col.b), 1);
      g.fillRect(0, (H * i) / bands, W, H / bands + 1);
    }

    // per-stage props
    switch (s.id) {
      case 'school': ArtFactory.paintSchool(g, s); break;
      case 'classroom': ArtFactory.paintClassroom(g, s); break;
      case 'mtr': ArtFactory.paintMtr(g, s); break;
      case 'church': ArtFactory.paintChurch(g, s); break;
      case 'tower': ArtFactory.paintTower(g, s); break;
    }

    // floor
    g.fillStyle(s.floor, 1);
    g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    g.fillStyle(s.floorDark, 1);
    g.fillRect(0, GROUND_Y, W, 6);
    // floor perspective lines
    g.lineStyle(2, s.floorDark, 0.6);
    for (let x = 40; x < W; x += 80) g.lineBetween(x, GROUND_Y + 8, x - 30, H);

    g.generateTexture(`bg_${s.id}`, W, H);
  }

  private static paintSchool(g: Phaser.GameObjects.Graphics, s: StageDef) {
    // distant building
    g.fillStyle(0x6b4a8a & 0xffffff, 0.0); // noop keeps tree-shake honest
    g.fillStyle(0x3a2c4a, 0.55);
    g.fillRect(80, 150, 360, 330);
    g.fillRect(520, 110, 320, 370);
    // windows
    g.fillStyle(s.accent, 0.5);
    for (let y = 170; y < 430; y += 50)
      for (let x = 110; x < 410; x += 60) g.fillRect(x, y, 34, 28);
    for (let y = 140; y < 430; y += 50)
      for (let x = 550; x < 820; x += 60) g.fillRect(x, y, 34, 28);
    // court net posts
    g.fillStyle(0xffffff, 0.8);
    g.lineStyle(3, 0xffffff, 0.7);
    g.lineBetween(GAME_WIDTH / 2, GROUND_Y, GAME_WIDTH / 2, GROUND_Y - 70);
  }

  private static paintClassroom(g: Phaser.GameObjects.Graphics, s: StageDef) {
    // blackboard
    g.fillStyle(0x14321f, 1);
    g.fillRect(120, 90, 720, 230);
    g.lineStyle(6, 0x6b4a2a, 1);
    g.strokeRect(120, 90, 720, 230);
    g.fillStyle(0xcfe8d8, 0.8);
    // chalk text strokes (abstract)
    g.lineStyle(3, 0xdfeee6, 0.7);
    g.lineBetween(160, 140, 300, 140);
    g.lineBetween(160, 180, 380, 180);
    g.strokeCircle(620, 200, 50);
    g.lineBetween(560, 250, 720, 250);
    // windows on right with light
    g.fillStyle(s.accent, 0.35);
    for (let x = 0; x < 0; x++) {} // none
  }

  private static paintMtr(g: Phaser.GameObjects.Graphics, s: StageDef) {
    // tunnel arch
    g.fillStyle(0x0a0f15, 1);
    g.fillRect(60, 120, GAME_WIDTH - 120, 300);
    g.fillStyle(0x05080c, 1);
    g.fillRect(120, 150, GAME_WIDTH - 240, 250);
    // platform edge tiles
    g.fillStyle(s.accent, 0.8);
    g.fillRect(0, GROUND_Y - 8, GAME_WIDTH, 4);
    // pillars
    g.fillStyle(0x2a3744, 1);
    for (const x of [150, 470, 790]) g.fillRect(x, 130, 26, GROUND_Y - 130);
    // fluorescent strips
    g.fillStyle(0xdff6ff, 0.7);
    for (let x = 80; x < GAME_WIDTH; x += 140) g.fillRect(x, 122, 90, 6);
    // signage
    g.fillStyle(s.accent, 0.5);
    g.fillRect(GAME_WIDTH / 2 - 90, 150, 180, 40);
  }

  private static paintChurch(g: Phaser.GameObjects.Graphics, s: StageDef) {
    // arches
    g.fillStyle(0x2a2340, 1);
    for (const x of [120, 380, 640]) {
      g.fillRect(x, 200, 200, GROUND_Y - 200);
      g.beginPath();
      g.slice(x + 100, 200, 100, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
      g.fillPath();
    }
    // stained glass window center
    const cx = GAME_WIDTH / 2;
    g.fillStyle(s.accent, 0.6);
    g.fillCircle(cx, 150, 60);
    const cols = [0xff6a6a, 0x6aa8ff, 0x9bff6a, 0xffd76a, 0xc06aff];
    for (let i = 0; i < cols.length; i++) {
      g.fillStyle(cols[i], 0.55);
      g.beginPath();
      g.slice(cx, 150, 56, Phaser.Math.DegToRad(i * 72), Phaser.Math.DegToRad(i * 72 + 60), false);
      g.fillPath();
    }
    // candle glows
    g.fillStyle(0xffd76a, 0.5);
    for (const x of [200, 760]) g.fillCircle(x, GROUND_Y - 40, 16);
  }

  private static paintTower(g: Phaser.GameObjects.Graphics, s: StageDef) {
    // cold neon grid
    g.lineStyle(1, s.accent, 0.25);
    for (let x = 0; x <= GAME_WIDTH; x += 48) g.lineBetween(x, 120, x, GROUND_Y);
    for (let y = 120; y <= GROUND_Y; y += 48) g.lineBetween(0, y, GAME_WIDTH, y);
    // throne / monolith
    g.fillStyle(0x0c2433, 1);
    g.fillRect(GAME_WIDTH / 2 - 90, 140, 180, GROUND_Y - 140);
    g.fillStyle(s.accent, 0.5);
    g.fillRect(GAME_WIDTH / 2 - 90, 140, 180, 10);
    // ice shards
    g.fillStyle(s.accent, 0.35);
    g.fillTriangle(120, GROUND_Y, 160, GROUND_Y - 120, 200, GROUND_Y);
    g.fillTriangle(740, GROUND_Y, 800, GROUND_Y - 150, 850, GROUND_Y);
    // boss logo glow
    g.fillStyle(s.accent, 0.7);
    g.fillCircle(GAME_WIDTH / 2, 220, 26);
  }
}
