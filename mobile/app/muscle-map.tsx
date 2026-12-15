import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  type ListRenderItemInfo,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { MuscleDetailSheet } from '@/components/MuscleDetailSheet';
import { MuscleMap } from '@/components/MuscleMap';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY, type ThemeColors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import {
  ANATOMICAL_MUSCLES,
  BACKEND_TO_DISPLAY_ID,
  type BackendMuscleSlug,
  type MuscleAnatomySpec,
} from '@/data/muscles';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { Exercise, MuscleRecoveryInfo, MuscleRecoveryStatus } from '@/types';

const EX_ROW_HEIGHT = 72;
const EX_ROW_GAP = SPACING.sm + 4; // 12

function getStatusBadge(colors: ThemeColors, status?: MuscleRecoveryStatus) {
  if (status === 'lelah') return { label: 'Lelah', bg: colors.dangerSoft, fg: colors.danger };
  if (status === 'hampir_pulih') {
    return { label: 'Hampir Pulih', bg: colors.goldSoft, fg: colors.gold };
  }
  return { label: 'Siap Dilatih', bg: colors.successSoft, fg: colors.success };
}

export default function MuscleMapScreen() {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const [muscles, setMuscles] = useState<MuscleRecoveryInfo[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [selectedId, setSelectedId] = useState<string>('pectoralis');
  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [recRes, exRes] = await Promise.all([
        apiRequest<{ muscles: MuscleRecoveryInfo[] }>('/recovery'),
        apiRequest<{ exercises: Exercise[] }>('/exercises', {}, false),
      ]);
      setMuscles(recRes.muscles);
      setExercises(exRes.exercises);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat peta otot.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const { recoveryMap, readyCount, recoveringCount, tiredCount } = useMemo(() => {
    const map: Record<string, MuscleRecoveryStatus> = {};
    let ready = 0;
    let recovering = 0;
    let tired = 0;
    for (const m of muscles) {
      map[m.slug] = m.status;
      if (m.status === 'siap') ready += 1;
      else if (m.status === 'hampir_pulih') recovering += 1;
      else if (m.status === 'lelah') tired += 1;
    }
    return { recoveryMap: map, readyCount: ready, recoveringCount: recovering, tiredCount: tired };
  }, [muscles]);

  const selectedSpec = useMemo(
    () => ANATOMICAL_MUSCLES.find((m) => m.id === selectedId) ?? ANATOMICAL_MUSCLES[2]!,
    [selectedId]
  );

  const selectedRecovery = useMemo(
    () => muscles.find((m) => m.slug === selectedSpec.backendSlug) ?? null,
    [muscles, selectedSpec.backendSlug]
  );

  const relatedExercises = useMemo(
    () =>
      exercises.filter(
        (e) =>
          e.primaryMuscles.includes(selectedSpec.backendSlug) ||
          e.secondaryMuscles.includes(selectedSpec.backendSlug)
      ),
    [exercises, selectedSpec.backendSlug]
  );

  const handleSelectAnatomical = useCallback(
    (backendSlug: string, spec?: MuscleAnatomySpec) => {
      triggerTap();
      const resolved =
        spec ??
        ANATOMICAL_MUSCLES.find((m) => m.id === BACKEND_TO_DISPLAY_ID[backendSlug as BackendMuscleSlug]) ??
        ANATOMICAL_MUSCLES[0]!;
      setSelectedId(resolved.id);
      setActiveSide(resolved.side);
      setSheetOpen(true);
    },
    [triggerTap]
  );

  const handleOpenSheet = useCallback(() => setSheetOpen(true), []);
  const handleCloseSheet = useCallback(() => setSheetOpen(false), []);
  const handleOpenExercise = useCallback((slug: string) => {
    router.push(`/exercises/${slug}`);
  }, []);

  const badge = useMemo(
    () => getStatusBadge(colors, selectedRecovery?.status),
    [colors, selectedRecovery?.status]
  );

  const chipKeyExtractor = useCallback((item: MuscleRecoveryInfo) => item.slug, []);
  const renderChip = useCallback(
    ({ item }: ListRenderItemInfo<MuscleRecoveryInfo>) => (
      <MuscleQuickChip
        muscle={item}
        active={item.slug === selectedSpec.backendSlug}
        colors={colors}
        onPress={handleSelectAnatomical}
      />
    ),
    [colors, handleSelectAnatomical, selectedSpec.backendSlug]
  );

  const exerciseKeyExtractor = useCallback((item: Exercise) => String(item.id), []);
  const renderRelatedExercise = useCallback(
    ({ item }: ListRenderItemInfo<Exercise>) => (
      <RelatedExerciseRow
        exercise={item}
        isPrimary={item.primaryMuscles.includes(selectedSpec.backendSlug)}
        colors={colors}
        onPress={handleOpenExercise}
      />
    ),
    [colors, handleOpenExercise, selectedSpec.backendSlug]
  );

  const getExerciseItemLayout = useCallback(
    (_: ArrayLike<Exercise> | null | undefined, index: number) => ({
      length: EX_ROW_HEIGHT + EX_ROW_GAP,
      offset: (EX_ROW_HEIGHT + EX_ROW_GAP) * index,
      index,
    }),
    []
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerBlock}>
        <View style={styles.legendRow}>
          <LegendDot color={colors.success} textColor={colors.text} label={`Siap (${readyCount})`} />
          <LegendDot color={colors.gold} textColor={colors.text} label={`Hampir (${recoveringCount})`} />
          <LegendDot color={colors.danger} textColor={colors.text} label={`Lelah (${tiredCount})`} />
        </View>

        <MuscleMap
          side={activeSide}
          allowFlip
          enableZoom
          showStageGradient
          mode="recovery"
          selectedMuscle={selectedId}
          recoveryMap={recoveryMap}
          onSelectMuscle={handleSelectAnatomical}
          height={300}
        />

        {/* Quick chips untuk 11 kelompok otot backend */}
        <FlatList
          horizontal
          data={muscles}
          keyExtractor={chipKeyExtractor}
          renderItem={renderChip}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsScroll}
          initialNumToRender={8}
        />

        <Pressable onPress={handleOpenSheet}>
          <Card style={{ gap: SPACING.sm }}>
            <View style={styles.titleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>{selectedSpec.nameId}</Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.info, fontStyle: 'italic' }]}>
                  {selectedSpec.nameLatin}
                </Text>
              </View>
              <View style={[styles.statusChip, { backgroundColor: badge.bg }]}>
                <Text style={[TYPOGRAPHY.micro, { color: badge.fg }]}>{badge.label}</Text>
              </View>
            </View>

            <Text style={[TYPOGRAPHY.body, { color: colors.text }]}>{selectedSpec.functionText}</Text>

            {selectedRecovery ? (
              <>
                <View style={[styles.recBarBg, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.recBarFill,
                      { width: `${selectedRecovery.recoveryPercent}%`, backgroundColor: badge.fg },
                    ]}
                  />
                </View>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                  Pemulihan: {selectedRecovery.recoveryPercent}% (estimasi penuh {selectedRecovery.recoveryHours} jam
                  {selectedRecovery.hoursRemaining > 0 ? ` • sisa ±${selectedRecovery.hoursRemaining} jam` : ''})
                </Text>
              </>
            ) : null}
          </Card>
        </Pressable>

        <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>
          Gerakan Terkait ({relatedExercises.length})
        </Text>
      </View>
    ),
    [
      activeSide,
      badge.bg,
      badge.fg,
      badge.label,
      chipKeyExtractor,
      colors,
      handleOpenSheet,
      handleSelectAnatomical,
      muscles,
      readyCount,
      recoveringCount,
      recoveryMap,
      relatedExercises.length,
      renderChip,
      selectedId,
      selectedRecovery,
      selectedSpec.functionText,
      selectedSpec.nameId,
      selectedSpec.nameLatin,
      tiredCount,
    ]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Peta Otot & Recovery" />

      {loading && muscles.length === 0 ? (
        <View style={{ padding: SPACING.md, gap: SPACING.md }}>
          <Skeleton height={320} />
          <Skeleton height={120} />
        </View>
      ) : error && muscles.length === 0 ? (
        <View style={styles.center}>
          <EmptyState title="Gagal Memuat" message={error} actionLabel="COBA LAGI" onAction={load} />
        </View>
      ) : (
        <FlatList
          data={relatedExercises}
          keyExtractor={exerciseKeyExtractor}
          renderItem={renderRelatedExercise}
          getItemLayout={getExerciseItemLayout}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.scroll}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          removeClippedSubviews
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
          }
        />
      )}

      <MuscleDetailSheet
        visible={sheetOpen}
        muscleSpec={selectedSpec}
        recoveryInfo={selectedRecovery}
        relatedExercises={relatedExercises}
        onClose={handleCloseSheet}
      />
    </SafeAreaView>
  );
}

