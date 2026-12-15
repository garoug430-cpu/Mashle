import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { apiRequest } from '@/services/api';
import type { LessonCompleteResponse, UnitWithLevels } from '@/types';
import { useAuth } from './AuthContext';

interface ProgressContextValue {
  units: UnitWithLevels[];
  dueReviewsCount: number;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  fetchLearningPath: () => Promise<void>;
  submitLessonCompletion: (
    levelId: number,
    answers: Array<{ questionId: number; userAnswer: unknown }>
  ) => Promise<LessonCompleteResponse>;
  clearError: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { setUserDirectly } = useAuth();
  const [units, setUnits] = useState<UnitWithLevels[]>([]);
  const [dueReviewsCount, setDueReviewsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLearningPath = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [unitsRes, reviewsRes] = await Promise.all([
        apiRequest<{ units: UnitWithLevels[] }>('/units'),
        apiRequest<{ dueCount: number }>('/reviews/due').catch(() => ({ dueCount: 0 })),
      ]);
      setUnits(unitsRes.units);
      setDueReviewsCount(reviewsRes.dueCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat peta belajar.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const submitLessonCompletion = useCallback(
    async (levelId: number, answers: Array<{ questionId: number; userAnswer: unknown }>) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await apiRequest<LessonCompleteResponse>(`/levels/${levelId}/complete`, {
          method: 'POST',
          body: JSON.stringify({ answers }),
        });
        setUserDirectly(res.user);
        await fetchLearningPath();
        return res;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal mengirim hasil lesson.';
        setError(msg);
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchLearningPath, setUserDirectly]
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      units,
      dueReviewsCount,
      isLoading,
      isSubmitting,
      error,
      fetchLearningPath,
      submitLessonCompletion,
      clearError: () => setError(null),
    }),
    [units, dueReviewsCount, isLoading, isSubmitting, error, fetchLearningPath, submitLessonCompletion]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
