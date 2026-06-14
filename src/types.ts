// Shared type definitions for the data-driven character/stage system.

export type Side = 'hero' | 'villain';

export interface Palette {
  outfit: number;     // main outfit color
  outfitDark: number; // shaded outfit
  accent: number;     // energy / glow / trim color (the character's "theme" color)
  skin: number;
  hair: number;
}

export type MoveKind = 'melee' | 'projectile';

export interface MoveDef {
  name: string;
  damage: number;
  startup: number;   // ms before the hitbox becomes active
  active: number;    // ms the hitbox stays active
  recovery: number;  // ms of lag after active
  knockback: number; // horizontal impulse applied to target (px/s)
  knockup: number;   // vertical impulse (px/s, positive = up)
  hitstun: number;   // ms the target is stunned
  reach: number;     // distance in front of the fighter where the hitbox starts
  range: number;     // hitbox width
  vsize: number;     // hitbox height
  voffset: number;   // vertical center offset from fighter center (negative = up)
  meterGain: number; // meter gained on connect
  meterCost: number; // meter required/consumed
  hitstop: number;   // ms of freeze on hit (impact feel)
}

export interface ProjectileDef {
  name: string;
  damage: number;
  speed: number;     // px/s
  startup: number;   // ms before spawn
  cooldown: number;  // ms before it can be thrown again
  hitstun: number;
  knockback: number;
  knockup: number;
  radius: number;
  lifespan: number;  // ms before despawn
  meterGain: number;
  meterCost: number;
}

export interface Stats {
  maxHp: number;
  walkSpeed: number; // px/s
  jumpV: number;     // initial jump velocity (px/s)
  weight: number;    // knockback resistance multiplier (1 = normal)
}

export interface CharacterDef {
  id: string;
  name: string;
  side: Side;
  title: string;
  archetype: string;
  bio: string;
  vfxTheme: string;
  quote: string;
  palette: Palette;
  stats: Stats;
  scale?: number;       // sprite render scale (boss/bruisers bigger, rushdown leaner)
  signature?: boolean;  // leads (Jack/Mike) get a 鬥氣 battle aura
  frameColor?: number;  // select-screen frame/portrait color (boss Mike = red); defaults to accent
  light: MoveDef;       // basic attack
  heavy: MoveDef;       // close-range skill
  projectile: ProjectileDef; // projectile / energy skill
  special: MoveDef;     // special / super move
  superProjectiles: number;  // extra projectiles fired during the special (0 = none)
}

export interface StageDef {
  id: string;
  name: string;
  subtitle: string;
  mood: Side | 'neutral';
  // colors used by the procedural background painter
  sky: [number, number];     // gradient top/bottom
  accent: number;
  floor: number;
  floorDark: number;
  hidden?: boolean;
}
