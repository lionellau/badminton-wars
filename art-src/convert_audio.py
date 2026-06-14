#!/usr/bin/env python3
"""Convert CC0 source audio (Juhani Junkala packs) into small browser-ready files.
BGM  -> mono MP3 (small, size matters, latency irrelevant)
SFX  -> mono 22.05kHz WAV (tiny, universal, no MP3 encoder latency for snappy hits)
"""
import os, wave, numpy as np, lameenc

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHIP = os.path.join(ROOT, 'art-src/audio/chiptunes')
SBASE = os.path.join(ROOT, 'art-src/audio/sfx512/The Essential Retro Video Game Sound Effects Collection [512 sounds] By Juhani Junkala')
OUT_BGM = os.path.join(ROOT, 'public/assets/audio/bgm')
OUT_SFX = os.path.join(ROOT, 'public/assets/audio/sfx')
os.makedirs(OUT_BGM, exist_ok=True); os.makedirs(OUT_SFX, exist_ok=True)

def read_wav(path):
    w = wave.open(path, 'rb'); ch = w.getnchannels(); sr = w.getframerate(); sw = w.getsampwidth()
    raw = w.readframes(w.getnframes()); w.close()
    if sw == 2:
        a = np.frombuffer(raw, dtype='<i2').astype(np.float32)
    elif sw == 1:
        a = (np.frombuffer(raw, dtype=np.uint8).astype(np.float32) - 128) * 256
    else:
        a = np.frombuffer(raw, dtype='<i4').astype(np.float32) / 65536
    a = a.reshape(-1, ch)
    return a.mean(axis=1), sr  # mono float

def downsample(mono, sr, target):
    if sr <= target: return mono, sr
    n = int(len(mono) * target / sr)
    idx = (np.arange(n) * sr / target).astype(int)
    return mono[idx], target

def write_wav_mono(path, mono, sr):
    s = np.clip(mono, -32768, 32767).astype('<i2')
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(s.tobytes()); w.close()

def write_mp3_mono(path, mono, sr, br):
    s = np.clip(mono, -32768, 32767).astype('<i2')
    enc = lameenc.Encoder(); enc.set_bit_rate(br); enc.set_in_sample_rate(sr); enc.set_channels(1); enc.set_quality(3)
    data = enc.encode(s.tobytes()) + enc.flush()
    open(path, 'wb').write(data)

BGM = [
    ('Juhani Junkala [Retro Game Music Pack] Title Screen.wav', 'bgm_menu'),
    ('Juhani Junkala [Retro Game Music Pack] Level 2.wav', 'bgm_select'),
    ('Juhani Junkala [Retro Game Music Pack] Level 1.wav', 'bgm_fight'),
    ('Juhani Junkala [Retro Game Music Pack] Level 3.wav', 'bgm_boss'),
    ('Juhani Junkala [Retro Game Music Pack] Ending.wav', 'bgm_victory'),
]
for fn, key in BGM:
    mono, sr = read_wav(os.path.join(CHIP, fn))
    mono, sr = downsample(mono, sr, 32000)
    write_mp3_mono(os.path.join(OUT_BGM, key + '.mp3'), mono, sr, 96)
    print('bgm', key)

SFX = {
    'ui_move': 'General Sounds/Menu Sounds/sfx_menu_move1.wav',
    'ui_confirm': 'General Sounds/Menu Sounds/sfx_menu_select1.wav',
    'ui_cancel': 'General Sounds/Simple Bleeps/sfx_sounds_Blip2.wav',
    'round_start': 'General Sounds/Fanfares/sfx_sounds_fanfare1.wav',
    'fight_start': 'Explosions/Shortest/sfx_exp_shortest_hard3.wav',
    'swing_light': 'Weapons/Melee/sfx_wpn_punch1.wav',
    'swing_heavy': 'Weapons/Melee/sfx_wpn_sword1.wav',
    'hit': 'General Sounds/Impacts/sfx_sounds_impact1.wav',
    'hit_heavy': 'General Sounds/Impacts/sfx_sounds_impact6.wav',
    'guard': 'General Sounds/Impacts/sfx_sounds_impact11.wav',
    'jump': 'Movement/Jumping and Landing/sfx_movement_jump1.wav',
    'land': 'Movement/Jumping and Landing/sfx_movement_jump10_landing.wav',
    'dash': 'Weapons/Lasers/sfx_wpn_laser5.wav',
    'projectile': 'Weapons/Lasers/sfx_wpn_laser1.wav',
    'projectile_hit': 'General Sounds/Impacts/sfx_sounds_impact3.wav',
    'special': 'Weapons/Lasers/sfx_wpn_laser8.wav',
    'super': 'Weapons/Lasers/sfx_wpn_laser12.wav',
    'ko': 'Death Screams/Human/sfx_deathscream_human1.wav',
    'timer_warning': 'General Sounds/Simple Bleeps/sfx_sounds_Blip8.wav',
    'victory': 'General Sounds/Fanfares/sfx_sounds_fanfare3.wav',
}
miss = []
for key, rel in SFX.items():
    src = os.path.join(SBASE, rel)
    if not os.path.exists(src):
        miss.append(rel); continue
    mono, sr = read_wav(src)
    mono, sr = downsample(mono, sr, 22050)
    write_wav_mono(os.path.join(OUT_SFX, key + '.wav'), mono, sr)
print('sfx written', len(SFX) - len(miss), 'missing:', miss)
