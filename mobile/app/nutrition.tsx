import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { FoodCard } from '@/components/FoodCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/services/api';
import type { FoodItem } from '@/types';
import { calculateProteinRange } from '@/utils/fitnessMath';

const FOOD_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'protein', label: 'Protein' },
  { key: 'carb', label: 'Karbohidrat' },
  { key: 'drink', label: 'Minuman' },
] as const;

export default function NutritionScreen() {
  const { user, colors } = useAuth();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'protein' | 'carb' | 'drink'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ foods: FoodItem[] }>('/foods', {}, false);
      setFoods(res.foods);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data nutrisi.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const proteinTarget = useMemo(
    () => calculateProteinRange(user?.weightKg ?? 60),
    [user?.weightKg]
  );

  const visibleFoods = useMemo(
    () =>
      foods.filter((f) => {
        if (filter === 'all') return true;
        const cat = f.category.toLowerCase();
        if (filter === 'protein') return cat.includes('protein');
        if (filter === 'carb') return cat.includes('karbo');
        if (filter === 'drink') return cat.includes('minuman');
        return true;
      }),
    [filter, foods]
  );

  const keyExtractor = useCallback((item: FoodItem) => String(item.id), []);
  const renderItem = useCallback(({ item }: { item: FoodItem }) => <FoodCard food={item} />, []);
  const renderSeparator = useCallback(() => <View style={{ height: SPACING.md }} />, []);

  const listHeader = useMemo(
    () => (
      <View style={{ gap: SPACING.md, marginBottom: SPACING.md }}>
        <Card accentColor={colors.info} style={{ backgroundColor: colors.infoSoft, gap: SPACING.xs }}>
          <Text style={[TYPOGRAPHY.bodyBold, { color: colors.info }]}>
            Target Protein Harianmu: {proteinTarget.min}–{proteinTarget.max} g/hari
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>
            Dihitung dari berat badanmu ({user?.weightKg ?? 60} kg). Cukupi bertahap dari menu harian tanpa perlu diet ekstrem.
          </Text>
        </Card>

        <Card accentColor={colors.success} style={{ backgroundColor: colors.successSoft, gap: SPACING.xs + 2 }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Contoh Menu Simpel Harian</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>
            • Sebelum Latihan (30-45 menit): 1 buah pisang + air putih.
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>
            • Sesudah Latihan (1-2 jam): Nasi hangat + 2 telur rebus/tempe/ayam/ikan + sayur.
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginTop: SPACING.xs }]}>
            Ketuk kartu makanan di bawah untuk melihat tips sebelum & sesudah latihan.
          </Text>
        </Card>
      </View>
    ),
    [colors, proteinTarget, user?.weightKg]
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Nutrisi Recovery" />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterRow}
      >
        {FOOD_FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.gold : colors.surface,
                  borderColor: active ? colors.gold : colors.border,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.caption, { color: active ? colors.onAccent : colors.textMuted }]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <View style={{ padding: SPACING.md, gap: SPACING.sm + 4 }}>
          <Skeleton height={110} />
          <Skeleton height={110} />
          <Skeleton height={110} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <EmptyState title="Gagal Memuat" message={error} actionLabel="COBA LAGI" onAction={load} />
        </View>
      ) : (
        <FlatList
          data={visibleFoods}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.scroll}
          initialNumToRender={6}
          maxToRenderPerBatch={6}
          removeClippedSubviews
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  filterBar: {
    flexGrow: 0,
  },
  filterRow: {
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
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
});
