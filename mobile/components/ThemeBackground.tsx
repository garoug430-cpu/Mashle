import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { DARK_COLORS, LIGHT_COLORS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useMotionConfig } from '@/hooks/useMotionConfig';

/**
 * Wrapper latar dengan transisi warna halus saat pengguna mengganti Mode Terang ↔ Gelap.
 */
export function ThemeBackground({ children }: { children: React.ReactNode }) {
  const { isDark } = useAuth();
  const { duration } = useMotionConfig();
  const progress = useSharedValue(isDark ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(isDark ? 1 : 0, { duration: duration(280) });
  }, [duration, isDark, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [LIGHT_COLORS.background, DARK_COLORS.background]
    ),
  }));

  return <Animated.View style={[styles.root, animatedStyle]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
