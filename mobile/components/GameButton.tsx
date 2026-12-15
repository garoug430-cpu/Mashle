import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';

export type GameButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'disabled';

interface GameButtonProps {
  title: string;
  onPress: () => void;
  variant?: GameButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export function GameButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  icon,
}: GameButtonProps) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const pressed = useSharedValue(0);

  const effectiveVariant: GameButtonVariant = disabled ? 'disabled' : variant;

  const palette = (() => {
    switch (effectiveVariant) {
      case 'secondary':
        return {
          bg: colors.surfaceElevated,
          shadow: colors.border,
          border: colors.border,
          text: colors.text,
        };
      case 'success':
        return {
          bg: colors.success,
          shadow: colors.successShadow,
          border: colors.successShadow,
          text: colors.white,
        };
      case 'danger':
        return {
          bg: colors.danger,
          shadow: colors.dangerShadow,
          border: colors.dangerShadow,
          text: colors.white,
        };
      case 'disabled':
        return {
          bg: colors.disabled,
          shadow: colors.disabledShadow,
          border: colors.disabledShadow,
          text: colors.disabledText,
        };
      case 'primary':
      default:
        return {
          bg: colors.primary,
          shadow: colors.primaryShadow,
          border: colors.primaryShadow,
          text: colors.white,
        };
    }
  })();

  const animatedFaceStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: pressed.value * BORDER.buttonShadowDepth },
      { scale: 1 - pressed.value * 0.015 },
    ],
  }));

  const handlePressIn = () => {
    if (disabled || loading) return;
    pressed.value = withSpring(1, { damping: 18, stiffness: 320 });
  };

  const handlePressOut = () => {
    pressed.value = withSpring(0, { damping: 14, stiffness: 260 });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    triggerTap();
    onPress();
  };

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.shadowBase, { backgroundColor: palette.shadow }]} />
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <Animated.View
          style={[
            styles.face,
            {
              backgroundColor: palette.bg,
              borderColor: effectiveVariant === 'secondary' ? palette.border : palette.bg,
            },
            animatedFaceStyle,
          ]}
        >
          {loading ? (
            <ActivityIndicator color={palette.text} />
          ) : (
            <View style={styles.contentRow}>
              {icon}
              <Text style={[TYPOGRAPHY.button, { color: palette.text }]} numberOfLines={1}>
                {title.toUpperCase()}
              </Text>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 56,
    position: 'relative',
    justifyContent: 'flex-start',
  },
  shadowBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: BORDER.buttonShadowDepth,
    height: 52,
    borderRadius: RADIUS.button,
  },
  face: {
    height: 52,
    borderRadius: RADIUS.button,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
});
