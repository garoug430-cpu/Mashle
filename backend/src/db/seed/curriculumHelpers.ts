import type { QuestionType } from '../../types/index.js';

export interface QuestionSeed {
  order_index: number;
  type: QuestionType;
  intro_title: string | null;
  intro_body: string | null;
  prompt: string;
  payload: Record<string, unknown>;
  answer: Record<string, unknown>;
  explanation: string;
}

export interface LevelSeed {
  order_index: number;
  title: string;
  xp_reward: number;
  icon: string;
  questions: QuestionSeed[];
}

export interface UnitSeed {
  order_index: number;
  title: string;
  description: string;
  color: string;
  icon: string;
  levels: LevelSeed[];
}

export function mc(
  order_index: number,
  intro_title: string | null,
  intro_body: string | null,
  prompt: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string
): QuestionSeed {
  return {
    order_index,
    type: 'multiple_choice',
    intro_title,
    intro_body,
    prompt,
    payload: { options },
    answer: { correctIndex },
    explanation,
  };
}

export function tf(
  order_index: number,
  intro_title: string | null,
  intro_body: string | null,
  statement: string,
  isTrue: boolean,
  explanation: string
): QuestionSeed {
  return {
    order_index,
    type: 'true_false_myth',
    intro_title,
    intro_body,
    prompt: 'Mitos atau Fakta?',
    payload: {
      statement,
      labels: ['Mitos (Salah)', 'Fakta (Benar)'],
    },
    answer: { isTrue },
    explanation,
  };
}

export function tap(
  order_index: number,
  intro_title: string | null,
  intro_body: string | null,
  prompt: string,
  side: 'front' | 'back',
  targetSlugs: string[],
  explanation: string
): QuestionSeed {
  return {
    order_index,
    type: 'tap_muscle',
    intro_title,
    intro_body,
    prompt,
    payload: { side },
    answer: { targetSlugs },
    explanation,
  };
}

export function orderQ(
  order_index: number,
  intro_title: string | null,
  intro_body: string | null,
  prompt: string,
  orderedSteps: string[],
  explanation: string
): QuestionSeed {
  const items = orderedSteps.map((text, i) => ({ id: `s${i + 1}`, text }));
  // Deterministic rotation/shuffle so order is never already solved
  const shuffled =
    items.length === 3
      ? [items[1]!, items[2]!, items[0]!]
      : [items[2]!, items[0]!, items[3]!, items[1]!];
  return {
    order_index,
    type: 'order_steps',
    intro_title,
    intro_body,
    prompt,
    payload: { items: shuffled },
    answer: { correctIds: items.map((x) => x.id) },
    explanation,
  };
}

export function matchQ(
  order_index: number,
  intro_title: string | null,
  intro_body: string | null,
  prompt: string,
  pairsList: Array<[string, string]>,
  explanation: string
): QuestionSeed {
  const leftItems = pairsList.map(([label], i) => ({ id: `l${i + 1}`, label }));
  const rightRaw = pairsList.map(([, label], i) => ({ id: `r${i + 1}`, label }));
  const rightItems =
    rightRaw.length === 3
      ? [rightRaw[1]!, rightRaw[2]!, rightRaw[0]!]
      : [rightRaw[2]!, rightRaw[0]!, rightRaw[3]!, rightRaw[1]!];
  const pairs: Record<string, string> = {};
  pairsList.forEach((_, i) => {
    pairs[`l${i + 1}`] = `r${i + 1}`;
  });
  return {
    order_index,
    type: 'match_pairs',
    intro_title,
    intro_body,
    prompt,
    payload: { leftItems, rightItems },
    answer: { pairs },
    explanation,
  };
}
