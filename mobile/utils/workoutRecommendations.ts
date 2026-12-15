import type { Exercise, ExerciseCategory, MuscleRecoveryInfo, RoutineExerciseItem } from '@/types';

export type RoutineGoal = 'bugar' | 'kekuatan' | 'turun_berat';

export interface PlannedExerciseItem extends RoutineExerciseItem {
  section: ExerciseCategory;
}

export interface DayPlan {
  dayLabel: string;
  focus: string;
  exercises: PlannedExerciseItem[];
}

export interface PanelMeta {
  key: ExerciseCategory;
  title: string;
  subtitle: string;
  beginnerHint: string;
  recommendedMin: number;
  recommendedMax: number;
}

export const DAYS_OF_WEEK = [
  { full: 'Senin', short: 'Sen' },
  { full: 'Selasa', short: 'Sel' },
  { full: 'Rabu', short: 'Rab' },
  { full: 'Kamis', short: 'Kam' },
  { full: 'Jumat', short: 'Jum' },
  { full: 'Sabtu', short: 'Sab' },
  { full: 'Minggu', short: 'Min' },
] as const;

export const FOCUS_OPTIONS = [
  'Full Body Pemula',
  'Tubuh Atas & Inti',
  'Tubuh Bawah & Bokong',
  'Kardio & Stamina',
  'Mobilitas & Pemulihan',
] as const;

export const WORKOUT_PANELS: PanelMeta[] = [
  {
    key: 'warmup',
    title: '1. Pemanasan',
    subtitle: 'Siapkan sendi & aliran darah (1-2 gerakan)',
    beginnerHint: 'Mulai dengan gerakan ringan 30-45 detik agar sendi tidak kaku.',
    recommendedMin: 1,
    recommendedMax: 2,
  },
  {
    key: 'strength',
    title: '2. Latihan Utama',
    subtitle: 'Gerakan inti otot & stamina (3-5 gerakan)',
    beginnerHint: 'Pemula cukup 3-4 gerakan dengan 2-3 set per gerakan.',
    recommendedMin: 2,
    recommendedMax: 5,
  },
  {
    key: 'cooldown',
    title: '3. Pendinginan',
    subtitle: 'Peregangan & tenangkan napas (1-2 gerakan)',
    beginnerHint: 'Jangan lewatkan peregangan agar otot lebih cepat pulih.',
    recommendedMin: 1,
    recommendedMax: 2,
  },
];

export interface BeginnerTemplate {
  id: string;
  label: string;
  focus: string;
  description: string;
  slugs: Array<{ slug: string; section: ExerciseCategory }>;
}

export const BEGINNER_TEMPLATES: BeginnerTemplate[] = [
  {
    id: 'full-body',
    label: 'Full Body Aman',
    focus: 'Full Body Pemula',
    description: 'Seimbang untuk seluruh tubuh (atas, bawah, perut).',
    slugs: [
      { slug: 'arm-circles', section: 'warmup' },
      { slug: 'high-knees-march', section: 'warmup' },
      { slug: 'wall-push-up', section: 'strength' },
      { slug: 'squat', section: 'strength' },
      { slug: 'plank', section: 'strength' },
      { slug: 'child-pose', section: 'cooldown' },
    ],
  },
  {
    id: 'upper-core',
    label: 'Tubuh Atas & Perut',
    focus: 'Tubuh Atas & Inti',
    description: 'Fokus dada, bahu, punggung atas, dan otot inti.',
    slugs: [
      { slug: 'shoulder-rolls', section: 'warmup' },
      { slug: 'push-up', section: 'strength' },
      { slug: 'superman-hold', section: 'strength' },
      { slug: 'dead-bug', section: 'strength' },
      { slug: 'chest-doorway-stretch', section: 'cooldown' },
    ],
  },
  {
    id: 'lower-core',
    label: 'Kaki & Stamina',
    focus: 'Tubuh Bawah & Bokong',
    description: 'Kuatkan paha, bokong, betis, dan napas.',
    slugs: [
      { slug: 'hip-circles', section: 'warmup' },
      { slug: 'squat', section: 'strength' },
      { slug: 'glute-bridge', section: 'strength' },
      { slug: 'lunge', section: 'strength' },
      { slug: 'quad-stretch', section: 'cooldown' },
      { slug: 'hamstring-stretch', section: 'cooldown' },
    ],
  },
];

const HOLD_EXERCISE_SLUGS = new Set(['plank', 'superman-hold', 'jumping-jack']);

export function defaultPrescriptionForExercise(
  exercise: Exercise,
  section: ExerciseCategory,
  goal: RoutineGoal = 'bugar'
): PlannedExerciseItem {
  if (section === 'warmup' || section === 'cooldown') {
    return {
      slug: exercise.slug,
      name: exercise.name,
      section,
      sets: 1,
      reps: `${Math.max(20, exercise.durationSec)} detik`,
      restSec: 20,
    };
  }

  const sets = goal === 'kekuatan' ? 3 : 2;
  const restSec = goal === 'kekuatan' ? 75 : 60;
  const isTimed = HOLD_EXERCISE_SLUGS.has(exercise.slug);
  const reps = isTimed
    ? '20-30 detik'
    : goal === 'turun_berat'
    ? '12-15 rep'
    : '8-12 rep';

  return {
    slug: exercise.slug,
    name: exercise.name,
    section,
    sets,
    reps,
    restSec,
  };
}

