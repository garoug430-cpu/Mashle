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

export interface User {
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

export interface LevelSummary {
  id: number;
  unitId: number;
  orderIndex: number;
  title: string;
  xpReward: number;
  icon: string;
  completed: boolean;
  stars: number;
  bestAccuracy: number;
  status: 'completed' | 'active' | 'locked';
}

export interface UnitWithLevels {
  id: number;
  orderIndex: number;
  title: string;
  description: string;
  color: string;
  icon: string;
  levels: LevelSummary[];
}

export interface QuestionItem {
  id: number;
  orderIndex: number;
  type: QuestionType;
  introTitle: string | null;
  introBody: string | null;
  prompt: string;
  payload: Record<string, unknown>;
  answer: Record<string, unknown>;
  explanation: string;
}

export interface JointKeyframe {
  t: number;
  torsoAngle: number;
  hipY: number;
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

export interface Exercise {
  id: number;
  slug: string;
  name: string;
  category: ExerciseCategory;
  difficulty: string;
  description: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  steps: string[];
  commonMistakes: string[];
  animationData: ExerciseAnimationData;
  durationSec: number;
}

export interface MuscleRecoveryInfo {
  slug: string;
  nameId: string;
  bodySide: 'front' | 'back';
  description: string;
  recoveryHours: number;
  lastTrainedAt: string | null;
  status: MuscleRecoveryStatus;
  recoveryPercent: number;
  hoursRemaining: number;
}

export interface FoodItem {
  id: number;
  name: string;
  category: string;
  servingSize: string;
  proteinG: number;
  carbsG: number;
  calories: number;
  benefits: string;
  preWorkoutTip: string;
  postWorkoutTip: string;
  iconName: string;
}

export interface BadgeItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface RoutineExerciseItem {
  slug: string;
  name: string;
  section?: ExerciseCategory;
  sets: number;
  reps: string;
  restSec: number;
}

export interface RoutineSession {
  id: number;
  orderIndex: number;
  dayLabel: string;
  focus: string;
  exercises: RoutineExerciseItem[];
  completed: boolean;
  completedAt: string | null;
}

export interface UserRoutine {
  id: number;
  name: string;
  goal: string;
  daysPerWeek: number;
  splitType: string;
  createdAt: string;
  sessions: RoutineSession[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  name: string;
  level: number;
  streakCount: number;
  totalXp: number;
  weeklyXp: number;
  isCurrentUser: boolean;
}

export interface LessonCompleteResponse {
  passed: boolean;
  correctCount: number;
  wrongCount: number;
  xpBreakdown: {
    baseXp: number;
    accuracyBonus: number;
    perfectBonus: number;
    streakBonus: number;
    totalEarned: number;
    accuracyPercent: number;
    stars: number;
  };
  levelProgress: {
    level: number;
    totalXp: number;
    currentLevelXp: number;
    nextLevelXpNeeded: number;
    progressPercent: number;
  };
  newBadges: Array<{ id: number; slug: string; title: string; description: string; icon: string }>;
  user: User;
}
