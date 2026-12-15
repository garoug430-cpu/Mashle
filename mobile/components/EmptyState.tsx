import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { GameButton } from './GameButton';
import { Mascot, type MascotMood } from './Mascot';

interface EmptyStateProps {
  title: string;
  message: string;
  mood?: MascotMood;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  message,
  mood = 'sad',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors } = useAuth();

  return (
    <View style={styles.container}>
      <Mascot mood={mood} size={116} />
      <Text style={[TYPOGRAPHY.h2, styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[TYPOGRAPHY.body, styles.message, { color: colors.textMuted }]}>{message}</Text>
      {actionLabel && onAction ? (
        <View style={styles.btnWrap}>
          <GameButton title={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  title: {
    textAlign: 'center',
    marginTop: SPACING.sm,
  },
  message: {
    textAlign: 'center',
    maxWidth: 300,
  },
  btnWrap: {
    width: 220,
    marginTop: SPACING.md,
  },
});
