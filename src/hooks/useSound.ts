import { useCallback, useEffect } from 'react';
import {
  playBadgeSound,
  playCorrectSound,
  playLevelUpSound,
  playPowerUpSound,
  playTapSound,
  playTickSound,
  playWrongSound,
  startGamelanLoop,
  stopGamelanLoop,
} from '../utils/sound';

export function useSound(soundEnabled: boolean, musicEnabled: boolean) {
  useEffect(() => {
    if (musicEnabled) {
      startGamelanLoop();
    } else {
      stopGamelanLoop();
    }
    return () => {
      stopGamelanLoop();
    };
  }, [musicEnabled]);

  const correct = useCallback(
    (streak = 1) => playCorrectSound(soundEnabled, streak),
    [soundEnabled]
  );
  const wrong = useCallback(() => playWrongSound(soundEnabled), [soundEnabled]);
  const tick = useCallback(() => playTickSound(soundEnabled), [soundEnabled]);
  const tap = useCallback(() => playTapSound(soundEnabled), [soundEnabled]);
  const powerUp = useCallback(() => playPowerUpSound(soundEnabled), [soundEnabled]);
  const badge = useCallback(() => playBadgeSound(soundEnabled), [soundEnabled]);
  const levelUp = useCallback(() => playLevelUpSound(soundEnabled), [soundEnabled]);

  return {
    correct,
    wrong,
    tick,
    tap,
    powerUp,
    badge,
    levelUp,
  };
}
