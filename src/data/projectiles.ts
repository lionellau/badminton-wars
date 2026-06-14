// Per-character projectile (氣功) visuals + behavior. Each fighter gets a distinct
// energy attack: frost shard, lightning, fireball, bubbles, flower, toxic blob, etc.

export type ProjShape =
  | 'smash' | 'bolt' | 'flower' | 'fireball' | 'bubble'
  | 'frost' | 'glitch' | 'toxic' | 'needle' | 'orb';

export interface ProjStyle {
  shape: ProjShape;
  color: number;   // main color
  color2: number;  // accent / core color
  trailTex: 'spark' | 'orb' | 'ring' | 'dust';
  trailTint: number;
  spin: number;    // rotation per frame (rad)
  wobble: number;  // vertical bob amplitude (px)
  scale: number;   // sprite scale multiplier
  signature?: boolean; // Jack / Mike get extra flair
}

export const PROJ_STYLES: Record<string, ProjStyle> = {
  // heroes (warm)
  jack:  { shape: 'smash',    color: 0xffd23b, color2: 0xff8a00, trailTex: 'spark', trailTint: 0xffd76a, spin: 0.30, wobble: 0, scale: 1.25, signature: true },
  sun:   { shape: 'bolt',     color: 0xffe24a, color2: 0xff3b30, trailTex: 'spark', trailTint: 0xffe24a, spin: 0,    wobble: 0, scale: 1.1 },
  mei:   { shape: 'flower',   color: 0xffe98a, color2: 0xff7ab0, trailTex: 'spark', trailTint: 0xffd0e0, spin: 0.35, wobble: 4, scale: 1.1 },
  tat:   { shape: 'fireball', color: 0xffae3b, color2: 0xff5a1e, trailTex: 'orb',   trailTint: 0xff7a2b, spin: 0.12, wobble: 0, scale: 1.2 },
  coco:  { shape: 'bubble',   color: 0xffd0e6, color2: 0xff8fb0, trailTex: 'ring',  trailTint: 0xffc0d8, spin: 0.08, wobble: 9, scale: 1.1 },
  // villains (cold)
  mike:  { shape: 'frost',    color: 0xcdf3ff, color2: 0x4fd6ff, trailTex: 'spark', trailTint: 0xbfeeff, spin: 0.26, wobble: 0, scale: 1.3, signature: true },
  pk:    { shape: 'glitch',   color: 0xc9a3ff, color2: 0x8a4fff, trailTex: 'spark', trailTint: 0xb98cff, spin: 0.22, wobble: 3, scale: 1.1 },
  wong:  { shape: 'toxic',    color: 0x9bff86, color2: 0x2f8f5a, trailTex: 'dust',  trailTint: 0x6bdf8a, spin: 0.10, wobble: 6, scale: 1.15 },
  ada:   { shape: 'needle',   color: 0xeafcff, color2: 0xafd6ff, trailTex: 'spark', trailTint: 0xdff3ff, spin: 0,    wobble: 0, scale: 1.05 },
  victor:{ shape: 'orb',      color: 0x8fd0ff, color2: 0x3a6ad6, trailTex: 'spark', trailTint: 0x7fb8ff, spin: 0.40, wobble: 0, scale: 1.15 },
};

export function projStyle(id: string): ProjStyle {
  return PROJ_STYLES[id] ?? PROJ_STYLES.jack;
}
