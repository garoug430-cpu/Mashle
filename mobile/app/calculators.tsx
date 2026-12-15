import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { GameButton } from '@/components/GameButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { ActivityLevel, Gender, UserRoutine } from '@/types';
import {
  calculateBmr,
  calculateEpley1RM,
  calculateProteinRange,
  calculateTdee,
  calculateTotalVolume,
} from '@/utils/fitnessMath';

const ACTIVITY_LEVELS: Array<{ key: ActivityLevel; label: string }> = [
  { key: 'sedentary', label: 'Minim' },
  { key: 'light', label: 'Ringan' },
  { key: 'moderate', label: 'Sedang' },
  { key: 'active', label: 'Aktif' },
];

export default function CalculatorsScreen() {
  const { user, colors } = useAuth();
  const { triggerTap, triggerCelebrate } = useGameFeedback();

  // Input BMR, TDEE, Protein (default dari profil, bisa diubah simulasi)
  const [weightInput, setWeightInput] = useState(String(user?.weightKg ?? 60));
  const [heightInput, setHeightInput] = useState(String(user?.heightCm ?? 165));
  const [ageInput, setAgeInput] = useState(String(user?.age ?? 22));
  const [gender, setGender] = useState<Gender>(user?.gender ?? 'male');
  const [activity, setActivity] = useState<ActivityLevel>(user?.activityLevel ?? 'light');
  const [proteinGoal, setProteinGoal] = useState<'general' | 'muscle'>('general');

  // Kalkulator 1RM Epley & Total Volume
  const [liftSets, setLiftSets] = useState('3');
  const [liftReps, setLiftReps] = useState('10');
  const [liftWeight, setLiftWeight] = useState('20');

  // Generator Rutinitas Pemula
  const [daysPerWeek, setDaysPerWeek] = useState<2 | 3 | 4>(3);
  const [goal, setGoal] = useState<'bugar' | 'kekuatan' | 'turun_berat'>('bugar');
  const [routines, setRoutines] = useState<UserRoutine[]>([]);
  const [loadingRoutines, setLoadingRoutines] = useState(true);
  const [routineError, setRoutineError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const loadRoutines = useCallback(async () => {
    setLoadingRoutines(true);
    setRoutineError(null);
    try {
      const res = await apiRequest<{ routines: UserRoutine[] }>('/routines');
      setRoutines(res.routines);
    } catch (err) {
      setRoutineError(err instanceof Error ? err.message : 'Gagal memuat rutinitas tersimpan.');
    } finally {
      setLoadingRoutines(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRoutines();
    }, [loadRoutines])
  );

  const resetToProfile = () => {
    if (!user) return;
    triggerTap();
    setWeightInput(String(user.weightKg));
    setHeightInput(String(user.heightCm));
    setAgeInput(String(user.age));
    setGender(user.gender);
    setActivity(user.activityLevel);
  };

  const w = Math.max(30, parseFloat(weightInput) || 60);
  const h = Math.max(100, parseFloat(heightInput) || 165);
  const a = Math.max(13, parseInt(ageInput, 10) || 22);

  const bmr = calculateBmr(w, h, a, gender);
  const tdee = calculateTdee(bmr, activity);
  const protein = calculateProteinRange(w, proteinGoal);

  const numSets = Math.max(0, parseInt(liftSets, 10) || 0);
  const numReps = Math.max(0, parseInt(liftReps, 10) || 0);
  const numWeight = Math.max(0, parseFloat(liftWeight) || 0);
  const est1RM = calculateEpley1RM(numWeight, numReps);
  const totalVolume = calculateTotalVolume(numSets, numReps, numWeight);

  const handleGenerateRoutine = async () => {
    setCreating(true);
    try {
      await apiRequest('/routines', {
        method: 'POST',
        body: JSON.stringify({ daysPerWeek, goal }),
      });
      triggerCelebrate();
      await loadRoutines();
    } catch (err) {
      Alert.alert('Gagal Membuat Rutinitas', err instanceof Error ? err.message : 'Coba lagi.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleSession = async (routineId: number, sessionId: number, current: boolean) => {
    triggerTap();
    try {
      await apiRequest(`/routines/${routineId}/sessions/${sessionId}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: !current }),
      });
      await loadRoutines();
    } catch (err) {
      Alert.alert('Gagal Memperbarui', err instanceof Error ? err.message : 'Coba lagi.');
    }
  };

  const handleDeleteRoutine = (routine: UserRoutine) => {
    Alert.alert(
      'Hapus Rutinitas?',
      `"${routine.name}" beserta seluruh sesinya akan dihapus permanen.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/routines/${routine.id}`, { method: 'DELETE' });
              triggerTap();
              await loadRoutines();
            } catch (err) {
              Alert.alert('Gagal Menghapus', err instanceof Error ? err.message : 'Coba lagi.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Alat Hitung & Rutinitas" />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* BMR, TDEE, Protein */}
        <Card style={{ gap: SPACING.sm }}>
          <View style={styles.cardHeaderRow}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text, flex: 1 }]}>
              BMR, TDEE & Target Protein
            </Text>
            {user ? (
              <Pressable onPress={resetToProfile} hitSlop={8}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>Pakai Profil</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.inputRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Berat (kg)</Text>
              <TextInput
                value={weightInput}
                onChangeText={setWeightInput}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Tinggi (cm)</Text>
              <TextInput
                value={heightInput}
                onChangeText={setHeightInput}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Usia</Text>
              <TextInput
                value={ageInput}
                onChangeText={setAgeInput}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
          </View>

          <View style={styles.chipRow}>
            {(
              [
                { key: 'male', label: 'Pria' },
                { key: 'female', label: 'Wanita' },
              ] as const
            ).map((g) => {
              const active = gender === g.key;
              return (
                <Pressable
                  key={g.key}
                  onPress={() => setGender(g.key)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.info : colors.surface,
                      borderColor: active ? colors.info : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipLabel, { color: active ? colors.white : colors.text }]}>
                    {g.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.chipRow}>
            {ACTIVITY_LEVELS.map((lvl) => {
              const active = activity === lvl.key;
              return (
                <Pressable
                  key={lvl.key}
                  onPress={() => setActivity(lvl.key)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipLabel, { color: active ? colors.white : colors.text }]}>
                    {lvl.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.metricsGrid}>
            <View style={[styles.metricBox, { backgroundColor: colors.infoSoft }]}>
              <Text style={[styles.metricVal, { color: colors.info }]}>{bmr}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>BMR (kkal/hari)</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: colors.goldSoft }]}>
              <Text style={[styles.metricVal, { color: colors.gold }]}>{tdee}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>TDEE (kkal/hari)</Text>
            </View>
          </View>

          <View style={styles.chipRow}>
            {(
              [
                { key: 'general', label: 'Protein Umum (1.2-1.6g/kg)' },
                { key: 'muscle', label: 'Latihan Otot (1.4-1.8g/kg)' },
              ] as const
            ).map((pg) => {
              const active = proteinGoal === pg.key;
              return (
                <Pressable
                  key={pg.key}
                  onPress={() => setProteinGoal(pg.key)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.success : colors.surface,
                      borderColor: active ? colors.success : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipLabel, { color: active ? colors.white : colors.text }]}>
                    {pg.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.proteinBox, { backgroundColor: colors.successSoft }]}>
            <Text style={[TYPOGRAPHY.bodyBold, { color: colors.success }]}>
              Target Protein: {protein.min} - {protein.max} gram/hari
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>
              Rekomendasi tengah ±{protein.recommended}g/hari. Penuhi bertahap dari telur, tempe, tahu, ikan, dan ayam.
            </Text>
          </View>
        </Card>

        {/* Estimasi 1RM Epley & Total Volume */}
        <Card style={{ gap: SPACING.sm }}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>
            Estimasi 1RM (Epley) & Total Volume
          </Text>
          <View style={styles.inputRow}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Set</Text>
              <TextInput
                value={liftSets}
                onChangeText={setLiftSets}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Repetisi</Text>
              <TextInput
                value={liftReps}
                onChangeText={setLiftReps}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Beban (kg)</Text>
              <TextInput
                value={liftWeight}
                onChangeText={setLiftWeight}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
                ]}
              />
            </View>
          </View>

          <View style={styles.metricsGrid}>
            <View style={[styles.metricBox, { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 2 }]}>
              <Text style={[styles.metricVal, { color: colors.primary }]}>{est1RM} kg</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Estimasi 1RM</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: colors.surface, borderColor: colors.purple, borderWidth: 2 }]}>
              <Text style={[styles.metricVal, { color: colors.purple }]}>{totalVolume} kg</Text>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Total Volume</Text>
            </View>
          </View>
        </Card>

        {/* Generator Rutinitas Pemula */}
        <Card style={{ gap: SPACING.sm + 2 }}>
          <View style={styles.cardHeaderRow}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text, flex: 1 }]}>
              Generator Rutinitas Pemula
            </Text>
            <Pressable
              onPress={() => {
                triggerTap();
                router.push('/workout-planner');
              }}
              hitSlop={8}
            >
              <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>
                Susun Sendiri →
              </Text>
            </Pressable>
          </View>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
            Pilih hari latihan/minggu (2-3 hari = Full Body, 4 hari = Upper/Lower), atau buka penyusun drag & drop untuk pilih gerakanmu sendiri:
          </Text>

          <View style={styles.chipRow}>
            {([2, 3, 4] as const).map((d) => {
              const active = daysPerWeek === d;
              return (
                <Pressable
                  key={d}
                  onPress={() => setDaysPerWeek(d)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipLabel, { color: active ? colors.white : colors.text }]}>
                    {d} Hari/Mgg
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.chipRow}>
            {(
              [
                { key: 'bugar', label: 'Bugar Umum' },
                { key: 'kekuatan', label: 'Kekuatan' },
                { key: 'turun_berat', label: 'Aktif & Stamina' },
              ] as const
            ).map((g) => {
              const active = goal === g.key;
              return (
                <Pressable
                  key={g.key}
                  onPress={() => setGoal(g.key)}
                  style={[
                    styles.choiceChip,
                    {
                      backgroundColor: active ? colors.info : colors.surface,
                      borderColor: active ? colors.info : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipLabel, { color: active ? colors.white : colors.text }]}>
                    {g.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <GameButton
            title="BUAT JADWAL OTOMATIS"
            onPress={handleGenerateRoutine}
            loading={creating}
          />
        </Card>

        {/* Daftar Rutinitas Tersimpan */}
        {loadingRoutines ? (
          <Skeleton height={120} />
        ) : routineError ? (
          <Card accentColor={colors.danger} style={{ gap: 8 }}>
            <Text style={[TYPOGRAPHY.caption, { color: colors.danger }]}>{routineError}</Text>
            <GameButton title="MUAT ULANG RUTINITAS" variant="secondary" onPress={loadRoutines} />
          </Card>
        ) : (
          routines.map((routine) => (
            <Card key={routine.id} style={{ gap: SPACING.sm }}>
              <View style={styles.cardHeaderRow}>
                <Text style={[TYPOGRAPHY.h3, { color: colors.text, flex: 1 }]}>{routine.name}</Text>
                <Pressable
                  onPress={() => handleDeleteRoutine(routine)}
                  hitSlop={10}
                  accessibilityLabel={`Hapus rutinitas ${routine.name}`}
                >
                  <Ionicons name="trash-outline" size={22} color={colors.danger} />
                </Pressable>
              </View>
              <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>
                Split: {routine.splitType} • Ketuk hari untuk menandai selesai
              </Text>

              {routine.sessions.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => handleToggleSession(routine.id, s.id, s.completed)}
                  style={[
                    styles.sessionBox,
                    {
                      backgroundColor: s.completed ? colors.successSoft : colors.surface,
                      borderColor: s.completed ? colors.success : colors.border,
                    },
                  ]}
                >
                  <View style={styles.sessionHead}>
                    <Ionicons
                      name={s.completed ? 'checkbox' : 'square-outline'}
                      size={22}
                      color={s.completed ? colors.success : colors.textMuted}
                    />
                    <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text, flex: 1 }]}>
                      {s.dayLabel}
                    </Text>
                  </View>
                  {s.exercises.map((ex, idx) => (
                    <Text key={idx} style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                      • {ex.name}: {ex.sets} set × {ex.reps} (istirahat {ex.restSec}d)
                    </Text>
                  ))}
                </Pressable>
              ))}
            </Card>
          ))
        )}
      </ScrollView>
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  metricBox: {
    flex: 1,
    borderRadius: RADIUS.sm + 2,
    padding: SPACING.md,
    alignItems: 'center',
  },
  metricVal: {
    ...TYPOGRAPHY.h1,
  },
  proteinBox: {
    borderRadius: RADIUS.sm + 2,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  inputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'flex-end',
  },
  input: {
    height: TOUCH_TARGET.minHeight,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.sm + 2,
    ...TYPOGRAPHY.bodyBold,
    textAlign: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  choiceChip: {
    flex: 1,
    minHeight: TOUCH_TARGET.minHeight - 6,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs + 2,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLabel: {
    ...TYPOGRAPHY.micro,
    textAlign: 'center',
  },
  sessionBox: {
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.sm + 4,
    gap: SPACING.xs,
  },
  sessionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
});
