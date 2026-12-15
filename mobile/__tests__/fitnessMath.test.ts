import { describe, expect, it } from 'vitest';
import {
  calculateBmr,
  calculateEpley1RM,
  calculateLevelProgress,
  calculateProteinRange,
  calculateTdee,
  calculateTotalVolume,
} from '../utils/fitnessMath';

describe('Mobile Fitness Math & Level Helpers', () => {
  it('computes level progress consistently with backend', () => {
    expect(calculateLevelProgress(0).level).toBe(1);
    expect(calculateLevelProgress(100).level).toBe(2);
    expect(calculateLevelProgress(383).level).toBe(3);
  });

  it('computes BMR, TDEE, protein range, 1RM, and total volume', () => {
    const bmr = calculateBmr(65, 170, 24, 'male');
    expect(bmr).toBe(1598);
    expect(calculateTdee(bmr, 'light')).toBe(2197);
    expect(calculateProteinRange(65)).toEqual({ min: 78, recommended: 91, max: 104 });
    expect(calculateProteinRange(65, 'muscle')).toEqual({ min: 91, recommended: 104, max: 117 });
    expect(calculateEpley1RM(40, 10)).toBe(53.3);
    expect(calculateTotalVolume(3, 10, 20)).toBe(600);
  });
});
