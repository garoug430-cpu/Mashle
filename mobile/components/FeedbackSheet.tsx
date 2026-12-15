import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { GameButton } from './GameButton';

interface FeedbackSheetProps {
  visible: boolean;
  isCorrect: boolean;
  correctAnswerText?: string;
  explanation: string;
  onContinue: () => void;
}

export function FeedbackSheet({
  visible,
  isCorrect,
  correctAnswerText,
  explanation,
  onContinue,
}: FeedbackSheetProps) {
  const { colors } = useAuth();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(280);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 220 });
    } else {
      translateY.value = withTiming(300, { duration: 150 });
    }
  }, [visible, translateY]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  const bg = isCorrect ? colors.successSoft : colors.dangerSoft;
  const accent = isCorrect ? colors.success : colors.danger;

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          backgroundColor: bg,
          borderTopColor: accent,
          paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.sm,
        },
        sheetStyle,
      ]}
    >
      <View style={styles.headerRow}>
        <Ionicons
          name={isCorrect ? 'checkmark-circle' : 'close-circle'}
          size={28}
          color={accent}
        />
        <Text style={[TYPOGRAPHY.h2, { color: accent }]}>
          {isCorrect ? 'Benar!' : 'Kurang Tepat'}
        </Text>
      </View>

      {!isCorrect && correctAnswerText ? (
        <View style={styles.correctBox}>
          <Text style={[TYPOGRAPHY.caption, { color: accent }]}>Jawaban benar:</Text>
          <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>{correctAnswerText}</Text>
        </View>
      ) : null}

      <Text style={[TYPOGRAPHY.body, styles.explanation, { color: colors.text }]}>
        {explanation}
      </Text>

      <GameButton
        title="LANJUT"
        variant={isCorrect ? 'success' : 'danger'}
        onPress={onContinue}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: BORDER.thickWidth,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  correctBox: {
    gap: 2,
  },
  explanation: {
    marginBottom: SPACING.xs,
  },
});
