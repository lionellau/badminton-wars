import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './config';
import { sfx } from './core/Sfx';
import { audio } from './systems/AudioSystem';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TitleScene } from './scenes/TitleScene';
import { StoryScene } from './scenes/StoryScene';
import { CharacterSelectScene } from './scenes/CharacterSelectScene';
import { ModeSelectScene } from './scenes/ModeSelectScene';
import { StageSelectScene } from './scenes/StageSelectScene';
import { FightScene } from './scenes/FightScene';
import { ResultScene } from './scenes/ResultScene';
import { EndingScene } from './scenes/EndingScene';
import { GameOverScene } from './scenes/GameOverScene';
import { VictoryVideoScene } from './scenes/VictoryVideoScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#07070d',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  scene: [
    BootScene, PreloadScene, TitleScene, StoryScene,
    CharacterSelectScene, ModeSelectScene, StageSelectScene,
    FightScene, ResultScene, EndingScene, GameOverScene, VictoryVideoScene,
  ],
};

const game = new Phaser.Game(config);
audio.init(game);

// Dev-only hook for automated testing/inspection (stripped from production builds).
if ((import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
  (window as unknown as { __game: Phaser.Game }).__game = game;
}

// Unlock the Web Audio context on the first user gesture (browser requirement).
const unlock = () => sfx.unlock();
window.addEventListener('pointerdown', unlock, { once: false });
window.addEventListener('keydown', unlock, { once: false });
