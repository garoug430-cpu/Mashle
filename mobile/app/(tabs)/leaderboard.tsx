import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/services/api';
import type { LeaderboardEntry } from '@/types';

const ROW_HEIGHT = 76;
const ROW_GAP = 10;

const LeaderboardRowItem = React.memo(function LeaderboardRowItem({
  entry,
  infoSoft,
  info,
  surfaceElevated,
  border,
  text,
  textMuted,
  gold,
  goldSoft,
  silver,
  bronze,
}: {
  entry: LeaderboardEntry;
  infoSoft: string;
  info: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  gold: string;
  goldSoft: string;
  silver: string;
  bronze: string;
}) {
  const rankBadgeColor =
    entry.rank === 1 ? gold : entry.rank === 2 ? silver : entry.rank === 3 ? bronze : textMuted;

  return (
    <View
      style={[
        styles.rowCard,
        {
          backgroundColor: entry.isCurrentUser ? infoSoft : surfaceElevated,
          borderColor: entry.isCurrentUser ? info : border,
        },
      ]}
    >
      <View style={styles.rankCol}>
        {entry.rank <= 3 ? (
          <Ionicons name="trophy" size={24} color={rankBadgeColor} />
        ) : (
          <Text style={[TYPOGRAPHY.h2, { color: textMuted }]}>{entry.rank}</Text>
        )}
      </View>

      <View style={styles.infoCol}>
        <Text style={[TYPOGRAPHY.bodyBold, { color: text }]} numberOfLines={1}>
          {entry.name} {entry.isCurrentUser ? '(Kamu)' : ''}
        </Text>
        <Text style={[TYPOGRAPHY.caption, { color: textMuted }]}>
          Level {entry.level} • Streak {entry.streakCount} hari
        </Text>
      </View>

      <View style={[styles.xpPill, { backgroundColor: goldSoft }]}>
        <Ionicons name="flash" size={14} color={gold} />
        <Text style={[TYPOGRAPHY.caption, { color: gold }]}>{entry.weeklyXp} XP</Text>
      </View>
    </View>
  );
});

const PodiumColumn = React.memo(function PodiumColumn({
  entry,
  height,
  color,
  isFirst = false,
}: {
  entry: LeaderboardEntry;
  height: number;
  color: string;
  isFirst?: boolean;
}) {
  const { colors } = useAuth();
  return (
    <View style={styles.podiumCol}>
      <Ionicons name="trophy" size={isFirst ? 28 : 22} color={color} />
      <Text style={[TYPOGRAPHY.caption, { color: colors.text }]} numberOfLines={1}>
        {entry.name.split(' ')[0]}
        {entry.isCurrentUser ? ' ★' : ''}
      </Text>
      <Text style={[TYPOGRAPHY.micro, { color }]}>{entry.weeklyXp} XP</Text>
      <View
        style={[
          styles.podiumStep,
          {
            height,
            backgroundColor: color,
            borderColor: entry.isCurrentUser ? colors.info : color,
          },
        ]}
      >
        <Text style={[TYPOGRAPHY.h2, { color: colors.onAccent }]}>#{entry.rank}</Text>
      </View>
    </View>
  );
});

export default function LeaderboardTabScreen() {
  const { colors } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{
        leaderboard: LeaderboardEntry[];
        currentUserRank: number | null;
      }>('/leaderboard/weekly');
      setEntries(res.leaderboard);
      setMyRank(res.currentUserRank);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat peringkat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBoard();
    }, [loadBoard])
  );

  const top3 = useMemo(() => entries.slice(0, 3), [entries]);
  const restEntries = useMemo(
    () => (entries.length > 3 ? entries.slice(3) : entries),
    [entries]
  );

  const keyExtractor = useCallback((item: LeaderboardEntry) => String(item.userId), []);

  const getItemLayout = useCallback(
    (_: ArrayLike<LeaderboardEntry> | null | undefined, index: number) => ({
      length: ROW_HEIGHT,
      offset: (ROW_HEIGHT + ROW_GAP) * index,
      index,
    }),
    []
  );

  const renderItem = useCallback(
    ({ item }: { item: LeaderboardEntry }) => (
      <LeaderboardRowItem
        entry={item}
        infoSoft={colors.infoSoft}
        info={colors.info}
        surfaceElevated={colors.surfaceElevated}
        border={colors.border}
        text={colors.text}
        textMuted={colors.textMuted}
        gold={colors.gold}
        goldSoft={colors.goldSoft}
        silver={colors.silver}
        bronze={colors.bronze}
      />
    ),
    [colors]
  );

  const renderSeparator = useCallback(() => <View style={{ height: ROW_GAP }} />, []);

  const listHeader = useMemo(() => {
    if (top3.length < 3) return undefined;
    return (
      <Animated.View
        entering={ZoomIn.duration(260)}
        style={[
          styles.podiumCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <PodiumColumn entry={top3[1]!} height={68} color={colors.silver} />
        <PodiumColumn entry={top3[0]!} height={94} color={colors.gold} isFirst />
        <PodiumColumn entry={top3[2]!} height={56} color={colors.bronze} />
      </Animated.View>
    );
  }, [colors.border, colors.bronze, colors.gold, colors.silver, colors.surface, top3]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[TYPOGRAPHY.h1, { color: colors.text }]}>Peringkat Mingguan</Text>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
          {myRank ? `Posisimu minggu ini: #${myRank}` : 'Berdasarkan XP 7 hari terakhir'}
        </Text>
      </View>

      {loading && entries.length === 0 ? (
        <View style={{ padding: SPACING.md, gap: SPACING.sm + 4 }}>
          <Skeleton height={150} />
          <Skeleton height={ROW_HEIGHT} />
          <Skeleton height={ROW_HEIGHT} />
        </View>
      ) : error && entries.length === 0 ? (
        <View style={styles.center}>
          <EmptyState
            title="Peringkat Tidak Tersedia"
            message={error}
            actionLabel="MUAT ULANG"
            onAction={loadBoard}
          />
        </View>
      ) : (
        <FlatList
          data={restEntries}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          getItemLayout={getItemLayout}
          ListHeaderComponent={listHeader}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.list}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          removeClippedSubviews
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={loadBoard} tintColor={colors.primary} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDER.cardWidth,
    gap: 2,
  },
  center: { flex: 1, justifyContent: 'center' },
  list: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  podiumCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingTop: SPACING.md,
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.md,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  podiumStep: {
    width: '82%',
    borderTopLeftRadius: RADIUS.sm + 2,
    borderTopRightRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  rowCard: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
  },
  rankCol: {
    width: 34,
    alignItems: 'center',
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.chip,
  },
});
