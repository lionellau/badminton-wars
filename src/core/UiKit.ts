import Phaser from 'phaser';

export const FONT = 'Trebuchet MS, Verdana, sans-serif';
export const DISPLAY_FONT = '"Bungee", "Trebuchet MS", sans-serif'; // arcade display font

export function styledText(
  scene: Phaser.Scene, x: number, y: number, text: string,
  opts: { size?: number; color?: string; stroke?: number; strokeColor?: string; bold?: boolean; align?: string; font?: string } = {},
) {
  const t = scene.add.text(x, y, text, {
    fontFamily: opts.font ?? FONT,
    fontSize: `${opts.size ?? 20}px`,
    color: opts.color ?? '#ffffff',
    fontStyle: opts.bold ? 'bold' : 'normal',
    stroke: opts.strokeColor ?? '#000000',
    strokeThickness: opts.stroke ?? 3,
    align: opts.align ?? 'center',
  });
  t.setOrigin(0.5);
  return t;
}

export interface UiButton {
  container: Phaser.GameObjects.Container;
  setFocus: (on: boolean) => void;
  onClick: (cb: () => void) => UiButton;
  destroy: () => void;
}

export function makeButton(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, accent = 0xffb13b,
): UiButton {
  const bg = scene.add.rectangle(0, 0, w, h, 0x0c0814, 0.85).setStrokeStyle(2, accent, 0.7);
  const txt = styledText(scene, 0, 0, label, { size: Math.min(26, h * 0.42), bold: true });
  const container = scene.add.container(x, y, [bg, txt]).setSize(w, h);
  container.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);

  let cb: (() => void) | null = null;
  const focus = (on: boolean) => {
    bg.setFillStyle(on ? 0x1c1230 : 0x0c0814, on ? 0.95 : 0.85);
    bg.setStrokeStyle(on ? 3 : 2, accent, on ? 1 : 0.6);
    scene.tweens.add({ targets: container, scale: on ? 1.06 : 1, duration: 110 });
  };
  container.on('pointerover', () => focus(true));
  container.on('pointerout', () => focus(false));
  container.on('pointerdown', () => cb && cb());

  return {
    container,
    setFocus: focus,
    onClick(fn) { cb = fn; return this; },
    destroy() { container.destroy(); },
  };
}

/** A scanning vignette / corner brackets for arcade flavor. */
export function arcadeFrame(scene: Phaser.Scene, color = 0xffb13b) {
  const g = scene.add.graphics().setDepth(40);
  g.lineStyle(3, color, 0.5);
  const w = scene.scale.width, h = scene.scale.height, m = 16, L = 40;
  // corners
  g.lineBetween(m, m, m + L, m); g.lineBetween(m, m, m, m + L);
  g.lineBetween(w - m, m, w - m - L, m); g.lineBetween(w - m, m, w - m, m + L);
  g.lineBetween(m, h - m, m + L, h - m); g.lineBetween(m, h - m, m, h - m - L);
  g.lineBetween(w - m, h - m, w - m - L, h - m); g.lineBetween(w - m, h - m, w - m, h - m - L);
  return g;
}
