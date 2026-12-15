import React, { useEffect } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useMotionConfig } from '@/hooks/useMotionConfig';

export function StreakBadge({ streak }: { streak: number }) {
  const { colors } = useAuth();
  const { reducedMotion } = useMotionConfig();
  const active = streak > 0;
  const scale = useSharedValue(1);

  useEffect(() => {
    if (active && !reducedMotion) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.14, { duration: 650, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 650, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      scale.value = 1;
    }
  }, [active, reducedMotion, scale]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Animated.View style={iconStyle}>
        <Ionicons
          name="flame"
          size={20}
          color={active ? colors.primary : colors.textMuted}
        />
      </Animated.View>
      <Text style={[TYPOGRAPHY.h3, { color: active ? colors.primary : colors.textMuted }]}>
        {streak}
      </Text>
    </View>
  );
}

export function XpBadge({ xp }: { xp: number }) {
  const { colors } = useAuth();
  return (
    <View style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Ionicons name="flash" size={18} color={colors.gold} />
      <Text style={[TYPOGRAPHY.h3, { color: colors.gold }]}>{xp}</Text>
    </View>
  );
}

export function HeartCounter({
  hearts,
  nextHeartInSeconds = 0,
}: {
  hearts: number;
  nextHeartInSeconds?: number;
}) {
  const { colors } = useAuth();

  const handlePress = () => {
    if (hearts >= 5) {
      Alert.alert('Nyawa Penuh (5/5)', 'Kamu siap menaklukkan semua soal tanpa batas!');
      return;
    }
    const mins = Math.max(1, Math.ceil(nextHeartInSeconds / 60));
    Alert.alert(
      `Nyawa ${hearts}/5`,
      `Setiap jawaban salah mengurangi 1 nyawa. Nyawa pulih otomatis +1 setiap 30 menit (berikutnya dalam ±${mins} menit).`
    );
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Ionicons
        name="heart"
        size={19}
        color={hearts > 0 ? colors.danger : colors.textMuted}
      />
      <Text style={[TYPOGRAPHY.h3, { color: hearts > 0 ? colors.danger : colors.textMuted }]}>
        {hearts}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs + 1,
    paddingHorizontal: SPACING.sm + 4,
    minHeight: TOUCH_TARGET.minHeight - 8,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
});
