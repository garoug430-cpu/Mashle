import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { DraggableExerciseChip } from '@/components/DraggableExerciseChip';
import { EmptyState } from '@/components/EmptyState';
import { GameButton } from '@/components/GameButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type {
  Exercise,
  ExerciseCategory,
  MuscleRecoveryInfo,
  UserRoutine,
} from '@/types';
import {
  BEGINNER_TEMPLATES,
  DAYS_OF_WEEK,
  defaultPrescriptionForExercise,
  isExerciseRecommended,
  pickRecommendedExercise,
  type BeginnerTemplate,
  type DayPlan,
  type PlannedExerciseItem,
} from '@/utils/workoutRecommendations';

type PlannerTab = 'builder' | 'saved';
type BuilderStep = 1 | 2;

interface DropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const PANEL_TABS: Array<{
  key: ExerciseCategory;
  shortTitle: string;
  title: string;
  tip: string;
}> = [
  {
    key: 'warmup',
    shortTitle: 'Pemanasan',
    title: 'Pemanasan',
    tip: 'Pemula cukup pilih 1–2 gerakan ringan sebelum mulai.',
  },
  {
    key: 'strength',
    shortTitle: 'Latihan Utama',
    title: 'Latihan Utama',
    tip: 'Pemula disarankan 2–4 gerakan inti dengan 2 set.',
  },
  {
    key: 'cooldown',
    shortTitle: 'Pendinginan',
    title: 'Pendinginan',
    tip: 'Pilih 1–2 peregangan penutup agar otot cepat pulih.',
  },
];