const MuscleQuickChip = React.memo(function MuscleQuickChip({
  muscle,
  active,
  colors,
  onPress,
}: {
  muscle: MuscleRecoveryInfo;
  active: boolean;
  colors: ThemeColors;
  onPress: (slug: string) => void;
}) {
  const st = getStatusBadge(colors, muscle.status);
  return (
    <Pressable
      onPress={() => onPress(muscle.slug)}
      style={[
        styles.muscleChip,
        {
          backgroundColor: active ? st.fg : colors.surface,
          borderColor: active ? st.fg : colors.border,
        },
      ]}
    >
      <View style={[styles.chipDot, { backgroundColor: active ? colors.onAccent : st.fg }]} />
      <Text style={[TYPOGRAPHY.caption, { color: active ? colors.onAccent : colors.text }]}>
        {muscle.nameId.split(' (')[0]}
      </Text>
    </Pressable>
  );
});

const RelatedExerciseRow = React.memo(function RelatedExerciseRow({
  exercise,
  isPrimary,
  colors,
  onPress,
}: {
  exercise: Exercise;
  isPrimary: boolean;
  colors: ThemeColors;
  onPress: (slug: string) => void;
}) {
  return (
    <Pressable
      onPress={() => onPress(exercise.slug)}
      style={[
        styles.exRow,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]} numberOfLines={1}>
          {exercise.name}
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]} numberOfLines={1}>
          {isPrimary ? 'Target Utama' : 'Otot Pendukung'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
});

const LegendDot = React.memo(function LegendDot({
  color,
  textColor,
  label,
}: {
  color: string;
  textColor: string;
  label: string;
}) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[TYPOGRAPHY.caption, { color: textColor }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  headerBlock: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.md + 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: RADIUS.chip,
  },
  pillsScroll: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  muscleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 4,
    minHeight: TOUCH_TARGET.minHeight - 10,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.chip,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusChip: {
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.chip,
  },
  recBarBg: {
    height: 10,
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
  },
  recBarFill: {
    height: '100%',
    borderRadius: RADIUS.chip,
  },
  exRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    height: EX_ROW_HEIGHT,
    marginBottom: EX_ROW_GAP,
  },
});
