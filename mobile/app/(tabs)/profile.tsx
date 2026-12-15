import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { GameButton } from '@/components/GameButton';
import { Mascot } from '@/components/Mascot';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { apiRequest } from '@/services/api';
import type { BadgeItem } from '@/types';

interface ProfileStatsResponse {
  levelProgress: {
    level: number;
    currentLevelXp: number;
    nextLevelXpNeeded: number;
    progressPercent: number;
  };
  summary: {
    levelsCompleted: number;
    totalLevels: number;
    workoutsLogged: number;
    badgesEarned: number;
    totalBadges: number;
  };
  xpChart7Days: Array<{ date: string; label: string; xp: number }>;
  badges: BadgeItem[];
}

export default function ProfileTabScreen() {
  const { user, colors, isDark, updatePreferences, logout } = useAuth();
  const [stats, setStats] = useState<ProfileStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<ProfileStatsResponse>('/profile/stats');
      setStats(res);
    } catch {
      // Tetap tampilkan data user yang tersedia
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const handleLogout = () => {
    Alert.alert('Keluar Akun?', 'Kamu perlu login kembali untuk melanjutkan progresmu.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const maxChartXp = Math.max(
    20,
    ...(stats?.xpChart7Days.map((d) => d.xp) ?? [20])
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={loadStats} tintColor={colors.primary} />
        }
      >
        {/* Header Profil */}
        <LinearGradient
          colors={colors.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, { borderColor: colors.primaryShadow }]}
        >
          <View style={styles.heroRow}>
            <Mascot mood="happy" size={84} />
            <View style={{ flex: 1, gap: SPACING.xs }}>
              <Text style={[TYPOGRAPHY.h2, { color: colors.onAccent }]}>{user?.name ?? 'Atlet'}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.onAccentMuted }]}>
                Level {stats?.levelProgress.level ?? user?.level ?? 1} • {user?.xp ?? 0} Total XP
              </Text>
              <View style={[styles.lvlBarBg, { backgroundColor: colors.shadowOverlay }]}>
                <View
                  style={[
                    styles.lvlBarFill,
                    {
                      backgroundColor: colors.onAccent,
                      width: `${stats?.levelProgress.progressPercent ?? 0}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Statistik Ringkas */}
        {loading && !stats ? (
          <Skeleton height={90} />
        ) : (
          <View style={styles.statsGrid}>
            <Card style={styles.statBox}>
              <Ionicons name="flame" size={24} color={colors.primary} />
              <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>{user?.streakCount ?? 0}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Streak Hari</Text>
            </Card>
            <Card style={styles.statBox}>
              <Ionicons name="checkmark-done-circle" size={24} color={colors.success} />
              <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>
                {stats?.summary.levelsCompleted ?? 0}/{stats?.summary.totalLevels ?? 18}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Level Selesai</Text>
            </Card>
            <Card style={styles.statBox}>
              <Ionicons name="barbell" size={24} color={colors.info} />
              <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>
                {stats?.summary.workoutsLogged ?? 0}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Log Latihan</Text>
            </Card>
          </View>
        )}

        {/* Grafik XP 7 Hari */}
        <Card style={{ gap: SPACING.sm }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Grafik XP 7 Hari Terakhir</Text>
          <View style={styles.chartRow}>
            {(stats?.xpChart7Days ?? []).map((day, idx) => {
              const barHeight = Math.max(8, Math.round((day.xp / maxChartXp) * 86));
              return (
                <AnimatedChartBar
                  key={day.date}
                  label={day.label}
                  xp={day.xp}
                  targetHeight={barHeight}
                  delay={idx * 55}
                />
              );
            })}
          </View>
        </Card>

        {/* Badge */}
        <Card style={{ gap: SPACING.sm }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>
            Koleksi Badge ({stats?.summary.badgesEarned ?? 0}/{stats?.summary.totalBadges ?? 8})
          </Text>
          <View style={styles.badgeGrid}>
            {(stats?.badges ?? []).map((b) => (
              <Pressable
                key={b.id}
                onPress={() =>
                  Alert.alert(
                    b.title,
                    `${b.description}\n\nStatus: ${b.earned ? 'Sudah diraih!' : 'Belum terbuka'}`
                  )
                }
                style={[
                  styles.badgeItem,
                  {
                    backgroundColor: b.earned ? colors.goldSoft : colors.surface,
                    borderColor: b.earned ? colors.gold : colors.border,
                    opacity: b.earned ? 1 : 0.65,
                  },
                ]}
              >
                <Ionicons
                  name={b.earned ? 'ribbon' : 'lock-closed'}
                  size={22}
                  color={b.earned ? colors.gold : colors.textMuted}
                />
                <Text style={[TYPOGRAPHY.caption, { color: colors.text, flex: 1 }]} numberOfLines={2}>
                  {b.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>

        {/* Pengaturan */}
        <Card style={{ gap: SPACING.sm }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Pengaturan</Text>

          <SettingRow
            label="Mode Gelap"
            value={isDark}
            onValueChange={(val) => updatePreferences({ darkMode: val })}
          />
          <SettingRow
            label="Efek Suara"
            value={user?.preferences?.soundEnabled !== false}
            onValueChange={(val) => updatePreferences({ soundEnabled: val })}
          />
          <SettingRow
            label="Getaran (Haptics)"
            value={user?.preferences?.hapticsEnabled !== false}
            onValueChange={(val) => updatePreferences({ hapticsEnabled: val })}
          />
        </Card>

        {/* Disclaimer Medis & Keselamatan */}
        <Card accentColor={colors.gold} style={{ backgroundColor: colors.goldSoft, gap: 6 }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Disclaimer Edukasi & Kesehatan</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>
            Seluruh materi di MASHLE bersifat edukasi kebugaran umum untuk pemula dan bukan saran
            medis. Hentikan latihan segera apabila merasakan nyeri tajam atau pusing, dan
            konsultasikan ke tenaga kesehatan profesional bila memiliki kondisi medis tertentu.
          </Text>
        </Card>

        <GameButton
          title="CEK ENVIRONMENT"
          variant="secondary"
          onPress={() => router.push('/env-check' as never)}
        />
        <GameButton title="KELUAR AKUN" variant="danger" onPress={handleLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

function AnimatedChartBar({
  label,
  xp,
  targetHeight,
  delay,
}: {
  label: string;
  xp: number;
  targetHeight: number;
  delay: number;
}) {
  const { colors } = useAuth();
  const barHeight = useSharedValue(4);

  useEffect(() => {
    barHeight.value = withDelay(
      delay,
      withSpring(targetHeight, { damping: 14, stiffness: 180 })
    );
  }, [barHeight, delay, targetHeight]);

  const barStyle = useAnimatedStyle(() => ({
    height: barHeight.value,
  }));

  return (
    <View style={styles.chartCol}>
      <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted, height: 15 }]}>{xp > 0 ? xp : ''}</Text>
      <View style={[styles.chartBarTrack, { backgroundColor: colors.surface }]}>
        <Animated.View
          style={[
            styles.chartBar,
            { backgroundColor: xp > 0 ? colors.gold : colors.border },
            barStyle,
          ]}
        />
      </View>
      <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function SettingRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}) {
  const { colors } = useAuth();
  return (
    <View style={styles.settingRow}>
      <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: 36,
  },
  heroCard: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    borderBottomWidth: 5,
    padding: SPACING.md,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  lvlBarBg: {
    height: 10,
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
    marginTop: SPACING.xs,
  },
  lvlBarFill: {
    height: '100%',
    borderRadius: RADIUS.chip,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: SPACING.md,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: SPACING.sm,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  chartBarTrack: {
    width: 20,
    height: 90,
    borderRadius: RADIUS.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  chartBar: {
    width: '100%',
    borderRadius: RADIUS.sm,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  badgeItem: {
    width: '48%',
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.sm + 2,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingVertical: SPACING.xs,
  },
});
