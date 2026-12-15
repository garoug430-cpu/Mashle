import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useMotionConfig } from '@/hooks/useMotionConfig';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface TimerRingProps {
  totalSeconds: number;
  remainingSeconds: number;
  size?: number;
  accentColor?: string;
}

/**
 * Cincin hitung mundur SVG dengan animasi strokeDashoffset mulus di UI thread.
 */
export function TimerRing({
  totalSeconds,
  remainingSeconds,
  size = 118,
  accentColor,
}: TimerRingProps) {
  const { colors } = useAuth();
  const { duration } = useMotionConfig();
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringColor = accentColor ?? colors.info;

  const targetRatio =
    totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  const animatedRatio = useSharedValue(targetRatio);

  useEffect(() => {
    animatedRatio.value = withTiming(targetRatio, {
      duration: duration(850),
      easing: Easing.linear,
    });
  }, [animatedRatio, duration, targetRatio]);

  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedRatio.value),
  }));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={circleProps}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[TYPOGRAPHY.h1, { color: colors.text }]}>{remainingSeconds}d</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
