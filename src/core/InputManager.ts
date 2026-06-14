import Phaser from 'phaser';
import { KEYS, IntentKey } from '../config';

export interface Intent {
  left: boolean; right: boolean; up: boolean; down: boolean;
  light: boolean; heavy: boolean; projectile: boolean; special: boolean; guard: boolean;
}

export interface InputState {
  held: Intent;     // currently down
  pressed: Intent;  // true only on the frame it went down (edge)
}

export function blankIntent(): Intent {
  return { left: false, right: false, up: false, down: false, light: false, heavy: false, projectile: false, special: false, guard: false };
}

const INTENT_KEYS = Object.keys(KEYS) as IntentKey[];

/** Keyboard -> Intent for Player 1. The CPU produces the same struct via AIController. */
export class InputManager {
  private keys: Record<string, Phaser.Input.Keyboard.Key[]> = {};
  private prev = blankIntent();
  state: InputState = { held: blankIntent(), pressed: blankIntent() };

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard!;
    for (const intent of INTENT_KEYS) {
      this.keys[intent] = (KEYS[intent] as readonly string[]).map((name) => kb.addKey(name, false));
    }
    // Stop arrow keys / space from scrolling the page
    kb.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
  }

  update() {
    const held = blankIntent();
    for (const intent of INTENT_KEYS) {
      held[intent] = this.keys[intent].some((k) => k.isDown);
    }
    const pressed = blankIntent();
    for (const intent of INTENT_KEYS) {
      pressed[intent] = held[intent] && !this.prev[intent];
    }
    this.state.held = held;
    this.state.pressed = pressed;
    this.prev = held;
  }
}
