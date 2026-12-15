import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ExerciseAnimation } from '@/components/ExerciseAnimation';
import { GameButton } from '@/components/GameButton';
import { MUSCLE_LABELS_ID, MuscleMap } from '@/components/MuscleMap';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { Exercise, User } from '@/types';
import { calculateTotalVolume } from '@/utils/fitnessMath';

export default function ExerciseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, setUserDirectly } = useAuth();
  const { triggerCelebrate } = useGameFeedback();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [logging, setLogging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sets, setSets] = useState('2');
  const [reps, setReps] = useState('10');
  const [weightKg, setWeightKg] = useState('0');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{ exercise: Exercise }>(`/exercises/${id}`, {}, false);
        setExercise(res.exercise);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gerakan tidak ditemukan.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const parsedSets = Math.max(1, parseInt(sets, 10) || 1);
  const parsedReps = Math.max(1, parseInt(reps, 10) || 1);
  const parsedWeight = Math.max(0, parseFloat(weightKg) || 0);
  const volume = calculateTotalVolume(parsedSets, parsedReps, parsedWeight);

  const handleLogWorkout = async () => {
    if (!exercise) return;
    setLogging(true);
    try {
      const res = await apiRequest<{ xpEarned: number; user: User }>('/workouts', {
        method: 'POST',
        body: JSON.stringify({
          exerciseId: exercise.id,
          sets: parsedSets,
          reps: parsedReps,
          weightKg: parsedWeight,
          durationSec: exercise.durationSec,
        }),
      });
      setUserDirectly(res.user);
      triggerCelebrate();
      Alert.alert(
        'Latihan Tercatat!',
        `${parsedSets} set × ${parsedReps} rep${parsedWeight > 0 ? ` (${parsedWeight} kg)` : ''}.\nKamu meraih +${res.xpEarned} XP dan status recovery otot sudah diperbarui.`
      );
    } catch (err) {
      Alert.alert('Gagal Mencatat', err instanceof Error ? err.message : 'Coba lagi nanti.');
    } finally {
      setLogging(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title={exercise?.name ?? 'Detail Gerakan'} />

      {loading ? (
        <View style={{ padding: SPACING.md, gap: 16 }}>
          <Skeleton height={200} />
          <Skeleton height={120} />
        </View>
      ) : error || !exercise ? (
        <View style={styles.center}>
          <EmptyState
            title="Tidak Ditemukan"
            message={error ?? 'Gerakan tidak tersedia.'}
            actionLabel="KEMBALI"
            onAction={() => router.back()}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <ExerciseAnimation
            slug={exercise.slug}
            animationData={exercise.animationData}
            primaryMuscles={exercise.primaryMuscles}
            height={230}
          />

          <Text style={[TYPOGRAPHY.body, { color: colors.text }]}>{exercise.description}</Text>

          <Card style={{ gap: SPACING.sm }}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Otot yang Bekerja</Text>
            <View style={styles.pillRow}>
              {exercise.primaryMuscles.map((m) => (
                <View key={m} style={[styles.pill, { backgroundColor: `${colors.primary}22` }]}>
                  <Text style={[TYPOGRAPHY.micro, { color: colors.primary }]}>
                    Utama: {MUSCLE_LABELS_ID[m] ?? m}
                  </Text>
                </View>
              ))}
              {exercise.secondaryMuscles.map((m) => (
                <View key={m} style={[styles.pill, { backgroundColor: colors.infoSoft }]}>
                  <Text style={[TYPOGRAPHY.micro, { color: colors.info }]}>
                    Pendukung: {MUSCLE_LABELS_ID[m] ?? m}
                  </Text>
                </View>
              ))}
            </View>
            <MuscleMap
              allowFlip
              mode="highlight"
              primaryMuscles={exercise.primaryMuscles}
              secondaryMuscles={exercise.secondaryMuscles}
              height={240}
            />
          </Card>

          <Card style={{ gap: SPACING.sm }}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Langkah Gerakan</Text>
            {exercise.steps.map((step, i) => (
              <View key={i} style={styles.bulletRow}>
                <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
                  <Text style={[TYPOGRAPHY.micro, { color: colors.onAccent }]}>{i + 1}</Text>
                </View>
                <Text style={[TYPOGRAPHY.body, { color: colors.text, flex: 1 }]}>{step}</Text>
              </View>
            ))}
          </Card>

          <Card accentColor={colors.danger} style={{ gap: SPACING.sm }}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.danger }]}>Kesalahan Umum</Text>
            {exercise.commonMistakes.map((errText, i) => (
              <View key={i} style={styles.bulletRow}>
                <Ionicons name="alert-circle" size={20} color={colors.danger} />
                <Text style={[TYPOGRAPHY.body, { color: colors.text, flex: 1 }]}>{errText}</Text>
              </View>
            ))}
          </Card>

          <Card style={{ gap: SPACING.sm }}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>Catat Sesi Latihan</Text>
            <View style={styles.logRow}>
              <View style={styles.logField}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Set</Text>
                <TextInput
                  value={sets}
                  onChangeText={setSets}
                  keyboardType="numeric"
                  style={[
                    TYPOGRAPHY.bodyBold,
                    styles.logInput,
                    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                  ]}
                />
              </View>
              <View style={styles.logField}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Reps / Detik</Text>
                <TextInput
                  value={reps}
                  onChangeText={setReps}
                  keyboardType="numeric"
                  style={[
                    TYPOGRAPHY.bodyBold,
                    styles.logInput,
                    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                  ]}
                />
              </View>
              <View style={styles.logField}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Beban (kg)</Text>
                <TextInput
                  value={weightKg}
                  onChangeText={setWeightKg}
                  keyboardType="numeric"
                  style={[
                    TYPOGRAPHY.bodyBold,
                    styles.logInput,
                    { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                  ]}
                />
              </View>
            </View>
            {parsedWeight > 0 ? (
              <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>
                Total Volume: {volume} kg ({parsedSets} × {parsedReps} × {parsedWeight} kg)
              </Text>
            ) : (
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                Isi beban 0 kg jika latihan menggunakan berat badan sendiri (bodyweight).
              </Text>
            )}

            <GameButton
              title="CATAT LATIHAN INI (+XP)"
              onPress={handleLogWorkout}
              loading={logging}
              variant="success"
            />
          </Card>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  scroll: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs + 2,
  },
  pill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.chip,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm + 2,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.chip,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  logRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  logField: {
    flex: 1,
    gap: SPACING.xs,
  },
  logInput: {
    height: 48,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.sm + 4,
    textAlign: 'center',
  },
});
