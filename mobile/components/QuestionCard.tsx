import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import type { QuestionItem } from '@/types';
import { MUSCLE_LABELS_ID, MuscleMap } from './MuscleMap';

interface QuestionCardProps {
  question: QuestionItem;
  userAnswer: unknown;
  onChangeAnswer: (answer: unknown) => void;
  checkedState: 'idle' | 'correct' | 'wrong';
}

export function isAnswerReady(question: QuestionItem, userAnswer: unknown): boolean {
  if (!userAnswer || typeof userAnswer !== 'object') return false;
  const ua = userAnswer as Record<string, unknown>;

  switch (question.type) {
    case 'multiple_choice':
      return typeof ua.selectedIndex === 'number';
    case 'true_false_myth':
      return typeof ua.isTrue === 'boolean';
    case 'tap_muscle':
      return typeof ua.muscleSlug === 'string' && ua.muscleSlug.length > 0;
    case 'order_steps': {
      const items = (question.payload.items as unknown[]) ?? [];
      return Array.isArray(ua.orderedIds) && ua.orderedIds.length === items.length;
    }
    case 'match_pairs': {
      const leftItems = (question.payload.leftItems as unknown[]) ?? [];
      const pairs = (ua.pairs as Record<string, string>) ?? {};
      return Object.keys(pairs).length === leftItems.length;
    }
    default:
      return false;
  }
}

export function evaluateQuestionLocally(question: QuestionItem, userAnswer: unknown): boolean {
  if (!userAnswer || typeof userAnswer !== 'object') return false;
  const ua = userAnswer as Record<string, unknown>;
  const ans = question.answer;

  switch (question.type) {
    case 'multiple_choice':
      return ua.selectedIndex === ans.correctIndex;
    case 'true_false_myth':
      return ua.isTrue === ans.isTrue;
    case 'tap_muscle': {
      const targets = (ans.targetSlugs as string[]) ?? [];
      return typeof ua.muscleSlug === 'string' && targets.includes(ua.muscleSlug);
    }
    case 'order_steps': {
      const correct = (ans.correctIds as string[]) ?? [];
      const given = (ua.orderedIds as string[]) ?? [];
      return given.length === correct.length && correct.every((id, i) => given[i] === id);
    }
    case 'match_pairs': {
      const expected = (ans.pairs as Record<string, string>) ?? {};
      const given = (ua.pairs as Record<string, string>) ?? {};
      const keys = Object.keys(expected);
      return keys.length > 0 && keys.every((k) => given[k] === expected[k]);
    }
    default:
      return false;
  }
}

export function getCorrectAnswerText(question: QuestionItem): string {
  const ans = question.answer;
  switch (question.type) {
    case 'multiple_choice': {
      const options = (question.payload.options as string[]) ?? [];
      const idx = Number(ans.correctIndex ?? 0);
      return options[idx] ?? '';
    }
    case 'true_false_myth':
      return ans.isTrue ? 'Fakta (Benar)' : 'Mitos (Salah)';
    case 'tap_muscle': {
      const targets = (ans.targetSlugs as string[]) ?? [];
      return targets.map((s) => MUSCLE_LABELS_ID[s] ?? s).join(' / ');
    }
    case 'order_steps': {
      const items = (question.payload.items as Array<{ id: string; text: string }>) ?? [];
      const correctIds = (ans.correctIds as string[]) ?? [];
      const map = new Map(items.map((it) => [it.id, it.text]));
      return correctIds.map((id, i) => `${i + 1}. ${map.get(id) ?? ''}`).join('\n');
    }
    case 'match_pairs': {
      const left = (question.payload.leftItems as Array<{ id: string; label: string }>) ?? [];
      const right = (question.payload.rightItems as Array<{ id: string; label: string }>) ?? [];
      const pairs = (ans.pairs as Record<string, string>) ?? {};
      const rMap = new Map(right.map((r) => [r.id, r.label]));
      return left.map((l) => `• ${l.label} → ${rMap.get(pairs[l.id] ?? '') ?? ''}`).join('\n');
    }
    default:
      return '';
  }
}

