import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { useMotionConfig } from '@/hooks/useMotionConfig';
import type { LevelSummary } from '@/types';

interface LevelNodeProps {
  level: LevelSummary;
  unitColor: string;
  offsetX: number; // zig-zag horizontal offset
  onPress: (level: LevelSummary) => void;
}

function getLevelIconName(icon: string): keyof typeof Ionicons.glyphMap {
  const map: Record<string, keyof typeof Ionicons.glyphMap> = {
    sparkles: 'sparkles',
    heart: 'heart',
    shield: 'shield-checkmark',
    sun: 'sunny',
    activity: 'pulse',
    'check-circle': 'checkmark-circle',
    'arrow-up-circle': 'arrow-up-circle',
    footprints: 'footsteps',
    zap: 'flash',
    wind: 'leaf',
    feather: 'flower',
    moon: 'moon',
    'battery-charging': 'battery-charging',
    egg: 'nutrition',
    clock: 'time',
    calendar: 'calendar',
    'trending-up': 'trending-up',
    award: 'trophy',
  };
  return map[icon] ?? 'barbell';
}

export function LevelNode({ level, unitColor, offsetX, onPress }: LevelNodeProps) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const { reducedMotion } = useMotionConfig();
  const pulseScale = useSharedValue(1);
  const pressShift = useSharedValue(0);

  const isActive = level.status === 'active';
  const isCompleted = level.status === 'completed';
  const isLocked = level.status === 'locked';

  useEffect(() => {
    if (isActive && !reducedMotion) {
      pulseScale.value = withRepeat(
        withTiming(1.12, { duration: 900, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
    }
  }, [isActive, pulseScale, reducedMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressShift.value * 5 }],
  }));

  const bgColor = isLocked ? colors.disabled : unitColor;
  const shadowColor = isLocked ? colors.disabledShadow : colors.shadowOverlay;
  const iconColor = isLocked ? colors.disabledText : colors.white;

  return (
    <View style={[styles.container, { transform: [{ translateX: offsetX }] }]}>
      {isActive ? (
        <View style={[styles.startPill, { backgroundColor: colors.surfaceElevated, borderColor: unitColor }]}>
          <Text style={[TYPOGRAPHY.micro, { color: unitColor, letterSpacing: 1 }]}>MULAI</Text>
        </View>
      ) : null}

      <View style={styles.nodeWrapper}>
        {isActive ? (
          <Animated.View
            style={[
              styles.pulseRing,
              { borderColor: unitColor, backgroundColor: `${unitColor}22` },
              pulseStyle,
            ]}
          />
        ) : null}

        <View style={[styles.shadowCircle, { backgroundColor: isLocked ? colors.disabledShadow : shadowColor }]} />

        <Pressable
          onPressIn={() => {
            if (!isLocked) pressShift.value = withSpring(1, { damping: 16, stiffness: 300 });
          }}
          onPressOut={() => {
            pressShift.value = withSpring(0, { damping: 14, stiffness: 250 });
          }}
          onPress={() => {
            triggerTap();
            onPress(level);
          }}
          accessibilityRole="button"
          accessibilityLabel={`Level ${level.title}`}
        >
          <Animated.View
            style={[
              styles.faceCircle,
              {
                backgroundColor: bgColor,
                borderColor: isCompleted ? colors.gold : colors.white,
              },
              faceStyle,
            ]}
          >
            <Ionicons
              name={isLocked ? 'lock-closed' : getLevelIconName(level.icon)}
              size={30}
              color={iconColor}
            />
          </Animated.View>
        </Pressable>
      </View>

      <Text
        style={[
          TYPOGRAPHY.caption,
          styles.title,
          { color: isLocked ? colors.textMuted : colors.text },
        ]}
        numberOfLines={2}
      >
        {level.title}
      </Text>

      {isCompleted ? (
        <View style={styles.starsRow}>
          {[1, 2, 3].map((n) => (
            <Ionicons
              key={n}
              name={n <= level.stars ? 'star' : 'star-outline'}
              size={16}
              color={n <= level.stars ? colors.gold : colors.textMuted}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 150,
    marginVertical: SPACING.sm + 2,
  },
  startPill: {
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
    marginBottom: SPACING.sm,
  },
  nodeWrapper: {
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.thickWidth,
  },
  shadowCircle: {
    position: 'absolute',
    top: 6,
    width: 74,
    height: 74,
    borderRadius: RADIUS.chip,
  },
  faceCircle: {
    width: 74,
    height: 74,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.thickWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
  },
});
