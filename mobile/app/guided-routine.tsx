import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeOutLeft, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseAnimation } from '@/components/ExerciseAnimation';
import { GameButton } from '@/components/GameButton';
import { Mascot } from '@/components/Mascot';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { TimerRing } from '@/components/TimerRing';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { Exercise, User } from '@/types';

export default function GuidedRoutineScreen() {
  const { colors, setUserDirectly } = useAuth();
  const { triggerCelebrate, triggerCorrect, triggerTap } = useGameFeedback();

  const [mode, setMode] = useState<'warmup' | 'cooldown'>('warmup');
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [preCountdown, setPreCountdown] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [remaining, setRemaining] = useState(30);
  const [paused, setPaused] = useState(false);
  const [completed, setCompleted] = useState(false);

  const loadExercises = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ exercises: Exercise[] }>('/exercises', {}, false);
      setAllExercises(res.exercises);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar gerakan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExercises();
  }, []);

  const list = allExercises.filter((e) => e.category === mode);
  const current = list[stepIdx];

  const finishGuided = async () => {
    setCompleted(true);
    setStarted(false);
    triggerCelebrate();
    try {
      const firstId = list[0]?.id;
      if (firstId) {
        const res = await apiRequest<{ user: User }>('/workouts', {
          method: 'POST',
          body: JSON.stringify({
            exerciseId: firstId,
            sets: 1,
            reps: 1,
            durationSec: list.reduce((sum, e) => sum + e.durationSec, 0),
            notes: `Guided ${mode}`,
          }),
        });
        setUserDirectly(res.user);
      }
    } catch {
      // tetap tampilkan layar selesai
    }
  };

  // Hitung mundur 3-2-1 sebelum sesi dimulai
  useEffect(() => {
    if (preCountdown === null) return;
    triggerTap();
    const timer = setTimeout(() => {
      if (preCountdown > 1) {
        setPreCountdown(preCountdown - 1);
      } else {
        setPreCountdown(null);
        setStepIdx(0);
        setRemaining(list[0]?.durationSec ?? 30);
        setPaused(false);
        setCompleted(false);
        setStarted(true);
        triggerCorrect();
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [preCountdown, list, triggerCorrect, triggerTap]);

  // Timer hitung mundur per gerakan
  useEffect(() => {
    if (!started || paused || completed || !current) return;
    const timer = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (stepIdx + 1 < list.length) {
            triggerCorrect();
            const nextIdx = stepIdx + 1;
            setStepIdx(nextIdx);
            return list[nextIdx]?.durationSec ?? 30;
          }
          finishGuided();
          return 0;
        }
        if (prev <= 4) triggerTap();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, paused, completed, stepIdx, list, current]);

  const startSession = () => {
    if (list.length === 0) return;
    setPreCountdown(3);
  };

  const stepProgressPct =
    list.length > 0 ? Math.round(((stepIdx + 1) / list.length) * 100) : 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Pemanasan & Pendinginan" />

      {loading ? (
        <View style={{ padding: SPACING.md, gap: SPACING.md }}>
          <Skeleton height={160} />
          <Skeleton height={60} />
          <Skeleton height={60} />
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <EmptyState
            title="Gagal Memuat Gerakan"
            message={error}
            actionLabel="COBA LAGI"
            onAction={loadExercises}
          />
        </View>
      ) : preCountdown !== null ? (
        <View style={styles.centerBox}>
          <Mascot mood="excited" size={120} />
          <Text style={[TYPOGRAPHY.h2, { color: colors.textMuted }]}>Bersiap Mulai...</Text>
          <Animated.View
            key={preCountdown}
            entering={ZoomIn.springify()}
            style={[
              styles.countdownBadge,
              { backgroundColor: colors.primarySoft, borderColor: colors.primary },
            ]}
          >
            <Text style={[TYPOGRAPHY.display, { color: colors.primary, fontSize: 54, lineHeight: 62 }]}>
              {preCountdown}
            </Text>
          </Animated.View>
          <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>
            Pertama: {list[0]?.name}
          </Text>
        </View>
      ) : completed ? (
        <View style={styles.centerBox}>
          <Mascot mood="excited" size={140} />
          <Text style={[TYPOGRAPHY.h1, { color: colors.text, textAlign: 'center' }]}>
            Sesi Selesai!
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textMuted, textAlign: 'center' }]}>
            {mode === 'warmup'
              ? 'Sendi dan ototmu sudah hangat dan siap berlatih (+10 XP).'
              : 'Tubuhmu sudah rileks dan detak jantung kembali tenang (+10 XP).'}
          </Text>
          <View style={{ width: '100%', marginTop: SPACING.md }}>
            <GameButton title="SELESAI" onPress={() => router.back()} variant="success" />
          </View>
        </View>
      ) : !started ? (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.switchRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {(
              [
                { key: 'warmup', label: 'Pemanasan (8)' },
                { key: 'cooldown', label: 'Pendinginan (8)' },
              ] as const
            ).map((m) => {
              const active = mode === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => {
                    triggerTap();
                    setMode(m.key);
                  }}
                  style={[
                    styles.switchBtn,
                    active && { backgroundColor: mode === 'warmup' ? colors.info : colors.purple },
                  ]}
                >
                  <Text style={[TYPOGRAPHY.caption, { color: active ? colors.onAccent : colors.textMuted }]}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Card style={{ alignItems: 'center', gap: SPACING.sm }}>
            <Mascot mood="happy" size={100} />
            <Text style={[TYPOGRAPHY.h2, { color: colors.text, textAlign: 'center' }]}>
              {mode === 'warmup' ? 'Pemanasan Dinamis (±4 Menit)' : 'Pendinginan & Peregangan (±4 Menit)'}
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textMuted, textAlign: 'center' }]}>
              Ikuti gerakan satu per satu bersama timer otomatis. Berhenti jika terasa nyeri tajam.
            </Text>
          </Card>

          <GameButton
            title={mode === 'warmup' ? 'MULAI PEMANASAN' : 'MULAI PENDINGINAN'}
            onPress={startSession}
          />

          <Text style={[TYPOGRAPHY.h3, { color: colors.text, marginTop: SPACING.sm }]}>
            Daftar Gerakan:
          </Text>
          {list.map((ex, i) => (
            <Pressable key={ex.id} onPress={() => router.push(`/exercises/${ex.slug}`)}>
              <Card style={styles.previewRow}>
                <Text style={[TYPOGRAPHY.h3, { color: colors.primary }]}>{i + 1}.</Text>
                <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text, flex: 1 }]}>{ex.name}</Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>{ex.durationSec}d</Text>
              </Card>
            </Pressable>
          ))}
        </ScrollView>
      ) : current ? (
        <View style={styles.activeContainer}>
          <View style={styles.progressSection}>
            <View style={styles.progressHead}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                Gerakan {stepIdx + 1} dari {list.length}
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>{stepProgressPct}%</Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${stepProgressPct}%`,
                    backgroundColor: mode === 'warmup' ? colors.info : colors.purple,
                  },
                ]}
              />
            </View>
          </View>

          <Animated.View
            key={current.id}
            entering={SlideInRight.duration(240)}
            exiting={FadeOutLeft.duration(180)}
            style={styles.animatedStageWrap}
          >
            <Text style={[TYPOGRAPHY.h1, { color: colors.text, textAlign: 'center' }]}>
              {current.name}
            </Text>

            <ExerciseAnimation
              slug={current.slug}
              animationData={current.animationData}
              primaryMuscles={current.primaryMuscles}
              height={200}
              showControls={false}
            />

            <TimerRing
              totalSeconds={current.durationSec}
              remainingSeconds={remaining}
              accentColor={mode === 'warmup' ? colors.info : colors.purple}
            />

            <Text style={[TYPOGRAPHY.body, { color: colors.text, textAlign: 'center' }]}>
              {current.steps[0] ?? current.description}
            </Text>
          </Animated.View>

          <View style={styles.controlsRow}>
            <View style={{ flex: 1 }}>
              <GameButton
                title={paused ? 'LANJUT' : 'JEDA'}
                variant="secondary"
                onPress={() => setPaused((p) => !p)}
              />
            </View>
            <View style={{ flex: 1 }}>
              <GameButton
                title={stepIdx + 1 < list.length ? 'BERIKUTNYA' : 'SELESAI'}
                onPress={() => {
                  if (stepIdx + 1 < list.length) {
                    triggerCorrect();
                    const nextIdx = stepIdx + 1;
                    setStepIdx(nextIdx);
                    setRemaining(list[nextIdx]?.durationSec ?? 30);
                  } else {
                    finishGuided();
                  }
                }}
              />
            </View>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  switchRow: {
    flexDirection: 'row',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.xs,
    gap: SPACING.xs,
  },
  switchBtn: {
    flex: 1,
    minHeight: TOUCH_TARGET.minHeight - 6,
    borderRadius: RADIUS.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 2,
    paddingVertical: SPACING.sm + 4,
    minHeight: TOUCH_TARGET.minHeight,
  },
  activeContainer: {
    flex: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  animatedStageWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  progressSection: {
    width: '100%',
    gap: SPACING.xs + 2,
  },
  progressHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.chip,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
    width: '100%',
  },
  centerBox: {
    flex: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  countdownBadge: {
    width: 112,
    height: 112,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.thickWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
