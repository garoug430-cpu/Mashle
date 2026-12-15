import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { GameButton } from '@/components/GameButton';
import { isAnswerReady, QuestionCard } from '@/components/QuestionCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, SPACING } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { QuestionItem } from '@/types';

export default function ReviewScreen() {
  const { colors, refreshUser } = useAuth();
  const { triggerCorrect, triggerWrong } = useGameFeedback();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState<unknown>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [explanation, setExplanation] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await apiRequest<{ questions: QuestionItem[] }>('/reviews/due');
        setQuestions(res.questions);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const current = questions[idx];

  const handleCheck = async () => {
    if (!current) return;
    const res = await apiRequest<{ isCorrect: boolean; explanation: string }>('/reviews/submit', {
      method: 'POST',
      body: JSON.stringify({ questionId: current.id, userAnswer }),
    });
    setExplanation(res.explanation);
    setCheckedState(res.isCorrect ? 'correct' : 'wrong');
    if (res.isCorrect) triggerCorrect();
    else triggerWrong();
  };

  const handleNext = async () => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setUserAnswer(null);
      setCheckedState('idle');
    } else {
      await refreshUser();
      setDone(true);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Review Spaced Repetition" />

      {loading ? (
        <View style={{ padding: SPACING.md, gap: 12 }}>
          <Skeleton height={120} />
          <Skeleton height={60} />
        </View>
      ) : done || questions.length === 0 ? (
        <View style={styles.center}>
          <EmptyState
            title={done ? 'Review Selesai!' : 'Semua Materi Segar!'}
            message={
              done
                ? 'Hebat! Soal-soal sulit tadi sudah dijadwalkan ulang.'
                : 'Belum ada soal yang perlu diulang saat ini.'
            }
            mood="happy"
            actionLabel="KEMBALI BELAJAR"
            onAction={() => router.replace('/(tabs)')}
          />
        </View>
      ) : current ? (
        <>
          <ScrollView contentContainerStyle={{ padding: SPACING.md, paddingBottom: 120 }}>
            <QuestionCard
              question={current}
              userAnswer={userAnswer}
              onChangeAnswer={setUserAnswer}
              checkedState={checkedState}
            />
          </ScrollView>
          <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
            <GameButton
              title="PERIKSA"
              onPress={handleCheck}
              disabled={!isAnswerReady(current, userAnswer) || checkedState !== 'idle'}
              variant={isAnswerReady(current, userAnswer) ? 'primary' : 'disabled'}
            />
          </View>
          <FeedbackSheet
            visible={checkedState !== 'idle'}
            isCorrect={checkedState === 'correct'}
            explanation={explanation}
            onContinue={handleNext}
          />
        </>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, justifyContent: 'center' },
  bottomBar: {
    padding: SPACING.md,
    borderTopWidth: BORDER.cardWidth,
  },
});
