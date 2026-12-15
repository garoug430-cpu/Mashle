import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { MUSCLE_LABELS_ID } from '@/components/MuscleMap';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import type { Exercise } from '@/types';

interface DraggableExerciseChipProps {
  exercise: Exercise;
  recommended: boolean;
  alreadyAdded?: boolean;
  onDragStart: (exercise: Exercise, absX: number, absY: number) => void;
  onDragMove: (absX: number, absY: number) => void;
  onDragEnd: (exercise: Exercise, absX: number, absY: number) => void;
  onQuickAdd: (exercise: Exercise) => void;
  onPreview: (exercise: Exercise) => void;
}

/**
 * Kartu gerakan ringkas yang dapat digeser ke atas ke panel latihan
 * atau langsung ditambahkan dengan tombol "+".
 */
export const DraggableExerciseChip = React.memo(function DraggableExerciseChip({
  exercise,
  recommended,
  alreadyAdded,
  onDragStart,
  onDragMove,
  onDragEnd,
  onQuickAdd,
  onPreview,
}: DraggableExerciseChipProps) {
  const { colors } = useAuth();
  const isDragging = useSharedValue(0);

  const accentColor =
    exercise.category === 'warmup'
      ? colors.info
      : exercise.category === 'cooldown'
      ? colors.purple
      : colors.primary;

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY(-10)
        .failOffsetX([-20, 20])
        .onStart((e) => {
          isDragging.value = withSpring(1);
          runOnJS(onDragStart)(exercise, e.absoluteX, e.absoluteY);
        })
        .onUpdate((e) => {
          runOnJS(onDragMove)(e.absoluteX, e.absoluteY);
        })
        .onEnd((e) => {
          isDragging.value = withSpring(0);
          runOnJS(onDragEnd)(exercise, e.absoluteX, e.absoluteY);
        })
        .onFinalize(() => {
          isDragging.value = withSpring(0);
        }),
    [exercise, isDragging, onDragEnd, onDragMove, onDragStart]
  );

  const animStyle = useAnimatedStyle(() => ({
    opacity: isDragging.value > 0.5 ? 0.35 : 1,
    transform: [{ scale: 1 - isDragging.value * 0.04 }],
  }));

  const muscleLabel = exercise.primaryMuscles
    .slice(0, 2)
    .map((m) => MUSCLE_LABELS_ID[m] ?? m)
    .join(' • ');

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: colors.surfaceElevated,
            borderColor: alreadyAdded ? colors.success : colors.border,
            borderBottomColor: accentColor,
          },
          animStyle,
        ]}
      >
        <Pressable onPress={() => onPreview(exercise)} style={styles.content}>
          <View style={styles.headerRow}>
            <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text, flex: 1 }]} numberOfLines={2}>
              {exercise.name}
            </Text>
            {recommended ? (
              <View style={[styles.dot, { backgroundColor: colors.success }]} />
            ) : null}
          </View>
          <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]} numberOfLines={1}>
            {muscleLabel || 'Seluruh tubuh'}
          </Text>
        </Pressable>

        <View style={styles.footer}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>
            {recommended ? 'Saran pemula' : 'Ketuk detail'}
          </Text>
          <Pressable
            onPress={() => onQuickAdd(exercise)}
            hitSlop={8}
            accessibilityLabel={`Tambah ${exercise.name}`}
            style={[
              styles.addBtn,
              { backgroundColor: alreadyAdded ? colors.successSoft : accentColor },
            ]}
          >
            <Ionicons
              name={alreadyAdded ? 'checkmark' : 'add'}
              size={18}
              color={alreadyAdded ? colors.success : colors.white}
            />
          </Pressable>
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  card: {
    width: 172,
    borderRadius: RADIUS.card - 2,
    borderWidth: BORDER.cardWidth,
    borderBottomWidth: 4,
    padding: SPACING.sm + 4,
    justifyContent: 'space-between',
    gap: 8,
  },
  content: {
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
