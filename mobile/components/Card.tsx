import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { BORDER, RADIUS, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  accentColor?: string;
}

export function Card({ children, style, accentColor }: CardProps) {
  const { colors } = useAuth();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: accentColor ?? colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
  },
});
