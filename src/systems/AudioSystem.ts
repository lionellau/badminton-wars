import Phaser from 'phaser';
import { BGM, SFX } from '../data/audio';

/**
 * Centralized audio manager (BGM + SFX) built on Phaser's global sound manager.
 * - cross-scene BGM with fade in/out, normal/boss switching
 * - throttled one-shot SFX (prevents the same sound stacking)
 * - master / bgm / sfx volume + mute
 */
class AudioSystem {
  private game: Phaser.Game | null = null;
  private currentKey: string | null = null;
  private currentBgm: Phaser.Sound.BaseSound | null = null;
  private fadeIv: number | null = null;
  private lastSfx: Record<string, number> = {};
  private duckFactor = 1;

  master = 1;
  bgmVol = 0.5;
  sfxVol = 0.85;
  muted = false;

  init(game: Phaser.Game) { this.game = game; }

  /** Queue all audio for loading (call in PreloadScene.preload). */
  preload(scene: Phaser.Scene) {
    for (const k in BGM) if (!scene.cache.audio.has(k)) scene.load.audio(k, BGM[k]);
    for (const k in SFX) {
      const key = 'sfx_' + k;
      if (!scene.cache.audio.has(key)) scene.load.audio(key, SFX[k]);
    }
  }

  private mgr() { return this.game ? this.game.sound : null; }
  private has(key: string) { return !!this.game && this.game.cache.audio.has(key); }
  private bgmTarget() { return this.muted ? 0 : this.bgmVol * this.master * this.duckFactor; }
  private setVol(s: Phaser.Sound.BaseSound, v: number) {
    const anyS = s as unknown as { setVolume?: (n: number) => void; volume: number };
    if (anyS.setVolume) anyS.setVolume(v); else anyS.volume = v;
  }

  /** Play a looping BGM, fading out whatever was playing. No-op if already on this track. */
  playBgm(key: string) {
    const m = this.mgr();
    if (!m) return;
    if (this.currentKey === key && this.currentBgm && this.currentBgm.isPlaying) return;
    const old = this.currentBgm;
    this.currentKey = key;
    this.duckFactor = 1;
    if (!this.has(key)) { this.currentBgm = null; if (old) { try { old.stop(); } catch { /* */ } } return; }
    const snd = m.add(key, { loop: true });
    this.setVol(snd, 0);
    snd.play();
    this.currentBgm = snd;
    this.fade(snd, this.bgmTarget(), 500, old || undefined);
  }

  stopBgm(dur = 400) {
    const snd = this.currentBgm;
    this.currentKey = null; this.currentBgm = null;
    if (snd) this.fade(snd, 0, dur, undefined, true);
  }

  private fade(target: Phaser.Sound.BaseSound, to: number, dur: number, stopOld?: Phaser.Sound.BaseSound, removeSelf = false) {
    if (this.fadeIv !== null) { clearInterval(this.fadeIv); this.fadeIv = null; }
    if (stopOld && stopOld !== target) { try { stopOld.stop(); } catch { /* */ } }
    const steps = Math.max(1, Math.floor(dur / 40));
    const from = (target as unknown as { volume: number }).volume ?? 0;
    let i = 0;
    this.fadeIv = window.setInterval(() => {
      i++;
      const v = from + (to - from) * (i / steps);
      try { this.setVol(target, Math.max(0, v)); } catch { /* */ }
      if (i >= steps) {
        if (this.fadeIv !== null) { clearInterval(this.fadeIv); this.fadeIv = null; }
        if (removeSelf) { try { target.stop(); } catch { /* */ } }
      }
    }, 40);
  }

  /** Briefly lower BGM (e.g. during a super move). */
  duck(ms = 700, factor = 0.3) {
    this.duckFactor = factor;
    if (this.currentBgm) this.setVol(this.currentBgm, this.bgmTarget());
    window.setTimeout(() => {
      this.duckFactor = 1;
      if (this.currentBgm) this.setVol(this.currentBgm, this.bgmTarget());
    }, ms);
  }

  /** One-shot SFX. Returns true if a real sound was played (so callers can skip fallbacks). */
  playSfx(name: string, vol = 1, throttleMs = 55): boolean {
    const m = this.mgr();
    if (!m || this.muted) return false;
    const key = 'sfx_' + name;
    if (!this.has(key)) return false;
    const now = typeof performance !== 'undefined' ? performance.now() : 0;
    if (now - (this.lastSfx[name] || 0) < throttleMs) return true; // throttled, still "handled"
    this.lastSfx[name] = now;
    m.play(key, { volume: this.sfxVol * this.master * vol });
    return true;
  }

  setMuted(mut: boolean) {
    this.muted = mut;
    const m = this.mgr();
    if (m) m.mute = mut;
    if (this.currentBgm) this.setVol(this.currentBgm, this.bgmTarget());
  }
  toggleMuted(): boolean { this.setMuted(!this.muted); return this.muted; }
  setMaster(v: number) { this.master = Phaser.Math.Clamp(v, 0, 1); if (this.currentBgm) this.setVol(this.currentBgm, this.bgmTarget()); }
  setBgmVol(v: number) { this.bgmVol = Phaser.Math.Clamp(v, 0, 1); if (this.currentBgm) this.setVol(this.currentBgm, this.bgmTarget()); }
  setSfxVol(v: number) { this.sfxVol = Phaser.Math.Clamp(v, 0, 1); }

  unlock() {
    const m = this.mgr() as unknown as { locked?: boolean; unlock?: () => void } | null;
    if (m && m.locked && m.unlock) m.unlock();
  }
}

export const audio = new AudioSystem();
