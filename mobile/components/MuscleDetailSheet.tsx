import React, { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BORDER, ELEVATION, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import type { MuscleAnatomySpec } from '@/data/muscles';
import { useMotionConfig } from '@/hooks/useMotionConfig';
import type { Exercise, MuscleRecoveryInfo, MuscleRecoveryStatus } from '@/types';

interface MuscleDetailSheetProps {
  visible: boolean;
  muscleSpec: MuscleAnatomySpec | null;
  recoveryInfo: MuscleRecoveryInfo | null;
  relatedExercises: Exercise[];
  onClose: () => void;
}

export function MuscleDetailSheet({
  visible,
  muscleSpec,
  recoveryInfo,
  relatedExercises,
  onClose,
}: MuscleDetailSheetProps) {
  const { colors, isDark } = useAuth();
  const { duration, springConfig } = useMotionConfig();
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(420);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, springConfig);
    } else {
      translateY.value = withTiming(420, { duration: duration(160) });
    }
  }, [duration, springConfig, translateY, visible]);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible || !muscleSpec) return null;

  const status: MuscleRecoveryStatus = recoveryInfo?.status ?? 'siap';
  const statusPalette =
    status === 'lelah'
      ? { label: 'Lelah', bg: colors.dangerSoft, fg: colors.danger }
      : status === 'hampir_pulih'
      ? { label: 'Hampir Pulih', bg: colors.goldSoft, fg: colors.gold }
      : { label: 'Siap Dilatih', bg: colors.successSoft, fg: colors.success };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
          <BlurView
            intensity={28}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} />
        </Pressable>

        <Animated.View
          style={[
            styles.sheet,
            ELEVATION.md,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.sm,
            },
            sheetStyle,
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />

          <View style={styles.headRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>{muscleSpec.nameId}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.info, fontStyle: 'italic' }]}>
                {muscleSpec.nameLatin}
              </Text>
            </View>

            <View style={[styles.statusPill, { backgroundColor: statusPalette.bg }]}>
              <Text style={[TYPOGRAPHY.micro, { color: statusPalette.fg }]}>
                {statusPalette.label}
              </Text>
            </View>

            <Pressable onPress={onClose} style={styles.closeBtn} accessibilityLabel="Tutup detail otot">
              <Ionicons name="close" size={24} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView style={styles.scrollBody} contentContainerStyle={{ gap: SPACING.md }}>
            <Text style={[TYPOGRAPHY.body, { color: colors.text }]}>{muscleSpec.functionText}</Text>

            {recoveryInfo ? (
              <View style={[styles.recoveryBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.recHead}>
                  <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>Status Pemulihan</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: statusPalette.fg }]}>
                    {recoveryInfo.recoveryPercent}%
                  </Text>
                </View>
                <View style={[styles.recTrack, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.recFill,
                      { width: `${recoveryInfo.recoveryPercent}%`, backgroundColor: statusPalette.fg },
                    ]}
                  />
                </View>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                  Estimasi pulih penuh {recoveryInfo.recoveryHours} jam
                  {recoveryInfo.hoursRemaining > 0 ? ` • sisa ±${recoveryInfo.hoursRemaining} jam` : ' • siap dilatih'}
                </Text>
              </View>
            ) : null}

            <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>
              Gerakan yang Melatih ({relatedExercises.length})
            </Text>

            <View style={{ gap: SPACING.sm }}>
              {relatedExercises.slice(0, 4).map((ex) => (
                <Pressable
                  key={ex.id}
                  onPress={() => {
                    onClose();
                    router.push(`/exercises/${ex.slug}`);
                  }}
                  style={[styles.exRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Ionicons name="barbell-outline" size={20} color={colors.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>{ex.name}</Text>
                    <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                      {ex.primaryMuscles.includes(muscleSpec.backendSlug)
                        ? 'Target Utama'
                        : 'Otot Pendukung'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    borderTopWidth: BORDER.thickWidth,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm + 2,
    maxHeight: '78%',
    gap: SPACING.sm,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: RADIUS.chip,
    alignSelf: 'center',
    marginBottom: SPACING.xs,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusPill: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.chip,
  },
  closeBtn: {
    minWidth: TOUCH_TARGET.minWidth,
    minHeight: TOUCH_TARGET.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    marginTop: SPACING.xs,
  },
  recoveryBox: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    gap: SPACING.xs + 2,
  },
  recHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  recTrack: {
    height: 10,
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
  },
  recFill: {
    height: '100%',
    borderRadius: RADIUS.chip,
  },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    minHeight: TOUCH_TARGET.minHeight,
  },
});
