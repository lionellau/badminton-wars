// SFX facade. Primary path = real CC0 audio files via AudioSystem.
// If a file isn't loaded, it falls back to a synthesized blip so the game is never broken.

import { audio } from '../systems/AudioSystem';

export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  muted = false;

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.4;
      this.master.connect(this.ctx.destination);
    } catch { this.ctx = null; }
    return this.ctx;
  }

  unlock() {
    const c = this.ensure();
    if (c && c.state === 'suspended') c.resume();
    audio.unlock();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.4;
    audio.setMuted(this.muted);
    return this.muted;
  }

  // ---- synth fallback primitives ----
  private tone(freq: number, dur: number, type: OscillatorType, vol = 0.3, slideTo?: number, delay = 0) {
    const c = this.ensure();
    if (!c || !this.master || this.muted) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  private noise(dur: number, vol = 0.3, filterFreq = 1200, type: BiquadFilterType = 'bandpass') {
    const c = this.ensure();
    if (!c || !this.master || this.muted) return;
    const t = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const filt = c.createBiquadFilter(); filt.type = type; filt.frequency.value = filterFreq;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur);
  }

  // ---- public SFX (real file first, synth fallback) ----
  swingLight() { if (audio.playSfx('swing_light', 0.8)) return; this.noise(0.16, 0.16, 900, 'bandpass'); }
  swingHeavy() { if (audio.playSfx('swing_heavy', 0.9)) return; this.noise(0.2, 0.2, 600, 'lowpass'); }
  whoosh() { this.swingLight(); }
  hit() { if (audio.playSfx('hit')) return; this.noise(0.12, 0.35, 1800, 'bandpass'); this.tone(160, 0.12, 'sine', 0.3, 80); }
  heavy() { if (audio.playSfx('hit_heavy')) return; this.noise(0.2, 0.4, 700, 'lowpass'); this.tone(90, 0.22, 'sine', 0.45, 45); }
  block() { if (audio.playSfx('guard')) return; this.noise(0.1, 0.25, 3500, 'highpass'); this.tone(520, 0.08, 'square', 0.15, 400); }
  projectile() { if (audio.playSfx('projectile', 0.7)) return; this.tone(420, 0.22, 'sawtooth', 0.22, 900); }
  projectileHit() { if (audio.playSfx('projectile_hit', 0.8)) return; this.hit(); }
  special() { if (audio.playSfx('super', 0.9)) return; this.tone(220, 0.5, 'sawtooth', 0.3, 660); this.noise(0.5, 0.25, 1400, 'bandpass'); }
  jump() { if (audio.playSfx('jump', 0.55)) return; this.tone(280, 0.14, 'sine', 0.18, 620); }
  land() { audio.playSfx('land', 0.5); }
  ko() { if (audio.playSfx('ko')) return; this.tone(300, 0.7, 'sawtooth', 0.4, 70); this.noise(0.5, 0.3, 600, 'lowpass'); }
  roundStart() { if (audio.playSfx('round_start', 0.8)) return; this.tone(880, 0.4, 'sine', 0.3); }
  fightStart() { if (audio.playSfx('fight_start', 0.9)) return; this.tone(660, 0.4, 'square', 0.3, 990); }
  bell() { this.fightStart(); }
  timerWarn() { audio.playSfx('timer_warning', 0.7); }
  select() { if (audio.playSfx('ui_confirm', 0.8)) return; this.tone(660, 0.1, 'square', 0.2, 990); }
  hover() { if (audio.playSfx('ui_move', 0.6)) return; this.tone(440, 0.05, 'square', 0.1); }
  ui() { if (audio.playSfx('ui_cancel', 0.7)) return; this.tone(520, 0.08, 'triangle', 0.18, 720); }
  win() { if (audio.playSfx('victory')) return; [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.25, 'square', 0.22, undefined, i * 0.12)); }
  lose() { if (audio.playSfx('ui_cancel', 0.9)) return; [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.22, undefined, i * 0.14)); }

  // ---- BGM passthrough (kept for compatibility; scenes mostly call audio.playBgm directly) ----
  startMusic(kind: 'menu' | 'battle' | 'boss') {
    audio.playBgm(kind === 'boss' ? 'bgm_boss' : kind === 'battle' ? 'bgm_fight' : 'bgm_menu');
  }
  stopMusic() { audio.stopBgm(); }
}

export const sfx = new Sfx();
