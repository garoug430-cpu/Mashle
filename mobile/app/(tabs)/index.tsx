import React, { useCallback, useEffect } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { EmptyState } from '@/components/EmptyState';
import { LevelNode } from '@/components/LevelNode';
import { LearningPathSkeleton } from '@/components/Skeleton';
import { HeartCounter, StreakBadge, XpBadge } from '@/components/TopStatusBadges';
import { BORDER, getUnitGradient, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useProgress } from '@/context/ProgressContext';
import type { LevelSummary } from '@/types';

const ZIGZAG_OFFSETS = [0, 54, -54];

function ZigzagConnector({
  fromOffset,
  toOffset,
  color,
}: {
  fromOffset: number;
  toOffset: number;
  color: string;
}) {
  const x1 = 110 + fromOffset;
  const x2 = 110 + toOffset;
  const midY = 18;
  const d = `M ${x1} 0 C ${x1} ${midY}, ${x2} ${midY}, ${x2} 36`;

  return (
    <Svg width={220} height={36} viewBox="0 0 220 36" style={styles.connectorSvg}>
      <Path
        d={d}
        stroke={color}
        strokeWidth={4}
        strokeDasharray="6 6"
        strokeLinecap="round"
        fill="none"
        opacity={0.45}
      />
    </Svg>
  );
}

export default function LearnTabScreen() {
  const { user, colors, refreshUser } = useAuth();
  const { units, dueReviewsCount, isLoading, error, fetchLearningPath } = useProgress();

  useFocusEffect(
    useCallback(() => {
      fetchLearningPath();
      refreshUser();
    }, [fetchLearningPath, refreshUser])
  );

  useEffect(() => {
    if (units.length === 0) {
      fetchLearningPath();
    }
  }, [fetchLearningPath, units.length]);

  const handlePressLevel = (level: LevelSummary) => {
    if (level.status === 'locked') {
      Alert.alert(
        'Level Terkunci',
        'Selesaikan level sebelumnya terlebih dahulu untuk membuka materi ini!'
      );
      return;
    }

    if ((user?.hearts ?? 5) <= 0) {
      const mins = Math.max(1, Math.ceil((user?.nextHeartInSeconds ?? 1800) / 60));
      Alert.alert(
        'Nyawa Habis',
        `Nyawa pulih 1 setiap 30 menit (nyawa berikutnya dalam ±${mins} menit). Sambil menunggu, kamu bisa mengulang materi di Pustaka atau Review!`
      );
      return;
    }

    router.push(`/lesson/${level.id}`);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <StreakBadge streak={user?.streakCount ?? 0} />
        <XpBadge xp={user?.xp ?? 0} />
        <HeartCounter
          hearts={user?.hearts ?? 5}
          nextHeartInSeconds={user?.nextHeartInSeconds ?? 0}
        />
      </View>

      {isLoading && units.length === 0 ? (
        <LearningPathSkeleton />
      ) : error && units.length === 0 ? (
        <View style={styles.center}>
          <EmptyState
            title="Gagal Memuat Peta Belajar"
            message={error}
            mood="sad"
            actionLabel="COBA LAGI"
            onAction={fetchLearningPath}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => {
                fetchLearningPath();
                refreshUser();
              }}
              tintColor={colors.primary}
            />
          }
        >
          {dueReviewsCount > 0 ? (
            <Pressable
              onPress={() => router.push('/review')}
              style={[
                styles.reviewBanner,
                { backgroundColor: colors.infoSoft, borderColor: colors.info },
              ]}
            >
              <Ionicons name="refresh-circle" size={28} color={colors.info} />
              <View style={{ flex: 1 }}>
                <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>
                  Latih Ulang ({dueReviewsCount} soal siap diulang)
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                  Perkuat ingatanmu & raih +5 XP per soal benar
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.info} />
            </Pressable>
          ) : null}

          {units.map((unit, unitIdx) => {
            const unitGrad = getUnitGradient(unit.color, colors);
            return (
              <Animated.View
                key={unit.id}
                entering={FadeInDown.delay(unitIdx * 70).duration(260)}
                style={styles.unitSection}
              >
                <LinearGradient
                  colors={unitGrad}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.unitBanner, { borderBottomColor: colors.shadowOverlay }]}
                >
                  <Text style={[TYPOGRAPHY.micro, { color: colors.onAccentMuted, letterSpacing: 1 }]}>
                    UNIT {unit.orderIndex}
                  </Text>
                  <Text style={[TYPOGRAPHY.h2, { color: colors.onAccent }]}>{unit.title}</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: colors.onAccentMuted }]} numberOfLines={2}>
                    {unit.description}
                  </Text>
                </LinearGradient>

                <View style={styles.pathColumn}>
                  {unit.levels.map((lvl, idx) => {
                    const offset = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length] ?? 0;
                    const nextOffset =
                      idx + 1 < unit.levels.length
                        ? ZIGZAG_OFFSETS[(idx + 1) % ZIGZAG_OFFSETS.length] ?? 0
                        : null;

                    return (
                      <React.Fragment key={lvl.id}>
                        <LevelNode
                          level={lvl}
                          unitColor={unitGrad[0]}
                          offsetX={offset}
                          onPress={handlePressLevel}
                        />
                        {nextOffset !== null ? (
                          <ZigzagConnector
                            fromOffset={offset}
                            toOffset={nextOffset}
                            color={lvl.completed ? unitGrad[0] : colors.border}
                          />
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </View>
              </Animated.View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: BORDER.cardWidth,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  reviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    minHeight: TOUCH_TARGET.minHeight,
  },
  unitSection: {
    gap: SPACING.sm,
  },
  unitBanner: {
    borderRadius: RADIUS.card,
    borderBottomWidth: 5,
    padding: SPACING.md,
    gap: 2,
  },
  pathColumn: {
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  connectorSvg: {
    marginVertical: -6,
  },
});
