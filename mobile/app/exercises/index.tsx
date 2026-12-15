import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { MUSCLE_LABELS_ID } from '@/components/MuscleMap';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/services/api';
import type { Exercise } from '@/types';

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'strength', label: 'Dasar' },
  { key: 'warmup', label: 'Pemanasan' },
  { key: 'cooldown', label: 'Pendinginan' },
] as const;

const ITEM_HEIGHT = 80;
const ITEM_GAP = 12;

const ExerciseRowItem = React.memo(function ExerciseRowItem({
  item,
  surfaceElevated,
  border,
  infoSoft,
  info,
  text,
  textMuted,
}: {
  item: Exercise;
  surfaceElevated: string;
  border: string;
  infoSoft: string;
  info: string;
  text: string;
  textMuted: string;
}) {
  const muscleSummary = useMemo(
    () => item.primaryMuscles.map((m) => MUSCLE_LABELS_ID[m] ?? m).join(', '),
    [item.primaryMuscles]
  );

  return (
    <Pressable
      onPress={() => router.push(`/exercises/${item.slug}`)}
      style={[styles.card, { backgroundColor: surfaceElevated, borderColor: border }]}
    >
      <View style={[styles.badgeBox, { backgroundColor: infoSoft }]}>
        <Ionicons name="fitness" size={24} color={info} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[TYPOGRAPHY.h3, { color: text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: textMuted }]} numberOfLines={1}>
          Otot: {muscleSummary}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={textMuted} />
    </Pressable>
  );
});

export default function ExercisesListScreen() {
  const { colors } = useAuth();
  const [filter, setFilter] = useState<'all' | 'strength' | 'warmup' | 'cooldown'>('all');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ exercises: Exercise[] }>('/exercises', {}, false);
      setExercises(res.exercises);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar gerakan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(
    () => (filter === 'all' ? exercises : exercises.filter((e) => e.category === filter)),
    [exercises, filter]
  );

  const keyExtractor = useCallback((item: Exercise) => String(item.id), []);

  const getItemLayout = useCallback(
    (_: ArrayLike<Exercise> | null | undefined, index: number) => ({
      length: ITEM_HEIGHT,
      offset: (ITEM_HEIGHT + ITEM_GAP) * index,
      index,
    }),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: Exercise }) => (
      <ExerciseRowItem
        item={item}
        surfaceElevated={colors.surfaceElevated}
        border={colors.border}
        infoSoft={colors.infoSoft}
        info={colors.info}
        text={colors.text}
        textMuted={colors.textMuted}
      />
    ),
    [colors]
  );

  const renderSeparator = useCallback(() => <View style={{ height: ITEM_GAP }} />, []);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Daftar Gerakan" />

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.caption, { color: active ? colors.onAccent : colors.textMuted }]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <View style={{ padding: SPACING.md, gap: ITEM_GAP }}>
          <Skeleton height={ITEM_HEIGHT} />
          <Skeleton height={ITEM_HEIGHT} />
          <Skeleton height={ITEM_HEIGHT} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <EmptyState title="Gagal Memuat" message={error} actionLabel="COBA LAGI" onAction={load} />
        </View>
      ) : (
        <FlatList
          data={visible}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.list}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={7}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.sm - 1,
    minHeight: TOUCH_TARGET.minHeight - 8,
    justifyContent: 'center',
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
  center: { flex: 1, justifyContent: 'center' },
  list: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  card: {
    height: ITEM_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
  },
  badgeBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.sm + 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