export default function WorkoutPlannerScreen() {
  const { user, colors } = useAuth();
  const { triggerTap, triggerCorrect, triggerCelebrate } = useGameFeedback();

  const [activeTab, setActiveTab] = useState<PlannerTab>('builder');
  const [step, setStep] = useState<BuilderStep>(1);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [routines, setRoutines] = useState<UserRoutine[]>([]);
  const [recoveryByMuscle, setRecoveryByMuscle] = useState<Record<string, MuscleRecoveryInfo>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // State jadwal yang disusun
  const [editingRoutineId, setEditingRoutineId] = useState<number | null>(null);
  const [routineName, setRoutineName] = useState('Jadwal Latihan Saya');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Senin', 'Rabu', 'Jumat']);
  const [activeDay, setActiveDay] = useState<string>('Senin');
  const [activePanel, setActivePanel] = useState<ExerciseCategory>('strength');
  const [showAllExercises, setShowAllExercises] = useState(false);
  const [dayPlans, setDayPlans] = useState<Record<string, DayPlan>>({
    Senin: { dayLabel: 'Senin', focus: 'Full Body Pemula', exercises: [] },
    Rabu: { dayLabel: 'Rabu', focus: 'Full Body Pemula', exercises: [] },
    Jumat: { dayLabel: 'Jumat', focus: 'Full Body Pemula', exercises: [] },
  });

  // State Drag & Drop
  const [draggingExercise, setDraggingExercise] = useState<Exercise | null>(null);
  const [hoveredTarget, setHoveredTarget] = useState<ExerciseCategory | null>(null);
  const hoveredTargetRef = useRef<ExerciseCategory | null>(null);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);

  const tabRefs = useRef<Partial<Record<ExerciseCategory, React.ComponentRef<typeof View> | null>>>({});
  const tabBoundsRef = useRef<Partial<Record<ExerciseCategory, DropRect>>>({});
  const panelBoxRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const panelBoxBoundsRef = useRef<DropRect | null>(null);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const exRes = await apiRequest<{ exercises: Exercise[] }>('/exercises', {}, false);
      setExercises(exRes.exercises);

      if (user) {
        const [rtRes, recRes] = await Promise.all([
          apiRequest<{ routines: UserRoutine[] }>('/routines').catch(() => ({ routines: [] })),
          apiRequest<{ muscles: MuscleRecoveryInfo[] }>('/recovery').catch(() => ({ muscles: [] })),
        ]);
        setRoutines(rtRes.routines);
        const recMap: Record<string, MuscleRecoveryInfo> = {};
        for (const m of recRes.muscles) {
          recMap[m.slug] = m;
        }
        setRecoveryByMuscle(recMap);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data latihan.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadInitialData();
    }, [loadInitialData])
  );

  const exercisesBySlug = useMemo(
    () => Object.fromEntries(exercises.map((e) => [e.slug, e])),
    [exercises]
  );

  const currentDayPlan: DayPlan = useMemo(
    () =>
      dayPlans[activeDay] ?? {
        dayLabel: activeDay,
        focus: 'Full Body Pemula',
        exercises: [],
      },
    [activeDay, dayPlans]
  );

  const currentDaySlugs = useMemo(
    () => new Set(currentDayPlan.exercises.map((e) => e.slug)),
    [currentDayPlan.exercises]
  );

  const activePanelItems = useMemo(
    () => currentDayPlan.exercises.filter((i) => i.section === activePanel),
    [activePanel, currentDayPlan.exercises]
  );

  const trayExercises = useMemo(() => {
    if (showAllExercises) return exercises;
    return exercises.filter((e) => e.category === activePanel);
  }, [activePanel, exercises, showAllExercises]);

  const measureDropZones = useCallback(() => {
    const keys: ExerciseCategory[] = ['warmup', 'strength', 'cooldown'];
    keys.forEach((key) => {
      const node = tabRefs.current[key];
      if (node && typeof node.measureInWindow === 'function') {
        node.measureInWindow((x: number, y: number, width: number, height: number) => {
          if (width > 0 && height > 0) {
            tabBoundsRef.current[key] = { x, y, width, height };
          }
        });
      }
    });

    if (panelBoxRef.current && typeof panelBoxRef.current.measureInWindow === 'function') {
      panelBoxRef.current.measureInWindow((x: number, y: number, width: number, height: number) => {
        if (width > 0 && height > 0) {
          panelBoxBoundsRef.current = { x, y, width, height };
        }
      });
    }
  }, []);

  const resolveDropTarget = useCallback(
    (absX: number, absY: number): ExerciseCategory | null => {
      // Prioritaskan jika jari tepat berada di atas salah satu tab jenis latihan
      const keys: ExerciseCategory[] = ['warmup', 'strength', 'cooldown'];
      for (const key of keys) {
        const rect = tabBoundsRef.current[key];
        if (!rect) continue;
        if (
          absX >= rect.x - 6 &&
          absX <= rect.x + rect.width + 6 &&
          absY >= rect.y - 12 &&
          absY <= rect.y + rect.height + 12
        ) {
          return key;
        }
      }

      // Jika di-drop di area kotak panel utama, masuk ke panel jenis yang sedang aktif
      const box = panelBoxBoundsRef.current;
      if (
        box &&
        absX >= box.x - 10 &&
        absX <= box.x + box.width + 10 &&
        absY >= box.y - 10 &&
        absY <= box.y + box.height + 10
      ) {
        return activePanel;
      }

      return null;
    },
    [activePanel]
  );

  const addExerciseToPanel = useCallback(
    (exercise: Exercise, targetSection: ExerciseCategory) => {
      let added = false;
      setDayPlans((prev) => {
        const plan = prev[activeDay] ?? {
          dayLabel: activeDay,
          focus: 'Full Body Pemula',
          exercises: [],
        };
        const exists = plan.exercises.some(
          (item) => item.slug === exercise.slug && item.section === targetSection
        );
        if (exists) return prev;
        added = true;
        const newItem = defaultPrescriptionForExercise(exercise, targetSection, 'bugar');
        return {
          ...prev,
          [activeDay]: {
            ...plan,
            exercises: [...plan.exercises, newItem],
          },
        };
      });

      if (added) {
        triggerCorrect();
        setActivePanel(targetSection);
      } else {
        triggerTap();
        Alert.alert('Sudah Ditambahkan', `"${exercise.name}" sudah ada di ${activeDay}.`);
      }
    },
    [activeDay, triggerCorrect, triggerTap]
  );

  const handleDragStart = useCallback(
    (exercise: Exercise, absX: number, absY: number) => {
      measureDropZones();
      dragX.value = absX;
      dragY.value = absY;
      setDraggingExercise(exercise);
      hoveredTargetRef.current = null;
      setHoveredTarget(null);
      triggerTap();
    },
    [dragX, dragY, measureDropZones, triggerTap]
  );

  const handleDragMove = useCallback(
    (absX: number, absY: number) => {
      dragX.value = absX;
      dragY.value = absY;
      const target = resolveDropTarget(absX, absY);
      if (target !== hoveredTargetRef.current) {
        hoveredTargetRef.current = target;
        setHoveredTarget(target);
      }
    },
    [dragX, dragY, resolveDropTarget]
  );

  const handleDragEnd = useCallback(
    (exercise: Exercise, absX: number, absY: number) => {
      const target = resolveDropTarget(absX, absY) ?? hoveredTargetRef.current;
      setDraggingExercise(null);
      hoveredTargetRef.current = null;
      setHoveredTarget(null);

      if (target) {
        addExerciseToPanel(exercise, target);
      }
    },
    [addExerciseToPanel, resolveDropTarget]
  );

  const handleQuickAdd = useCallback(
    (exercise: Exercise) => {
      addExerciseToPanel(exercise, showAllExercises ? activePanel : exercise.category);
    },
    [activePanel, addExerciseToPanel, showAllExercises]
  );

  const handleToggleDay = (fullDay: string) => {
    triggerTap();
    setSelectedDays((prev) => {
      if (prev.includes(fullDay)) {
        if (prev.length === 1) {
          Alert.alert('Minimal 1 Hari', 'Pilih minimal 1 hari latihan.');
          return prev;
        }
        const next = prev.filter((d) => d !== fullDay);
        if (!next.includes(activeDay)) {
          setActiveDay(next[0] ?? 'Senin');
        }
        return next;
      }

      const dayOrder = DAYS_OF_WEEK.map((d) => d.full as string);
      const next = [...prev, fullDay].sort((a, b) => dayOrder.indexOf(a) - dayOrder.indexOf(b));
      setDayPlans((plans) =>
        plans[fullDay]
          ? plans
          : { ...plans, [fullDay]: { dayLabel: fullDay, focus: 'Full Body Pemula', exercises: [] } }
      );
      return next;
    });
  };

  const handleApplyTemplateToAllSelectedDays = (template: BeginnerTemplate) => {
    triggerCorrect();
    const mapped: PlannedExerciseItem[] = [];
    for (const item of template.slugs) {
      const ex = exercisesBySlug[item.slug];
      if (!ex) continue;
      mapped.push(defaultPrescriptionForExercise(ex, item.section, 'bugar'));
    }

    setDayPlans((prev) => {
      const next = { ...prev };
      for (const day of selectedDays) {
        next[day] = {
          dayLabel: day,
          focus: template.focus,
          exercises: mapped.map((m) => ({ ...m })),
        };
      }
      return next;
    });
    setActiveDay(selectedDays[0] ?? 'Senin');
    setActivePanel('strength');
    setStep(2);
  };

  const handleQuickSuggest = () => {
    const picked = pickRecommendedExercise(
      activePanel,
      currentDaySlugs,
      exercises,
      recoveryByMuscle
    );
    if (!picked) {
      Alert.alert('Sudah Lengkap', 'Semua saran gerakan untuk jenis ini sudah masuk.');
      return;
    }
    addExerciseToPanel(picked, activePanel);
  };

  const updateSets = (slug: string, delta: number) => {
    triggerTap();
    setDayPlans((prev) => {
      const plan = prev[activeDay];
      if (!plan) return prev;
      return {
        ...prev,
        [activeDay]: {
          ...plan,
          exercises: plan.exercises.map((item) =>
            item.section === activePanel && item.slug === slug
              ? { ...item, sets: Math.max(1, Math.min(8, item.sets + delta)) }
              : item
          ),
        },
      };
    });
  };

  const removeExercise = (slug: string) => {
    triggerTap();
    setDayPlans((prev) => {
      const plan = prev[activeDay];
      if (!plan) return prev;
      return {
        ...prev,
        [activeDay]: {
          ...plan,
          exercises: plan.exercises.filter(
            (item) => !(item.section === activePanel && item.slug === slug)
          ),
        },
      };
    });
  };

  const resetBuilder = () => {
    setEditingRoutineId(null);
    setRoutineName('Jadwal Latihan Saya');
    setSelectedDays(['Senin', 'Rabu', 'Jumat']);
    setActiveDay('Senin');
    setActivePanel('strength');
    setStep(1);
    setDayPlans({
      Senin: { dayLabel: 'Senin', focus: 'Full Body Pemula', exercises: [] },
      Rabu: { dayLabel: 'Rabu', focus: 'Full Body Pemula', exercises: [] },
      Jumat: { dayLabel: 'Jumat', focus: 'Full Body Pemula', exercises: [] },
    });
  };

  const handleSaveRoutine = async () => {
    if (!user) {
      Alert.alert('Login Diperlukan', 'Masuk akun terlebih dahulu untuk menyimpan jadwal.');
      return;
    }

    const trimmedName = routineName.trim();
    if (trimmedName.length < 2) {
      Alert.alert('Nama Jadwal Kosong', 'Isi nama jadwal minimal 2 huruf.');
      setStep(1);
      return;
    }

    const sessionsPayload = selectedDays.map((day) => {
      const plan = dayPlans[day] ?? { dayLabel: day, focus: 'Full Body Pemula', exercises: [] };
      return {
        dayLabel: day,
        focus: plan.focus,
        exercises: plan.exercises,
      };
    });

    const emptyDays = sessionsPayload.filter((s) => s.exercises.length === 0);
    if (emptyDays.length > 0) {
      setActiveDay(emptyDays[0]!.dayLabel);
      Alert.alert(
        'Masih Ada Hari Kosong',
        `Tambahkan minimal 1 gerakan untuk hari ${emptyDays[0]!.dayLabel}, atau ketuk "+ Saran".`
      );
      return;
    }

    setSaving(true);
    try {
      const body = JSON.stringify({
        name: trimmedName,
        goal: 'bugar',
        splitType: 'Jadwal Mandiri',
        sessions: sessionsPayload,
      });

      if (editingRoutineId) {
        await apiRequest(`/routines/${editingRoutineId}`, { method: 'PUT', body });
      } else {
        await apiRequest('/routines/custom', { method: 'POST', body });
      }

      triggerCelebrate();
      resetBuilder();
      await loadInitialData();
      setActiveTab('saved');
    } catch (err) {
      Alert.alert('Gagal Menyimpan', err instanceof Error ? err.message : 'Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditRoutine = (routine: UserRoutine) => {
    triggerTap();
    const plans: Record<string, DayPlan> = {};
    const days: string[] = [];

    for (const s of routine.sessions) {
      days.push(s.dayLabel);
      plans[s.dayLabel] = {
        dayLabel: s.dayLabel,
        focus: s.focus,
        exercises: s.exercises.map((ex) => ({
          ...ex,
          section: ex.section ?? exercisesBySlug[ex.slug]?.category ?? 'strength',
        })),
      };
    }

    setEditingRoutineId(routine.id);
    setRoutineName(routine.name);
    setSelectedDays(days.length > 0 ? days : ['Senin']);
    setActiveDay(days[0] ?? 'Senin');
    setDayPlans(
      Object.keys(plans).length > 0
        ? plans
        : { Senin: { dayLabel: 'Senin', focus: 'Full Body Pemula', exercises: [] } }
    );
    setActivePanel('strength');
    setStep(2);
    setActiveTab('builder');
  };

  const handleToggleSession = async (routineId: number, sessionId: number, current: boolean) => {
    triggerTap();
    try {
      await apiRequest(`/routines/${routineId}/sessions/${sessionId}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: !current }),
      });
      await loadInitialData();
    } catch (err) {
      Alert.alert('Gagal Memperbarui', err instanceof Error ? err.message : 'Coba lagi.');
    }
  };

  const handleDeleteRoutine = (routine: UserRoutine) => {
    Alert.alert('Hapus Jadwal?', `"${routine.name}" akan dihapus permanen.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiRequest(`/routines/${routine.id}`, { method: 'DELETE' });
            triggerTap();
            await loadInitialData();
          } catch (err) {
            Alert.alert('Gagal Menghapus', err instanceof Error ? err.message : 'Coba lagi.');
          }
        },
      },
    ]);
  };

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: dragX.value - 86 },
      { translateY: dragY.value - 42 },
      { scale: 1.04 },
    ],
  }));

  const getPanelColor = (section: ExerciseCategory) => {
    if (section === 'warmup') return { main: colors.info, soft: colors.infoSoft };
    if (section === 'cooldown') return { main: colors.purple, soft: colors.purpleSoft };
    return { main: colors.primary, soft: colors.primarySoft };
  };

  const activePanelMeta = PANEL_TABS.find((p) => p.key === activePanel) ?? PANEL_TABS[1]!;
  const activeColor = getPanelColor(activePanel);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Jadwal Latihan" />

      {/* 2 Tab Utama: Buat Jadwal | Jadwal Saya */}
      <View style={styles.topSwitchWrap}>
        <View style={[styles.tabBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            onPress={() => {
              triggerTap();
              setActiveTab('builder');
            }}
            style={[
              styles.tabBtn,
              activeTab === 'builder' && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                TYPOGRAPHY.caption,
                { color: activeTab === 'builder' ? colors.onAccent : colors.textMuted },
              ]}
            >
              {editingRoutineId ? 'Edit Jadwal' : 'Buat Jadwal'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              triggerTap();
              setActiveTab('saved');
            }}
            style={[
              styles.tabBtn,
              activeTab === 'saved' && { backgroundColor: colors.info },
            ]}
          >
            <Text
              style={[
                TYPOGRAPHY.caption,
                { color: activeTab === 'saved' ? colors.onAccent : colors.textMuted },
              ]}
            >
              Jadwal Saya ({routines.length})
            </Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={{ padding: SPACING.md, gap: SPACING.md }}>
          <Skeleton height={90} />
          <Skeleton height={160} />
          <Skeleton height={130} />
        </View>
      ) : error ? (
        <View style={styles.centerBox}>
          <EmptyState
            title="Gagal Memuat"
            message={error}
            actionLabel="COBA LAGI"
            onAction={loadInitialData}
          />
        </View>
      ) : activeTab === 'saved' ? (
        <ScrollView contentContainerStyle={styles.savedScroll}>
          {routines.length === 0 ? (
            <EmptyState
              title="Belum Ada Jadwal"
              message="Yuk buat jadwal pertamamu dalam 2 langkah mudah."
              actionLabel="BUAT JADWAL"
              onAction={() => {
                setStep(1);
                setActiveTab('builder');
              }}
            />
          ) : (
            routines.map((routine) => {
              const doneCount = routine.sessions.filter((s) => s.completed).length;
              return (
                <Card key={routine.id} style={{ gap: SPACING.sm }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>{routine.name}</Text>
                      <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>
                        {doneCount}/{routine.sessions.length} hari selesai
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <Pressable
                        onPress={() => handleEditRoutine(routine)}
                        style={[styles.iconBtn, { backgroundColor: colors.infoSoft }]}
                      >
                        <Ionicons name="create-outline" size={18} color={colors.info} />
                      </Pressable>
                      <Pressable
                        onPress={() => handleDeleteRoutine(routine)}
                        style={[styles.iconBtn, { backgroundColor: colors.dangerSoft }]}
                      >
                        <Ionicons name="trash-outline" size={18} color={colors.danger} />
                      </Pressable>
                    </View>
                  </View>

                  {routine.sessions.map((session) => (
                    <View
                      key={session.id}
                      style={[
                        styles.savedSessionCard,
                        {
                          backgroundColor: session.completed ? colors.successSoft : colors.surface,
                          borderColor: session.completed ? colors.success : colors.border,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() =>
                          handleToggleSession(routine.id, session.id, session.completed)
                        }
                        style={styles.savedSessionHead}
                      >
                        <Ionicons
                          name={session.completed ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={session.completed ? colors.success : colors.textMuted}
                        />
                        <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text, flex: 1 }]}>
                          {session.dayLabel}
                        </Text>
                      </Pressable>

                      <View style={{ gap: 4, marginTop: 4 }}>
                        {session.exercises.map((ex, idx) => (
                          <Pressable
                            key={`${ex.slug}-${idx}`}
                            onPress={() => router.push(`/exercises/${ex.slug}`)}
                            style={styles.savedExRow}
                          >
                            <Text style={[TYPOGRAPHY.caption, { color: colors.text, flex: 1 }]}>
                              • {ex.name}
                            </Text>
                            <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>
                              {ex.sets}×{ex.reps}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ))}
                </Card>
              );
            })
          )}
        </ScrollView>
      ) : step === 1 ? (
        /* LANGKAH 1: NAMA, PILIH HARI & OPSIONAL TEMPLATE PEMULA */
        <ScrollView contentContainerStyle={styles.step1Scroll} keyboardShouldPersistTaps="handled">
          {editingRoutineId ? (
            <View
              style={[
                styles.editBanner,
                { backgroundColor: colors.infoSoft, borderColor: colors.info },
              ]}
            >
              <Text style={[TYPOGRAPHY.caption, { color: colors.info, flex: 1 }]}>
                Mengedit jadwal tersimpan
              </Text>
              <Pressable onPress={resetBuilder}>
                <Text style={[TYPOGRAPHY.caption, { color: colors.danger }]}>Batal</Text>
              </Pressable>
            </View>
          ) : null}

          <Card style={{ gap: SPACING.md }}>
            <View style={{ gap: 4 }}>
              <Text style={[TYPOGRAPHY.micro, { color: colors.primary }]}>LANGKAH 1 DARI 2</Text>
              <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>
                Atur Nama & Hari Latihan
              </Text>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>Nama Jadwal</Text>
              <TextInput
                value={routineName}
                onChangeText={setRoutineName}
                placeholder="Misal: Jadwal Pagi Pemula"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.nameInput,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
            </View>

            <View style={{ gap: 8 }}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                Pilih hari kamu mau berolahraga:
              </Text>
              <View style={styles.daysRow}>
                {DAYS_OF_WEEK.map((d) => {
                  const selected = selectedDays.includes(d.full);
                  return (
                    <Pressable
                      key={d.full}
                      onPress={() => handleToggleDay(d.full)}
                      style={[
                        styles.dayPill,
                        {
                          backgroundColor: selected ? colors.primary : colors.surface,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.caption,
                          { color: selected ? colors.onAccent : colors.textMuted },
                        ]}
                      >
                        {d.short}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <GameButton
              title="LANJUT PILIH GERAKAN →"
              onPress={() => {
                triggerTap();
                if (!selectedDays.includes(activeDay)) {
                  setActiveDay(selectedDays[0] ?? 'Senin');
                }
                setStep(2);
              }}
            />
          </Card>

          {/* Opsi cepat untuk pemula yang bingung */}
          <Card accentColor={colors.success} style={{ gap: SPACING.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="sparkles" size={20} color={colors.success} />
              <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>
                Bingung? Pakai Saran Pemula
              </Text>
            </View>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
              Ketuk salah satu paket aman di bawah untuk langsung mengisi gerakan ke hari pilihanmu (masih bisa diubah lagi):
            </Text>
            <View style={{ gap: 8 }}>
              {BEGINNER_TEMPLATES.map((tpl) => (
                <Pressable
                  key={tpl.id}
                  onPress={() => handleApplyTemplateToAllSelectedDays(tpl)}
                  style={[
                    styles.templateRow,
                    { backgroundColor: colors.successSoft, borderColor: colors.success },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>{tpl.label}</Text>
                    <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>
                      {tpl.description}
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward-circle" size={24} color={colors.success} />
                </Pressable>
              ))}
            </View>
          </Card>
        </ScrollView>
      ) : (
        /* LANGKAH 2: PANEL JENIS LATIHAN (ATAS) + DAFTAR GERAKAN DRAG & DROP (BAWAH) */
        <View style={styles.step2Root}>
          {/* Header kecil: Kembali ke Langkah 1 + Pilihan Hari */}
          <View style={styles.step2Top}>
            <Pressable onPress={() => setStep(1)} style={styles.backStepBtn} hitSlop={8}>
              <Ionicons name="chevron-back" size={18} color={colors.info} />
              <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>Ubah Hari</Text>
            </Pressable>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 6, paddingRight: SPACING.md }}
            >
              {selectedDays.map((day) => {
                const isActive = activeDay === day;
                const count = dayPlans[day]?.exercises.length ?? 0;
                return (
                  <Pressable
                    key={day}
                    onPress={() => {
                      triggerTap();
                      setActiveDay(day);
                    }}
                    style={[
                      styles.dayChip,
                      {
                        backgroundColor: isActive ? colors.primary : colors.surface,
                        borderColor: isActive ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.micro,
                        { color: isActive ? colors.onAccent : colors.text },
                      ]}
                    >
                      {day} ({count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* PANEL JENIS LATIHAN (SELALU TERLIHAT DI ATAS - DROP ZONE) */}
          <View style={styles.panelSection}>
            {/* 3 Tab Jenis Latihan (Juga berfungsi sebagai target drop) */}
            <View style={styles.panelTabsRow} onLayout={measureDropZones}>
              {PANEL_TABS.map((tab) => {
                const active = activePanel === tab.key;
                const isHover = hoveredTarget === tab.key;
                const tabColor = getPanelColor(tab.key);
                const count = currentDayPlan.exercises.filter((i) => i.section === tab.key).length;

                return (
                  <View
                    key={tab.key}
                    ref={(el) => {
                      tabRefs.current[tab.key] = el;
                    }}
                    collapsable={false}
                    onLayout={measureDropZones}
                    style={{ flex: 1 }}
                  >
                    <Pressable
                      onPress={() => {
                        triggerTap();
                        setActivePanel(tab.key);
                      }}
                      style={[
                        styles.panelTabBtn,
                        {
                          backgroundColor: isHover
                            ? tabColor.main
                            : active
                            ? tabColor.soft
                            : colors.surface,
                          borderColor: active || isHover ? tabColor.main : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          TYPOGRAPHY.micro,
                          {
                            color: isHover
                              ? colors.white
                              : active
                              ? tabColor.main
                              : colors.textMuted,
                          },
                        ]}
                        numberOfLines={1}
                      >
                        {tab.shortTitle} ({count})
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            {/* Kotak Panel Aktif (Area Drop Utama) */}
            <View
              ref={panelBoxRef}
              collapsable={false}
              onLayout={measureDropZones}
              style={[
                styles.panelBox,
                {
                  backgroundColor:
                    hoveredTarget === activePanel ? activeColor.soft : colors.surfaceElevated,
                  borderColor: hoveredTarget ? activeColor.main : colors.border,
                  borderStyle: draggingExercise ? 'dashed' : 'solid',
                  borderWidth: hoveredTarget ? 2.5 : BORDER.cardWidth,
                },
              ]}
            >
              {/* 1 baris Saran Pemula + Tombol + Saran */}
              <View style={[styles.panelTipBar, { backgroundColor: activeColor.soft }]}>
                <Text style={[TYPOGRAPHY.micro, { color: colors.text, flex: 1 }]}>
                  {activePanelMeta.tip}
                </Text>
                <Pressable
                  onPress={handleQuickSuggest}
                  style={[styles.suggestBtn, { backgroundColor: activeColor.main }]}
                >
                  <Ionicons name="sparkles" size={12} color={colors.white} />
                  <Text style={[TYPOGRAPHY.micro, { color: colors.white }]}>+ Saran</Text>
                </Pressable>
              </View>

              {activePanelItems.length === 0 ? (
                <View style={styles.emptyPanel}>
                  <Ionicons name="arrow-up-circle-outline" size={28} color={activeColor.main} />
                  <Text
                    style={[
                      TYPOGRAPHY.caption,
                      { color: colors.textMuted, textAlign: 'center' },
                    ]}
                  >
                    Geser gerakan dari bawah ke sini, atau ketuk tombol &quot;+ Saran&quot;
                  </Text>
                </View>
              ) : (
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
                >
                  {activePanelItems.map((item) => (
                    <View
                      key={`${item.section}-${item.slug}`}
                      style={[
                        styles.addedRow,
                        { backgroundColor: colors.surface, borderColor: colors.border },
                      ]}
                    >
                      <Pressable
                        onPress={() => router.push(`/exercises/${item.slug}`)}
                        style={{ flex: 1 }}
                      >
                        <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>
                          {item.sets} set × {item.reps}
                        </Text>
                      </Pressable>

                      <View style={styles.rowActions}>
                        <Pressable
                          onPress={() => updateSets(item.slug, -1)}
                          style={[styles.miniBtn, { borderColor: colors.border }]}
                        >
                          <Ionicons name="remove" size={14} color={colors.text} />
                        </Pressable>
                        <Text style={[TYPOGRAPHY.caption, { color: colors.text, minWidth: 16, textAlign: 'center' }]}>
                          {item.sets}
                        </Text>
                        <Pressable
                          onPress={() => updateSets(item.slug, 1)}
                          style={[styles.miniBtn, { borderColor: colors.border }]}
                        >
                          <Ionicons name="add" size={14} color={colors.text} />
                        </Pressable>
                        <Pressable
                          onPress={() => removeExercise(item.slug)}
                          hitSlop={6}
                          style={{ marginLeft: 4 }}
                        >
                          <Ionicons name="close-circle" size={22} color={colors.danger} />
                        </Pressable>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>
          </View>

          {/* DAFTAR GERAKAN TERSEDIA (BAWAH - DRAG KE ATAS ATAU TAP +) */}
          <View
            style={[
              styles.traySection,
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ]}
          >
            <View style={styles.trayHeader}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.text, flex: 1 }]}>
                Geser ke panel atas / ketuk +
              </Text>
              <Pressable
                onPress={() => {
                  triggerTap();
                  setShowAllExercises((v) => !v);
                }}
              >
                <Text style={[TYPOGRAPHY.micro, { color: colors.info }]}>
                  {showAllExercises ? `Khusus ${activePanelMeta.shortTitle}` : 'Lihat Semua'}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trayList}
            >
              {trayExercises.map((ex) => (
                <DraggableExerciseChip
                  key={ex.id}
                  exercise={ex}
                  recommended={isExerciseRecommended(ex, recoveryByMuscle)}
                  alreadyAdded={currentDaySlugs.has(ex.slug)}
                  onDragStart={handleDragStart}
                  onDragMove={handleDragMove}
                  onDragEnd={handleDragEnd}
                  onQuickAdd={handleQuickAdd}
                  onPreview={(target) => router.push(`/exercises/${target.slug}`)}
                />
              ))}
            </ScrollView>

            <View style={styles.saveBar}>
              <GameButton
                title={editingRoutineId ? 'SIMPAN PERUBAHAN' : 'SIMPAN JADWAL'}
                onPress={handleSaveRoutine}
                loading={saving}
                variant="success"
              />
            </View>
          </View>
        </View>
      )}

      {/* Kartu Melayang saat Drag & Drop */}
      {draggingExercise ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.floatingCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: activeColor.main,
            },
            floatingStyle,
          ]}
        >
          <Ionicons name="barbell" size={18} color={activeColor.main} />
          <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]} numberOfLines={1}>
            {draggingExercise.name}
          </Text>
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerBox: { flex: 1, justifyContent: 'center', padding: SPACING.lg },
  topSwitchWrap: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.xs + 2,
    paddingBottom: SPACING.xs,
  },
  tabBar: {
    flexDirection: 'row',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADIUS.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedScroll: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedSessionCard: {
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.sm + 2,
  },
  savedSessionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  savedExRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: 3,
  },
  step1Scroll: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
  },
  nameInput: {
    height: TOUCH_TARGET.minHeight,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.bodyBold,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm + 4,
    borderRadius: RADIUS.sm + 4,
    borderWidth: BORDER.cardWidth,
  },
  step2Root: {
    flex: 1,
  },
  step2Top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: SPACING.md,
    paddingVertical: SPACING.xs,
    gap: SPACING.sm,
  },
  backStepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingVertical: 4,
  },
  dayChip: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
  panelSection: {
    flex: 1,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs + 2,
  },
  panelTabsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  panelTabBtn: {
    minHeight: 38,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  panelBox: {
    flex: 1,
    borderRadius: RADIUS.card,
    padding: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  panelTipBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm + 2,
  },
  suggestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.chip,
  },
  emptyPanel: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    gap: 8,
  },
  addedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.sm + 2,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  miniBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  traySection: {
    borderTopWidth: BORDER.cardWidth,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    gap: SPACING.xs + 2,
  },
  trayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
  },
  trayList: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
    paddingBottom: 2,
  },
  saveBar: {
    paddingHorizontal: SPACING.md,
    paddingTop: 4,
  },
  floatingCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 172,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: SPACING.sm + 4,
    borderRadius: RADIUS.card,
    borderWidth: 2.5,
    elevation: 8,
  },
});
