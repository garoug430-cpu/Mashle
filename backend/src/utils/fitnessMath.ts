import type { ActivityLevel, Gender, MuscleRecoveryStatus } from '../types/index.js';

/**
 * Faktor pengali aktivitas untuk TDEE (Total Daily Energy Expenditure).
 */
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,     // Duduk seharian, minim olahraga
  light: 1.375,       // Olahraga ringan 1-3x/minggu
  moderate: 1.55,     // Olahraga sedang 3-5x/minggu
  active: 1.725,      // Aktif 6-7x/minggu
  very_active: 1.9,   // Aktivitas fisik berat / atlet
};

/**
 * BMR Mifflin-St Jeor:
 * - Pria:   (10 × berat_kg) + (6.25 × tinggi_cm) - (5 × usia) + 5
 * - Wanita: (10 × berat_kg) + (6.25 × tinggi_cm) - (5 × usia) - 161
 */
export function calculateBmr(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
}): number {
  const base = 10 * params.weightKg + 6.25 * params.heightCm - 5 * params.age;
  const offset = params.gender === 'male' ? 5 : -161;
  return Math.round(base + offset);
}

/**
 * TDEE = BMR × faktor aktivitas
 */
export function calculateTdee(bmr: number, activityLevel: ActivityLevel): number {
  const factor = ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.375;
  return Math.round(bmr * factor);
}

export interface ProteinTarget {
  minGrams: number;
  recommendedGrams: number;
  maxGrams: number;
}

/**
 * Target protein harian aman untuk pemula:
 * - Rentang wajar: 1.2 - 1.6 g/kg berat badan (rekomendasi tengah 1.4 g/kg)
 * - Untuk aktivitas sangat tinggi / target otot lebih fokus: hingga 1.8 g/kg
 */
export function calculateDailyProteinTarget(
  weightKg: number,
  goal: 'general' | 'muscle' | 'fat_loss' = 'general'
): ProteinTarget {
  const safeWeight = Math.max(30, weightKg);
  const multipliers =
    goal === 'muscle'
      ? { min: 1.4, rec: 1.6, max: 1.8 }
      : goal === 'fat_loss'
      ? { min: 1.3, rec: 1.5, max: 1.8 }
      : { min: 1.2, rec: 1.4, max: 1.6 };

  return {
    minGrams: Math.round(safeWeight * multipliers.min),
    recommendedGrams: Math.round(safeWeight * multipliers.rec),
    maxGrams: Math.round(safeWeight * multipliers.max),
  };
}

/**
 * Estimasi 1RM (One-Rep Max) menggunakan rumus Epley:
 * 1RM = beban × (1 + reps / 30)
 * Jika reps === 1, maka 1RM = beban.
 */
export function calculateEpley1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

/**
 * Total volume latihan = set × reps × beban (kg)
 */
export function calculateTotalVolume(sets: number, reps: number, weightKg: number): number {
  if (sets <= 0 || reps <= 0 || weightKg < 0) return 0;
  return Math.round(sets * reps * weightKg * 10) / 10;
}

export interface RecoveryEvaluation {
  status: MuscleRecoveryStatus;
  recoveryPercent: number;
  hoursRemaining: number;
}

/**
 * Evaluasi status pemulihan otot berdasarkan waktu sejak sesi terakhir:
 * - < 50% dari recoveryHours   -> 'lelah'
 * - 50% - 99% recoveryHours    -> 'hampir_pulih'
 * - >= 100% atau belum pernah  -> 'siap'
 */
export function evaluateMuscleRecovery(
  lastTrainedAt: Date | null,
  recoveryHours: number,
  now: Date = new Date()
): RecoveryEvaluation {
  if (!lastTrainedAt) {
    return { status: 'siap', recoveryPercent: 100, hoursRemaining: 0 };
  }

  const safeRecoveryHours = Math.max(24, Math.min(72, recoveryHours));
  const elapsedHours = Math.max(0, (now.getTime() - lastTrainedAt.getTime()) / (1000 * 60 * 60));
  const ratio = elapsedHours / safeRecoveryHours;
  const recoveryPercent = Math.min(100, Math.round(ratio * 100));
  const hoursRemaining = Math.max(0, Math.ceil(safeRecoveryHours - elapsedHours));

  let status: MuscleRecoveryStatus = 'siap';
  if (ratio < 0.5) status = 'lelah';
  else if (ratio < 1) status = 'hampir_pulih';

  return { status, recoveryPercent, hoursRemaining };
}

export type RoutineGoal = 'bugar' | 'kekuatan' | 'turun_berat';

export interface RoutineExercisePrescription {
  slug: string;
  name: string;
  sets: number;
  reps: string;
  restSec: number;
}

export interface GeneratedSession {
  dayLabel: string;
  focus: string;
  exercises: RoutineExercisePrescription[];
}

export interface GeneratedRoutine {
  name: string;
  splitType: 'Full Body' | 'Upper / Lower';
  daysPerWeek: number;
  goal: RoutineGoal;
  sessions: GeneratedSession[];
}

