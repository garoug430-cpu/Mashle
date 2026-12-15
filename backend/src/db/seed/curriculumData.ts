import { UNITS_PART_1 } from './curriculumPart1.js';
import { UNITS_PART_2 } from './curriculumPart2.js';
import type { UnitSeed } from './curriculumHelpers.js';

export const UNITS_SEED: UnitSeed[] = [...UNITS_PART_1, ...UNITS_PART_2];
export type { UnitSeed, LevelSeed, QuestionSeed } from './curriculumHelpers.js';
