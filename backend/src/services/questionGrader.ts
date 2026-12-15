import type { QuestionType } from '../types/index.js';

export function gradeQuestionAnswer(
  type: QuestionType,
  expectedAnswer: Record<string, unknown>,
  userAnswer: unknown
): boolean {
  if (!userAnswer || typeof userAnswer !== 'object') return false;
  const ua = userAnswer as Record<string, unknown>;

  switch (type) {
    case 'multiple_choice': {
      return typeof ua.selectedIndex === 'number' && ua.selectedIndex === expectedAnswer.correctIndex;
    }
    case 'true_false_myth': {
      return typeof ua.isTrue === 'boolean' && ua.isTrue === expectedAnswer.isTrue;
    }
    case 'tap_muscle': {
      if (typeof ua.muscleSlug !== 'string') return false;
      const targets = Array.isArray(expectedAnswer.targetSlugs)
        ? (expectedAnswer.targetSlugs as string[])
        : [];
      return targets.includes(ua.muscleSlug);
    }
    case 'order_steps': {
      if (!Array.isArray(ua.orderedIds)) return false;
      const correct = Array.isArray(expectedAnswer.correctIds)
        ? (expectedAnswer.correctIds as string[])
        : [];
      if (ua.orderedIds.length !== correct.length) return false;
      return correct.every((id, idx) => ua.orderedIds && (ua.orderedIds as unknown[])[idx] === id);
    }
    case 'match_pairs': {
      if (!ua.pairs || typeof ua.pairs !== 'object') return false;
      const expectedPairs = expectedAnswer.pairs as Record<string, string> | undefined;
      if (!expectedPairs) return false;
      const userPairs = ua.pairs as Record<string, unknown>;
      const keys = Object.keys(expectedPairs);
      if (keys.length === 0) return false;
      return keys.every((k) => userPairs[k] === expectedPairs[k]);
    }
    default:
      return false;
  }
}