/**
 * Generator rutinitas pemula:
 * - 2-3 hari/minggu -> Full Body (memberi jeda pemulihan 48 jam antar sesi)
 * - 4 hari/minggu   -> Upper / Lower split (2 hari tubuh atas, 2 hari tubuh bawah/inti)
 * Volume dijaga aman untuk pemula: 2-3 set, 8-12 repetisi atau 20-30 detik tahan.
 */
export function generateBeginnerRoutine(
  daysPerWeek: number,
  goal: RoutineGoal = 'bugar'
): GeneratedRoutine {
  const clampedDays = Math.max(2, Math.min(4, Math.round(daysPerWeek)));
  const sets = goal === 'kekuatan' ? 3 : 2;
  const repRange = goal === 'turun_berat' ? '12-15 rep' : '8-12 rep';
  const restSec = goal === 'kekuatan' ? 75 : 60;

  if (clampedDays <= 3) {
    const dayNames = clampedDays === 2 ? ['Hari 1 (Senin)', 'Hari 2 (Kamis)'] : ['Hari 1 (Senin)', 'Hari 2 (Rabu)', 'Hari 3 (Jumat)'];
    const sessions: GeneratedSession[] = dayNames.map((dayLabel, idx) => ({
      dayLabel,
      focus: 'Full Body Pemula',
      exercises:
        idx % 2 === 0
          ? [
              { slug: 'squat', name: 'Bodyweight Squat', sets, reps: repRange, restSec },
              { slug: 'push-up', name: 'Push-Up (atau Incline Push-Up)', sets, reps: '8-10 rep', restSec },
              { slug: 'superman-hold', name: 'Superman Back Extension', sets: 2, reps: '10-12 rep', restSec: 45 },
              { slug: 'plank', name: 'Plank', sets: 2, reps: '20-30 detik', restSec: 45 },
            ]
          : [
              { slug: 'glute-bridge', name: 'Glute Bridge', sets, reps: repRange, restSec },
              { slug: 'lunge', name: 'Reverse Lunge', sets, reps: '8-10 rep/kaki', restSec },
              { slug: 'wall-push-up', name: 'Wall / Knee Push-Up', sets, reps: '10-12 rep', restSec },
              { slug: 'jumping-jack', name: 'Jumping Jack', sets: 2, reps: '30 detik', restSec: 45 },
            ],
    }));

    return {
      name: `Rutinitas Full Body ${clampedDays}x/Minggu`,
      splitType: 'Full Body',
      daysPerWeek: clampedDays,
      goal,
      sessions,
    };
  }

  return {
    name: 'Rutinitas Upper / Lower 4x/Minggu',
    splitType: 'Upper / Lower',
    daysPerWeek: 4,
    goal,
    sessions: [
      {
        dayLabel: 'Hari 1 (Senin) — Upper A',
        focus: 'Tubuh Bagian Atas & Inti',
        exercises: [
          { slug: 'push-up', name: 'Push-Up / Incline Push-Up', sets, reps: '8-10 rep', restSec },
          { slug: 'pike-push-up', name: 'Pike Push-Up Ringan', sets: 2, reps: '6-8 rep', restSec },
          { slug: 'superman-hold', name: 'Superman Hold', sets: 2, reps: '20 detik', restSec: 45 },
          { slug: 'plank', name: 'Plank', sets: 2, reps: '25 detik', restSec: 45 },
        ],
      },
      {
        dayLabel: 'Hari 2 (Selasa) — Lower A',
        focus: 'Kaki & Bokong',
        exercises: [
          { slug: 'squat', name: 'Bodyweight Squat', sets, reps: repRange, restSec },
          { slug: 'glute-bridge', name: 'Glute Bridge', sets, reps: '12 rep', restSec },
          { slug: 'calf-raise', name: 'Standing Calf Raise', sets: 2, reps: '15 rep', restSec: 45 },
          { slug: 'dead-bug', name: 'Dead Bug', sets: 2, reps: '10 rep/sisi', restSec: 45 },
        ],
      },
      {
        dayLabel: 'Hari 3 (Kamis) — Upper B',
        focus: 'Tubuh Bagian Atas & Kardio Ringan',
        exercises: [
          { slug: 'wall-push-up', name: 'Wall / Knee Push-Up', sets, reps: '10-12 rep', restSec },
          { slug: 'chair-dip', name: 'Bench / Chair Dip Ringan', sets: 2, reps: '8-10 rep', restSec },
          { slug: 'bird-dog', name: 'Bird Dog', sets: 2, reps: '10 rep/sisi', restSec: 45 },
          { slug: 'jumping-jack', name: 'Jumping Jack', sets: 2, reps: '30 detik', restSec: 45 },
        ],
      },
      {
        dayLabel: 'Hari 4 (Jumat) — Lower B',
        focus: 'Kaki, Keseimbangan & Inti',
        exercises: [
          { slug: 'lunge', name: 'Static / Reverse Lunge', sets, reps: '8-10 rep/kaki', restSec },
          { slug: 'wall-sit', name: 'Wall Sit', sets: 2, reps: '25-30 detik', restSec: 60 },
          { slug: 'glute-bridge', name: 'Glute Bridge', sets, reps: '12-15 rep', restSec },
          { slug: 'plank', name: 'Plank', sets: 2, reps: '30 detik', restSec: 45 },
        ],
      },
    ],
  };
}
