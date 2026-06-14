// Global game constants and tuning values.

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const GROUND_Y = 478;       // y-coordinate of the floor (feet rest here)
export const GRAVITY = 1900;       // px/s^2
export const ROUND_TIME = 90;      // seconds (per the spec)

export const FIGHTER_W = 70;       // logical body width (for hurtbox)
export const FIGHTER_H = 140;      // logical body height
export const TEX_W = 96;           // texture canvas width (room for limbs)
export const TEX_H = 150;          // texture canvas height

export const STAGE_LEFT = 70;      // play-area bounds
export const STAGE_RIGHT = GAME_WIDTH - 70;

export const MAX_METER = 100;
export const SPECIAL_COST = 50;

// Global damage multiplier — tunes how long rounds last. Lower = longer,
// more readable fights where the 90s timer and blocking actually matter.
// 0.75 = 1.5× the previous 0.5 tuning, for faster matches.
export const DAMAGE_SCALE = 0.75;

// Player 1 keyboard bindings (CPU is player 2 and drives the same intent struct).
export const KEYS = {
  left: ['LEFT', 'A'],
  right: ['RIGHT', 'D'],
  up: ['UP', 'W'],
  down: ['DOWN', 'S'],
  light: ['J'],
  heavy: ['K'],
  projectile: ['U'],
  special: ['I'],
  guard: ['L'],
} as const;

export type IntentKey = keyof typeof KEYS;

// Shared UI palette
export const UI = {
  heroWarm: 0xffb13b,
  heroWarm2: 0xff6a2b,
  villainCold: 0x4fd6ff,
  villainCold2: 0x7a5cff,
  hpFull: 0x46e36b,
  hpMid: 0xffd34d,
  hpLow: 0xff4d4d,
  hpBack: 0x2a1622,
  meter: 0x49e0ff,
  meterFull: 0xfff06a,
  panel: 0x120a1c,
  text: '#ffffff',
  textWarm: '#ffd76a',
  textCold: '#9fe8ff',
};
