import { Howl } from 'howler';
import { useMemo, useEffect } from 'react';

const SOUNDS = {
  move: 'https://github.com/clarkerubber/lichess-sounds/raw/master/standard/Move.ogg',
  capture: 'https://github.com/clarkerubber/lichess-sounds/raw/master/standard/Capture.ogg',
  check: 'https://github.com/clarkerubber/lichess-sounds/raw/master/standard/Check.ogg',
  gameOver: 'https://github.com/clarkerubber/lichess-sounds/raw/master/standard/Victory.ogg',
  draw: 'https://github.com/clarkerubber/lichess-sounds/raw/master/standard/GenericNotify.ogg',
};

export function useSoundEffects() {
  const soundMap = useMemo(() => {
    return {
      move: new Howl({ src: [SOUNDS.move], volume: 0.5 }),
      capture: new Howl({ src: [SOUNDS.capture], volume: 0.6 }),
      check: new Howl({ src: [SOUNDS.check], volume: 0.7 }),
      gameOver: new Howl({ src: [SOUNDS.gameOver], volume: 0.8 }),
      draw: new Howl({ src: [SOUNDS.draw], volume: 0.6 }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(soundMap).forEach(s => s.unload());
    };
  }, [soundMap]);

  return {
    playMove: () => soundMap.move.play(),
    playCapture: () => soundMap.capture.play(),
    playCheck: () => soundMap.check.play(),
    playGameOver: () => soundMap.gameOver.play(),
    playDraw: () => soundMap.draw.play(),
  };
}
