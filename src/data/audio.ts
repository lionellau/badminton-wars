// Audio catalog. All files are CC0 (Juhani Junkala). See AUDIO_ASSETS.md.

export const BGM: Record<string, string> = {
  bgm_menu: 'assets/audio/bgm/bgm_menu.mp3',       // main menu / story
  bgm_select: 'assets/audio/bgm/bgm_select.mp3',   // character + stage select
  bgm_fight: 'assets/audio/bgm/bgm_fight.mp3',     // normal fight
  bgm_boss: 'assets/audio/bgm/bgm_boss.mp3',       // boss fight (Mike Ho)
  bgm_victory: 'assets/audio/bgm/bgm_victory.mp3', // victory / result
};

export const SFX_KEYS = [
  'ui_move', 'ui_confirm', 'ui_cancel', 'round_start', 'fight_start',
  'swing_light', 'swing_heavy', 'hit', 'hit_heavy', 'guard',
  'jump', 'land', 'dash', 'projectile', 'projectile_hit',
  'special', 'super', 'ko', 'timer_warning', 'victory',
] as const;

export const SFX: Record<string, string> = Object.fromEntries(
  SFX_KEYS.map((k) => [k, `assets/audio/sfx/${k}.wav`]),
);
