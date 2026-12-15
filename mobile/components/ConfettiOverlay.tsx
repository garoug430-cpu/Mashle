import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useAuth } from '@/context/AuthContext';
import { useMotionConfig } from '@/hooks/useMotionConfig';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface ParticleSpec {
  id: number;
  x: number;
  size: number;
  colorIndex: number;
  delay: number;
  driftX: number;
  duration: number;
}

const PARTICLES: ParticleSpec[] = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: ((i * 37) % 94) * (SCREEN_W / 100),
  size: 8 + (i % 4) * 3,
  colorIndex: i,
  delay: (i % 7) * 90,
  driftX: (i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 8),
  duration: 1700 + (i % 5) * 240,
}));

function ConfettiPiece({ spec, color }: { spec: ParticleSpec; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      spec.delay,
      withTiming(1, { duration: spec.duration, easing: Easing.out(Easing.quad) })
    );
  }, [progress, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.85 ? 1 : Math.max(0, (1 - progress.value) * 6.5),
    transform: [
      { translateY: -20 + progress.value * (SCREEN_H * 0.72) },
      { translateX: Math.sin(progress.value * Math.PI * 3) * spec.driftX },
      { rotate: `${progress.value * 540}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: spec.x,
          top: 0,
          width: spec.size,
          height: spec.size * 0.65,
          borderRadius: 3,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function ConfettiOverlay({ active }: { active: boolean }) {
  const { colors } = useAuth();
  const { reducedMotion } = useMotionConfig();

  if (!active || reducedMotion) return null;
  const palette = colors.confettiPalette;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {PARTICLES.map((p) => (
        <ConfettiPiece
          key={p.id}
          spec={p}
          color={palette[p.colorIndex % palette.length]!}
        />
      ))}
    </View>
  );
}