export interface CoachHint {
  tone: 'info' | 'success' | 'warning';
  message: string;
}

/**
 * Menganalisis komposisi latihan pada satu hari agar pemula mendapat umpan balik instan.
 */
export function analyzeDayPlan(
  items: PlannedExerciseItem[],
  exercisesBySlug: Record<string, Exercise>,
  recoveryByMuscle: Record<string, MuscleRecoveryInfo>
): CoachHint[] {
  const hints: CoachHint[] = [];
  const warmupCount = items.filter((i) => i.section === 'warmup').length;
  const strengthItems = items.filter((i) => i.section === 'strength');
  const cooldownCount = items.filter((i) => i.section === 'cooldown').length;

  if (items.length === 0) {
    return [
      {
        tone: 'info',
        message:
          'Mulai dengan memilih template "Full Body Aman" di atas atau geser gerakan dari daftar bawah ke salah satu panel.',
      },
    ];
  }

  if (warmupCount === 0) {
    hints.push({
      tone: 'warning',
      message: 'Belum ada pemanasan: tambahkan 1-2 gerakan ringan di Panel Pemanasan agar sendi siap.',
    });
  }

  if (strengthItems.length === 0) {
    hints.push({
      tone: 'warning',
      message: 'Panel Latihan Utama masih kosong: geser 2-4 gerakan kekuatan untuk hasil optimal.',
    });
  } else if (strengthItems.length > 5) {
    hints.push({
      tone: 'warning',
      message:
        'Terlalu padat untuk pemula (>5 latihan utama). Pertimbangkan mengurangi agar teknik tetap rapi.',
    });
  }

  if (cooldownCount === 0) {
    hints.push({
      tone: 'info',
      message: 'Tambahkan 1 gerakan Pendinginan di akhir sesi supaya otot tidak kaku besok.',
    });
  }

  // Cek apakah ada otot yang masih berstatus 'lelah' berdasarkan data recovery pengguna
  const tiredMuscles = new Set<string>();
  for (const item of strengthItems) {
    const ex = exercisesBySlug[item.slug];
    if (!ex) continue;
    for (const m of ex.primaryMuscles) {
      const rec = recoveryByMuscle[m];
      if (rec && rec.status === 'lelah') {
        tiredMuscles.add(rec.nameId);
      }
    }
  }
  if (tiredMuscles.size > 0) {
    hints.push({
      tone: 'warning',
      message: `Catatan recovery: otot ${Array.from(tiredMuscles).join(', ')} masih dalam fase pemulihan. Jaga intensitas ringan atau ganti fokus otot lain.`,
    });
  }

  if (warmupCount >= 1 && strengthItems.length >= 2 && strengthItems.length <= 5 && cooldownCount >= 1 && tiredMuscles.size === 0) {
    hints.push({
      tone: 'success',
      message: 'Susunan sesi sangat seimbang dan ramah pemula! Siap disimpan atau langsung dijalankan.',
    });
  }

  return hints;
}

/**
 * Memilih 1 gerakan terbaik sebagai saran cepat untuk panel tertentu,
 * menghindari duplikasi dan mengutamakan otot yang sudah pulih ('siap').
 */
export function pickRecommendedExercise(
  section: ExerciseCategory,
  existingSlugs: Set<string>,
  allExercises: Exercise[],
  recoveryByMuscle: Record<string, MuscleRecoveryInfo>
): Exercise | null {
  const candidates = allExercises.filter(
    (ex) => ex.category === section && !existingSlugs.has(ex.slug)
  );
  if (candidates.length === 0) return null;

  const scored = candidates.map((ex) => {
    let score = 0;
    if (ex.difficulty === 'pemula') score += 2;
    for (const m of ex.primaryMuscles) {
      const status = recoveryByMuscle[m]?.status;
      if (status === 'siap') score += 3;
      else if (status === 'hampir_pulih') score += 1;
      else if (status === 'lelah') score -= 4;
    }
    return { ex, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.ex ?? null;
}

/**
 * Memeriksa apakah sebuah gerakan cocok ditandai sebagai "Disarankan Pemula"
 * untuk kondisi panel/recovery saat ini.
 */
export function isExerciseRecommended(
  exercise: Exercise,
  recoveryByMuscle: Record<string, MuscleRecoveryInfo>
): boolean {
  if (exercise.category !== 'strength') return true;
  const hasTiredPrimary = exercise.primaryMuscles.some(
    (m) => recoveryByMuscle[m]?.status === 'lelah'
  );
  return !hasTiredPrimary;
}
