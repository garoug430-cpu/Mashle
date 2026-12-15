import { describe, expect, it } from 'vitest';
import type { Exercise, MuscleRecoveryInfo } from '../types';
import {
  analyzeDayPlan,
  defaultPrescriptionForExercise,
  pickRecommendedExercise,
  type PlannedExerciseItem,
} from '../utils/workoutRecommendations';

const mockAnim = {
  orientation: 'standing' as const,
  cycleDurationMs: 2000,
  keyframes: [],
};

const sampleExercises: Exercise[] = [
  {
    id: 1,
    slug: 'arm-circles',
    name: 'Arm Circles',
    category: 'warmup',
    difficulty: 'pemula',
    description: 'Putar lengan',
    primaryMuscles: ['bahu'],
    secondaryMuscles: [],
    steps: [],
    commonMistakes: [],
    animationData: mockAnim,
    durationSec: 30,
  },
  {
    id: 2,
    slug: 'push-up',
    name: 'Push-Up',
    category: 'strength',
    difficulty: 'pemula',
    description: 'Latihan dada',
    primaryMuscles: ['dada', 'trisep'],
    secondaryMuscles: [],
    steps: [],
    commonMistakes: [],
    animationData: mockAnim,
    durationSec: 40,
  },
  {
    id: 3,
    slug: 'squat',
    name: 'Bodyweight Squat',
    category: 'strength',
    difficulty: 'pemula',
    description: 'Latihan kaki',
    primaryMuscles: ['paha_depan', 'bokong'],
    secondaryMuscles: [],
    steps: [],
    commonMistakes: [],
    animationData: mockAnim,
    durationSec: 45,
  },
  {
    id: 4,
    slug: 'child-pose',
    name: "Child's Pose",
    category: 'cooldown',
    difficulty: 'pemula',
    description: 'Peregangan punggung',
    primaryMuscles: ['punggung_bawah'],
    secondaryMuscles: [],
    steps: [],
    commonMistakes: [],
    animationData: mockAnim,
    durationSec: 30,
  },
];

const bySlug = Object.fromEntries(sampleExercises.map((e) => [e.slug, e]));

const recoveryMap: Record<string, MuscleRecoveryInfo> = {
  dada: {
    slug: 'dada',
    nameId: 'Dada',
    bodySide: 'front',
    description: '',
    recoveryHours: 48,
    lastTrainedAt: new Date().toISOString(),
    status: 'lelah',
    recoveryPercent: 20,
    hoursRemaining: 36,
  },
  paha_depan: {
    slug: 'paha_depan',
    nameId: 'Paha Depan',
    bodySide: 'front',
    description: '',
    recoveryHours: 48,
    lastTrainedAt: null,
    status: 'siap',
    recoveryPercent: 100,
    hoursRemaining: 0,
  },
};

describe('Workout Recommendations & Planner Helpers', () => {
  it('builds safe default prescriptions per section and goal', () => {
    const warm = defaultPrescriptionForExercise(sampleExercises[0]!, 'warmup', 'bugar');
    expect(warm.sets).toBe(1);
    expect(warm.reps).toBe('30 detik');

    const str = defaultPrescriptionForExercise(sampleExercises[1]!, 'strength', 'kekuatan');
    expect(str.sets).toBe(3);
    expect(str.restSec).toBe(75);
  });

  it('prefers recovered muscles when picking quick recommendations', () => {
    const picked = pickRecommendedExercise('strength', new Set(), sampleExercises, recoveryMap);
    expect(picked?.slug).toBe('squat');
  });

  it('analyzes missing warmup/cooldown and tired muscles', () => {
    const items: PlannedExerciseItem[] = [
      { slug: 'push-up', name: 'Push-Up', section: 'strength', sets: 2, reps: '8-12 rep', restSec: 60 },
    ];
    const hints = analyzeDayPlan(items, bySlug, recoveryMap);
    expect(hints.some((h) => h.message.includes('pemanasan'))).toBe(true);
    expect(hints.some((h) => h.message.includes('Dada'))).toBe(true);
  });

  it('gives success hint for a balanced beginner session', () => {
    const items: PlannedExerciseItem[] = [
      { slug: 'arm-circles', name: 'Arm Circles', section: 'warmup', sets: 1, reps: '30 detik', restSec: 20 },
      { slug: 'squat', name: 'Bodyweight Squat', section: 'strength', sets: 2, reps: '8-12 rep', restSec: 60 },
      { slug: 'squat', name: 'Bodyweight Squat', section: 'strength', sets: 2, reps: '8-12 rep', restSec: 60 },
      { slug: 'child-pose', name: "Child's Pose", section: 'cooldown', sets: 1, reps: '30 detik', restSec: 20 },
    ];
    const hints = analyzeDayPlan(items, bySlug, recoveryMap);
    expect(hints.some((h) => h.tone === 'success')).toBe(true);
  });
});
