export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type QuestionType =
  | 'multiple_choice'
  | 'true_false_myth'
  | 'tap_muscle'
  | 'order_steps'
  | 'match_pairs';

export type ExerciseCategory = 'strength' | 'warmup' | 'cooldown';

export type MuscleRecoveryStatus = 'lelah' | 'hampir_pulih' | 'siap';

export interface UserPreferences {
  darkMode: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
  xp: number;
  level: number;
  streakCount: number;
  lastActivityDate: string | null;
  hearts: number;
  heartsUpdatedAt: string;
  nextHeartInSeconds: number;
  preferences: UserPreferences;
  createdAt: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface JointKeyframe {
  t: number; // 0.0 - 1.0 normalized cycle progress
  torsoAngle: number; // degrees from vertical (0 = upright, 90 = horizontal)
  hipY: number; // normalized vertical offset (-30..40)
  leftShoulder: number;
  leftElbow: number;
  rightShoulder: number;
  rightElbow: number;
  leftHip: number;
  leftKnee: number;
  rightHip: number;
  rightKnee: number;
}

export interface ExerciseAnimationData {
  orientation: 'standing' | 'horizontal' | 'seated';
  cycleDurationMs: number;
  keyframes: JointKeyframe[];
}