export function QuestionCard({
  question,
  userAnswer,
  onChangeAnswer,
  checkedState,
}: QuestionCardProps) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const [activeLeftId, setActiveLeftId] = React.useState<string | null>(null);

  const shakeX = useSharedValue(0);
  const jumpY = useSharedValue(0);

  useEffect(() => {
    setActiveLeftId(null);
  }, [question.id]);

  useEffect(() => {
    if (checkedState === 'correct') {
      jumpY.value = withSequence(
        withSpring(-8, { damping: 10, stiffness: 280 }),
        withSpring(0, { damping: 12, stiffness: 240 })
      );
    } else if (checkedState === 'wrong') {
      shakeX.value = withSequence(
        withTiming(-10, { duration: 55 }),
        withTiming(10, { duration: 55 }),
        withTiming(-8, { duration: 55 }),
        withTiming(8, { duration: 55 }),
        withTiming(0, { duration: 55 })
      );
    }
  }, [checkedState, jumpY, shakeX]);

  const animWrapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { translateY: jumpY.value }],
  }));

  const ua = (userAnswer && typeof userAnswer === 'object' ? userAnswer : {}) as Record<string, unknown>;
  const locked = checkedState !== 'idle';

  const getOptionColors = (selected: boolean) => {
    if (selected && checkedState === 'correct') {
      return { bg: colors.successSoft, border: colors.success, text: colors.success };
    }
    if (selected && checkedState === 'wrong') {
      return { bg: colors.dangerSoft, border: colors.danger, text: colors.danger };
    }
    if (selected) {
      return { bg: colors.infoSoft, border: colors.info, text: colors.info };
    }
    return { bg: colors.surfaceElevated, border: colors.border, text: colors.text };
  };

  return (
    <Animated.View style={[styles.container, animWrapStyle]}>
      <Text style={[TYPOGRAPHY.h2, styles.prompt, { color: colors.text }]}>
        {question.prompt}
      </Text>

      {/* 1. MULTIPLE CHOICE */}
      {question.type === 'multiple_choice' ? (
        <View style={styles.listGap}>
          {((question.payload.options as string[]) ?? []).map((opt, idx) => {
            const selected = ua.selectedIndex === idx;
            const pal = getOptionColors(selected);
            return (
              <Pressable
                key={idx}
                disabled={locked}
                onPress={() => {
                  triggerTap();
                  onChangeAnswer({ selectedIndex: idx });
                }}
                style={[styles.choiceCard, { backgroundColor: pal.bg, borderColor: pal.border }]}
              >
                <View style={[styles.letterBadge, { borderColor: pal.border }]}>
                  <Text style={[TYPOGRAPHY.caption, { color: pal.text }]}>
                    {String.fromCharCode(65 + idx)}
                  </Text>
                </View>
                <Text style={[TYPOGRAPHY.bodyBold, styles.choiceText, { color: colors.text }]}>
                  {opt}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* 2. TRUE / FALSE MYTH */}
      {question.type === 'true_false_myth' ? (
        <View style={styles.listGap}>
          <View style={[styles.statementCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[TYPOGRAPHY.h3, { color: colors.text, textAlign: 'center' }]}>
              “{String(question.payload.statement ?? '')}”
            </Text>
          </View>
          <View style={styles.twoCol}>
            {[
              { label: 'MITOS\n(Salah)', value: false, icon: 'close-circle' as const },
              { label: 'FAKTA\n(Benar)', value: true, icon: 'checkmark-circle' as const },
            ].map((item) => {
              const selected = ua.isTrue === item.value;
              const pal = getOptionColors(selected);
              return (
                <Pressable
                  key={String(item.value)}
                  disabled={locked}
                  onPress={() => {
                    triggerTap();
                    onChangeAnswer({ isTrue: item.value });
                  }}
                  style={[styles.tfCard, { backgroundColor: pal.bg, borderColor: pal.border }]}
                >
                  <Ionicons
                    name={item.icon}
                    size={30}
                    color={selected ? pal.text : item.value ? colors.success : colors.danger}
                  />
                  <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text, textAlign: 'center' }]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* 3. TAP MUSCLE */}
      {question.type === 'tap_muscle' ? (
        <View style={styles.center}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 4 }]}>
            Ketuk langsung bagian otot pada siluet tubuh:
          </Text>
          <MuscleMap
            side={(question.payload.side as 'front' | 'back') ?? 'front'}
            mode="quiz"
            selectedMuscle={typeof ua.muscleSlug === 'string' ? ua.muscleSlug : null}
            onSelectMuscle={
              locked
                ? undefined
                : (slug) => {
                    onChangeAnswer({ muscleSlug: slug });
                  }
            }
            height={270}
          />
        </View>
      ) : null}

      {/* 4. ORDER STEPS */}
      {question.type === 'order_steps' ? (
        <OrderStepsBody
          items={(question.payload.items as Array<{ id: string; text: string }>) ?? []}
          orderedIds={(ua.orderedIds as string[]) ?? []}
          locked={locked}
          onUpdate={(nextIds) => onChangeAnswer({ orderedIds: nextIds })}
        />
      ) : null}

      {/* 5. MATCH PAIRS */}
      {question.type === 'match_pairs' ? (
        <MatchPairsBody
          leftItems={(question.payload.leftItems as Array<{ id: string; label: string }>) ?? []}
          rightItems={(question.payload.rightItems as Array<{ id: string; label: string }>) ?? []}
          pairs={(ua.pairs as Record<string, string>) ?? {}}
          activeLeftId={activeLeftId}
          locked={locked}
          onSelectLeft={(id) => setActiveLeftId((prev) => (prev === id ? null : id))}
          onUpdatePairs={(nextPairs) => {
            onChangeAnswer({ pairs: nextPairs });
            setActiveLeftId(null);
          }}
        />
      ) : null}
    </Animated.View>
  );
}

function OrderStepsBody({
  items,
  orderedIds,
  locked,
  onUpdate,
}: {
  items: Array<{ id: string; text: string }>;
  orderedIds: string[];
  locked: boolean;
  onUpdate: (next: string[]) => void;
}) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const itemMap = new Map(items.map((it) => [it.id, it.text]));
  const remaining = items.filter((it) => !orderedIds.includes(it.id));

  return (
    <View style={styles.listGap}>
      <View style={[styles.orderTray, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, marginBottom: 6 }]}>
          Urutan pilihanmu ({orderedIds.length}/{items.length}):
        </Text>
        {orderedIds.length === 0 ? (
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, fontStyle: 'italic' }]}>
            Ketuk langkah di bawah secara berurutan 1 → {items.length}
          </Text>
        ) : (
          <View style={styles.orderList}>
            {orderedIds.map((id, idx) => (
              <Pressable
                key={id}
                disabled={locked}
                onPress={() => {
                  triggerTap();
                  onUpdate(orderedIds.filter((x) => x !== id));
                }}
                style={[styles.stepChosen, { backgroundColor: colors.infoSoft, borderColor: colors.info }]}
              >
                <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>{idx + 1}.</Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.text, flex: 1 }]}>
                  {itemMap.get(id) ?? ''}
                </Text>
                {!locked ? <Ionicons name="close-circle" size={18} color={colors.info} /> : null}
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <View style={styles.orderList}>
        {remaining.map((it) => (
          <Pressable
            key={it.id}
            disabled={locked}
            onPress={() => {
              triggerTap();
              onUpdate([...orderedIds, it.id]);
            }}
            style={[
              styles.stepOption,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>{it.text}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function MatchPairsBody({
  leftItems,
  rightItems,
  pairs,
  activeLeftId,
  locked,
  onSelectLeft,
  onUpdatePairs,
}: {
  leftItems: Array<{ id: string; label: string }>;
  rightItems: Array<{ id: string; label: string }>;
  pairs: Record<string, string>;
  activeLeftId: string | null;
  locked: boolean;
  onSelectLeft: (id: string) => void;
  onUpdatePairs: (next: Record<string, string>) => void;
}) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();

  const getPairColorForLeft = (leftId: string) => {
    const idx = leftItems.findIndex((l) => l.id === leftId);
    return colors.pairPalette[idx % colors.pairPalette.length]!;
  };

  const findLeftForRight = (rightId: string) =>
    Object.entries(pairs).find(([, r]) => r === rightId)?.[0] ?? null;

  return (
    <View style={styles.matchGrid}>
      <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
        Ketuk satu item kiri, lalu ketuk pasangannya di kanan:
      </Text>
      <View style={styles.matchColumns}>
        <View style={styles.matchCol}>
          {leftItems.map((left) => {
            const isActive = activeLeftId === left.id;
            const pairedRight = pairs[left.id];
            const pairColor = getPairColorForLeft(left.id);
            const borderColor = isActive ? colors.primary : pairedRight ? pairColor : colors.border;
            const bgColor = isActive
              ? `${colors.primary}20`
              : pairedRight
              ? `${pairColor}18`
              : colors.surfaceElevated;

            return (
              <Pressable
                key={left.id}
                disabled={locked}
                onPress={() => {
                  triggerTap();
                  if (pairedRight) {
                    const next = { ...pairs };
                    delete next[left.id];
                    onUpdatePairs(next);
                  } else {
                    onSelectLeft(left.id);
                  }
                }}
                style={[styles.matchCard, { backgroundColor: bgColor, borderColor }]}
              >
                <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>{left.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.matchCol}>
          {rightItems.map((right) => {
            const matchedLeft = findLeftForRight(right.id);
            const pairColor = matchedLeft ? getPairColorForLeft(matchedLeft) : colors.border;
            const bgColor = matchedLeft ? `${pairColor}18` : colors.surfaceElevated;

            return (
              <Pressable
                key={right.id}
                disabled={locked}
                onPress={() => {
                  triggerTap();
                  if (!activeLeftId) return;
                  const next = { ...pairs };
                  // Bersihkan jika right sudah dipakai left lain
                  for (const [k, v] of Object.entries(next)) {
                    if (v === right.id) delete next[k];
                  }
                  next[activeLeftId] = right.id;
                  onUpdatePairs(next);
                }}
                style={[styles.matchCard, { backgroundColor: bgColor, borderColor: pairColor }]}
              >
                <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>{right.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: SPACING.md,
  },
  prompt: {
    marginBottom: 4,
  },
  listGap: {
    gap: SPACING.sm + 4,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
    minHeight: 60,
  },
  letterBadge: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm - 2,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceText: {
    flex: 1,
  },
  statementCard: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.lg,
  },
  twoCol: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
  },
  tfCard: {
    flex: 1,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  center: {
    alignItems: 'center',
  },
  orderTray: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    minHeight: 96,
  },
  orderList: {
    gap: SPACING.sm,
  },
  stepChosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderRadius: RADIUS.sm + 2,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.sm + 2,
    minHeight: 48,
  },
  stepOption: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    minHeight: 48,
    justifyContent: 'center',
  },
  matchGrid: {
    gap: SPACING.sm,
  },
  matchColumns: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  matchCol: {
    flex: 1,
    gap: SPACING.sm,
  },
  matchCard: {
    borderRadius: RADIUS.sm + 4,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.sm + 4,
    minHeight: 68,
    justifyContent: 'center',
  },
});
