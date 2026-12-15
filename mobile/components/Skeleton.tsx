import React, { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { RADIUS } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

interface SkeletonProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height, borderRadius = RADIUS.card, style }: SkeletonProps) {
  const { colors } = useAuth();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.85, { duration: 750 }), -1, true);
  }, [opacity]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.border,
        },
        animStyle,
        style,
      ]}
    />
  );
}

export function LearningPathSkeleton() {
  return (
    <View style={styles.wrap}>
      <Skeleton height={86} />
      <View style={styles.nodes}>
        <Skeleton width={76} height={76} borderRadius={999} />
        <Skeleton width={76} height={76} borderRadius={999} style={{ marginLeft: 70 }} />
        <Skeleton width={76} height={76} borderRadius={999} style={{ marginRight: 70 }} />
      </View>
      <Skeleton height={86} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    padding: 16,
    gap: 20,
  },
  nodes: {
    alignItems: 'center',
    gap: 24,
  },
});
