import Phaser from 'phaser';

/**
 * Procedurally draws the per-character super-move icons (super_<id>, 140px) and
 * funny close-skill weapons (wpn_<id>, 72px). All original art (CC0).
 */
export class IconFactory {
  static generate(scene: Phaser.Scene) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const supers: Record<string, (g: Phaser.GameObjects.Graphics, c: number) => void> = {
      jack: IconFactory.goldBird, mike: IconFactory.darkBird, sun: IconFactory.fire,
      mei: IconFactory.flower, coco: IconFactory.bee, pk: IconFactory.poison,
      wong: IconFactory.fishBig, ada: IconFactory.snowman, victor: IconFactory.magnet,
    };
    for (const id in supers) { g.clear(); supers[id](g, 70); g.generateTexture(`super_${id}`, 140, 140); }

    const weps: Record<string, (g: Phaser.GameObjects.Graphics, c: number) => void> = {
      jack: IconFactory.racket, sun: IconFactory.coke, mei: IconFactory.ruler,
      tat: IconFactory.pencil, coco: IconFactory.banana, mike: IconFactory.darkSmoke,
      pk: IconFactory.poker, wong: IconFactory.fishSmall, ada: IconFactory.grass, victor: IconFactory.macbook,
    };
    for (const id in weps) { g.clear(); weps[id](g, 36); g.generateTexture(`wpn_${id}`, 72, 72); }
    g.destroy();
  }

  // ---------------- super icons (c = 70) ----------------
  private static shuttle(g: Phaser.GameObjects.Graphics, c: number, glow: number, feather: number, edge: number, cork: number, corkHi: number) {
    g.fillStyle(glow, 0.3); g.fillCircle(c, c, 60);
    for (let i = -3; i <= 3; i++) {
      const x = c + i * 12;
      g.fillStyle(feather, 1); g.fillTriangle(c, c + 26, x - 8, c - 52, x + 8, c - 52);
    }
    g.lineStyle(2, edge, 0.85);
    for (let i = -3; i <= 3; i++) { const x = c + i * 12; g.strokeTriangle(c, c + 26, x - 8, c - 52, x + 8, c - 52); }
    g.fillStyle(cork, 1); g.fillCircle(c, c + 30, 21);
    g.fillStyle(corkHi, 1); g.fillCircle(c - 6, c + 24, 7);
  }
  static goldBird(g: Phaser.GameObjects.Graphics, c: number) { IconFactory.shuttle(g, c, 0xffd23b, 0xfff2c8, 0xffb000, 0xffb000, 0xffe89a); }
  static darkBird(g: Phaser.GameObjects.Graphics, c: number) { IconFactory.shuttle(g, c, 0x4fd6ff, 0x2a3340, 0x9be8ff, 0x10141a, 0x4fd6ff); }

  static fire(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xff2a00, 0.95); g.fillCircle(c, c + 30, 42); g.fillTriangle(c - 44, c + 36, c + 44, c + 36, c, c - 58);
    g.fillStyle(0xff7a1e, 1); g.fillCircle(c, c + 32, 30); g.fillTriangle(c - 30, c + 38, c + 30, c + 38, c, c - 34);
    g.fillStyle(0xffd24a, 1); g.fillCircle(c, c + 34, 17); g.fillTriangle(c - 16, c + 40, c + 16, c + 40, c, c - 8);
    g.fillStyle(0xffffff, 0.85); g.fillCircle(c, c + 34, 9);
  }

  static flower(g: Phaser.GameObjects.Graphics, c: number) {
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.fillStyle(0xffe24a, 1); g.fillCircle(c + Math.cos(a) * 38, c + Math.sin(a) * 38, 19); }
    g.fillStyle(0xff9a1e, 1); g.fillCircle(c, c, 22);
    g.fillStyle(0xfff0a0, 0.9); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.fillCircle(c + Math.cos(a) * 10, c + Math.sin(a) * 10, 3); }
  }

  static bee(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xffffff, 0.85); g.fillEllipse(c - 4, c - 24, 34, 22); g.fillEllipse(c + 14, c - 24, 30, 20);
    g.fillStyle(0xffcf3a, 1); g.fillEllipse(c + 6, c + 8, 70, 46);
    g.fillStyle(0x232323, 1); g.fillRect(c - 4, c - 13, 9, 42); g.fillRect(c + 16, c - 10, 9, 36); g.fillRect(c - 24, c - 9, 8, 32);
    g.fillStyle(0x232323, 1); g.fillCircle(c - 32, c + 2, 17);
    g.fillStyle(0xffffff, 1); g.fillCircle(c - 37, c - 3, 4);
    g.fillStyle(0x232323, 1); g.fillTriangle(c + 40, c + 2, c + 56, c + 9, c + 40, c + 16);
  }

  static poison(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0x6a2fb0, 1); g.fillEllipse(c, c + 46, 116, 30);
    g.fillStyle(0x8a4fff, 1); g.fillCircle(c, c + 12, 40); g.fillCircle(c - 24, c + 26, 20); g.fillCircle(c + 26, c + 28, 18);
    g.fillStyle(0xc9a3ff, 0.8); g.fillCircle(c - 12, c - 2, 11);
    g.lineStyle(3, 0xc9a3ff, 0.9); g.strokeCircle(c + 18, c - 22, 9); g.strokeCircle(c - 28, c - 12, 6); g.strokeCircle(c + 2, c - 32, 5);
  }

  static fishBig(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0x3fc0d0, 1); g.fillEllipse(c - 4, c, 96, 50);
    g.fillStyle(0x2a98a8, 1); g.fillTriangle(c + 40, c, c + 64, c - 24, c + 64, c + 24);
    g.fillTriangle(c - 6, c - 24, c + 12, c - 24, c + 2, c - 42);
    g.fillStyle(0xffffff, 1); g.fillCircle(c - 32, c - 6, 9); g.fillStyle(0x111111, 1); g.fillCircle(c - 32, c - 6, 4);
    g.lineStyle(3, 0x2a98a8, 1); g.lineBetween(c - 48, c + 6, c - 38, c + 11);
    g.lineStyle(2, 0x2a98a8, 0.6); g.strokeCircle(c - 6, c, 12); g.strokeCircle(c + 16, c, 12);
  }

  static snowman(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xffffff, 1); g.fillCircle(c, c + 42, 30); g.fillCircle(c, c + 6, 24); g.fillCircle(c, c - 26, 17);
    g.fillStyle(0xd6ecff, 0.5); g.fillEllipse(c, c + 58, 50, 12);
    g.fillStyle(0x232323, 1); g.fillCircle(c - 6, c - 30, 2.6); g.fillCircle(c + 6, c - 30, 2.6);
    g.fillStyle(0xff8a1e, 1); g.fillTriangle(c, c - 26, c + 16, c - 24, c, c - 22);
    g.fillStyle(0x232323, 1); g.fillCircle(c, c, 3); g.fillCircle(c, c + 14, 3);
    g.lineStyle(3, 0x7a4a2a, 1); g.lineBetween(c - 22, c + 2, c - 46, c - 10); g.lineBetween(c + 22, c + 2, c + 46, c - 10);
    g.fillStyle(0x4fd6ff, 1); g.fillRect(c - 17, c - 16, 34, 7);
  }

  static magnet(g: Phaser.GameObjects.Graphics, c: number) {
    g.lineStyle(3, 0x8fd0ff, 0.85);
    for (const r of [16, 30, 44]) { g.beginPath(); g.arc(c, c - 38, r, Math.PI * 1.15, Math.PI * 1.85, false); g.strokePath(); }
    g.fillStyle(0x9aa6b5, 1); g.fillRect(c - 34, c - 38, 18, 70); g.fillRect(c + 16, c - 38, 18, 70); g.fillRect(c - 34, c + 16, 68, 18);
    g.fillStyle(0xff3b30, 1); g.fillRect(c - 34, c - 38, 18, 16);
    g.fillStyle(0x3a6ad6, 1); g.fillRect(c + 16, c - 38, 18, 16);
    g.fillStyle(0xffffff, 0.9); g.fillCircle(c - 25, c - 50, 3); g.fillCircle(c + 25, c - 54, 3);
  }

  // ---------------- funny weapons (c = 36) ----------------
  static racket(g: Phaser.GameObjects.Graphics, c: number) {
    g.lineStyle(5, 0xffb000, 1); g.lineBetween(c - 4, c + 30, c + 4, c - 4);
    g.lineStyle(4, 0xffd23b, 1); g.strokeEllipse(c + 8, c - 16, 30, 40);
    g.lineStyle(1, 0xffffff, 0.5); for (let i = -2; i <= 2; i++) { g.lineBetween(c + 8 + i * 6, c - 32, c + 8 + i * 6, c); g.lineBetween(c - 6, c - 16 + i * 7, c + 22, c - 16 + i * 7); }
  }
  static coke(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xd0202a, 1); g.fillRoundedRect(c - 13, c - 26, 26, 52, 5);
    g.fillStyle(0xffffff, 1); g.fillRect(c - 13, c - 4, 26, 9);
    g.fillStyle(0xd0202a, 1); g.fillRect(c - 13, c - 1, 26, 3);
    g.fillStyle(0xc8c8c8, 1); g.fillEllipse(c, c - 26, 26, 8);
    g.fillStyle(0xffffff, 0.4); g.fillRect(c - 9, c - 22, 4, 44);
  }
  static ruler(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xffcf6a, 1); g.fillRect(c - 30, c - 7, 60, 14);
    g.fillStyle(0xe0a84a, 1); g.fillRect(c - 30, c + 3, 60, 4);
    g.lineStyle(1, 0x7a5320, 1); for (let i = 0; i < 13; i++) { const x = c - 28 + i * 5; g.lineBetween(x, c - 7, x, c - 7 + (i % 2 ? 4 : 7)); }
  }
  static pencil(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xffd23b, 1); g.fillRect(c - 26, c - 6, 44, 12);
    g.fillStyle(0xe0b070, 1); g.fillTriangle(c + 18, c - 6, c + 31, c, c + 18, c + 6);
    g.fillStyle(0x222222, 1); g.fillTriangle(c + 27, c - 2, c + 31, c, c + 27, c + 2);
    g.fillStyle(0xff8fb0, 1); g.fillRect(c - 30, c - 6, 6, 12);
    g.fillStyle(0xcccccc, 1); g.fillRect(c - 24, c - 6, 3, 12);
  }
  static banana(g: Phaser.GameObjects.Graphics, c: number) {
    g.lineStyle(15, 0xffd23b, 1); g.beginPath(); g.arc(c, c + 12, 26, Math.PI * 1.12, Math.PI * 1.98, false); g.strokePath();
    const a0 = Math.PI * 1.12, a1 = Math.PI * 1.98;
    g.fillStyle(0x6a4a1a, 1); g.fillCircle(c + Math.cos(a0) * 26, c + 12 + Math.sin(a0) * 26, 4); g.fillCircle(c + Math.cos(a1) * 26, c + 12 + Math.sin(a1) * 26, 4);
  }
  static luggage(g: Phaser.GameObjects.Graphics, c: number) {
    g.lineStyle(4, 0x222222, 1); g.beginPath(); g.arc(c, c - 14, 9, Math.PI, 0, false); g.strokePath();
    g.fillStyle(0x3a6ad6, 1); g.fillRoundedRect(c - 22, c - 16, 44, 40, 5);
    g.fillStyle(0x2a4aa0, 1); g.fillRect(c - 22, c - 2, 44, 4);
    g.fillStyle(0xffd23b, 1); g.fillCircle(c + 14, c + 6, 3);
    g.fillStyle(0x2a4aa0, 1); g.fillRect(c - 16, c - 12, 4, 32); g.fillRect(c + 12, c - 12, 4, 32);
  }
  static darkSmoke(g: Phaser.GameObjects.Graphics, c: number) {
    // billowing dark cloud
    g.fillStyle(0x140f20, 0.95); g.fillCircle(c - 9, c + 5, 16); g.fillCircle(c + 9, c - 2, 15); g.fillCircle(c + 2, c + 11, 12); g.fillCircle(c - 2, c - 9, 12);
    g.fillStyle(0x352455, 0.92); g.fillCircle(c - 6, c + 2, 11); g.fillCircle(c + 7, c + 1, 10); g.fillCircle(c, c - 3, 9);
    // dark-magic wisps + glints (purple / icy cyan)
    g.fillStyle(0x8a4fff, 0.85); g.fillCircle(c + 5, c - 5, 3.5); g.fillCircle(c - 11, c + 9, 3);
    g.fillStyle(0x9be8ff, 0.9); g.fillCircle(c - 4, c - 7, 3); g.fillCircle(c + 11, c + 6, 2.5);
    g.fillStyle(0xffffff, 0.85); g.fillCircle(c + 8, c - 9, 1.6); g.fillCircle(c - 9, c - 2, 1.4);
  }

  static poker(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xf4f4f4, 1); g.fillRoundedRect(c - 4, c - 22, 24, 36, 3);
    g.lineStyle(1, 0x999999, 1); g.strokeRoundedRect(c - 4, c - 22, 24, 36, 3);
    g.fillStyle(0x222222, 1); g.fillTriangle(c + 8, c - 14, c + 14, c - 4, c + 2, c - 4);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(c - 20, c - 18, 24, 36, 3);
    g.lineStyle(1, 0x999999, 1); g.strokeRoundedRect(c - 20, c - 18, 24, 36, 3);
    g.fillStyle(0xd0202a, 1); g.fillCircle(c - 12, c - 4, 4); g.fillCircle(c - 6, c - 4, 4); g.fillTriangle(c - 14, c - 2, c - 4, c - 2, c - 9, c + 6);
  }
  static fishSmall(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0x3fc0d0, 1); g.fillEllipse(c - 2, c, 48, 26);
    g.fillStyle(0x2a98a8, 1); g.fillTriangle(c + 18, c, c + 32, c - 12, c + 32, c + 12);
    g.fillStyle(0xffffff, 1); g.fillCircle(c - 14, c - 3, 5); g.fillStyle(0x111111, 1); g.fillCircle(c - 14, c - 3, 2);
  }
  static grass(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0x2f8f2f, 1); g.fillTriangle(c - 18, c + 22, c - 10, c - 18, c - 2, c + 22); g.fillTriangle(c + 2, c + 22, c + 12, c - 22, c + 20, c + 22);
    g.fillStyle(0x49c24a, 1); g.fillTriangle(c - 8, c + 22, c, c - 26, c + 8, c + 22); g.fillTriangle(c - 22, c + 22, c - 16, c - 12, c - 10, c + 22);
  }
  static macbook(g: Phaser.GameObjects.Graphics, c: number) {
    g.fillStyle(0xbfc4cc, 1); g.fillRoundedRect(c - 22, c - 22, 44, 30, 3);
    g.fillStyle(0x122030, 1); g.fillRect(c - 18, c - 19, 36, 24);
    g.fillStyle(0x4fd6ff, 0.9); g.fillRect(c - 16, c - 17, 32, 20);
    g.fillStyle(0xffffff, 0.45); g.fillTriangle(c - 16, c - 17, c - 2, c - 17, c - 16, c + 3);
    g.fillStyle(0x9aa0a8, 1); g.fillRect(c - 27, c + 8, 54, 7); g.fillStyle(0x7a8088, 1); g.fillRect(c - 7, c + 8, 14, 3);
  }
}
