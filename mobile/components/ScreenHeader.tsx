import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { BORDER, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

/**
 * Header layar standar yang dapat dipakai ulang di semua halaman detail,
 * menjamin area sentuh tombol kembali minimal 48x48px.
 */
export function ScreenHeader({ title, subtitle, onBack, rightSlot }: ScreenHeaderProps) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();

  const handleBack = () => {
    triggerTap();
    if (onBack) onBack();
    else router.back();
  };

  return (
    <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
      <Pressable
        onPress={handleBack}
        style={styles.backBtn}
        accessibilityRole="button"
        accessibilityLabel="Kembali"
      >
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </Pressable>

      <View style={styles.titleBox}>
        <Text style={[TYPOGRAPHY.h2, { color: colors.text }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightBox}>{rightSlot}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderBottomWidth: BORDER.cardWidth,
    minHeight: 56,
  },
  backBtn: {
    minWidth: TOUCH_TARGET.minWidth,
    minHeight: TOUCH_TARGET.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBox: {
    flex: 1,
    alignItems: 'center',
  },
  rightBox: {
    minWidth: TOUCH_TARGET.minWidth,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
