import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/context/AuthContext';
import { playGameSound } from '@/utils/sound';

export function useGameFeedback() {
  const { user } = useAuth();
  const hapticsEnabled = user?.preferences?.hapticsEnabled !== false;
  const soundEnabled = user?.preferences?.soundEnabled !== false;

  const triggerTap = useCallback(() => {
    if (hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    }
    playGameSound('tap', soundEnabled);
  }, [hapticsEnabled, soundEnabled]);

  const triggerCorrect = useCallback(() => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    playGameSound('correct', soundEnabled);
  }, [hapticsEnabled, soundEnabled]);

  const triggerWrong = useCallback(() => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    }
    playGameSound('wrong', soundEnabled);
  }, [hapticsEnabled, soundEnabled]);

  const triggerCelebrate = useCallback(() => {
    if (hapticsEnabled) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    playGameSound('celebrate', soundEnabled);
  }, [hapticsEnabled, soundEnabled]);

  return { triggerTap, triggerCorrect, triggerWrong, triggerCelebrate };
}
