import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  SlideInRight,
  SlideOutLeft,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfettiOverlay } from '@/components/ConfettiOverlay';
import { EmptyState } from '@/components/EmptyState';
import { FeedbackSheet } from '@/components/FeedbackSheet';
import { GameButton } from '@/components/GameButton';
import { Mascot } from '@/components/Mascot';
import {
  evaluateQuestionLocally,
  getCorrectAnswerText,
  isAnswerReady,
  QuestionCard,
} from '@/components/QuestionCard';
import { Skeleton } from '@/components/Skeleton';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useProgress } from '@/context/ProgressContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { apiRequest } from '@/services/api';
import type { LessonCompleteResponse, QuestionItem } from '@/types';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const levelId = Number(id);
  const { colors } = useAuth();
  const { submitLessonCompletion, isSubmitting } = useProgress();
  const { triggerCorrect, triggerWrong, triggerCelebrate } = useGameFeedback();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [levelTitle, setLevelTitle] = useState('');
  const [unitColor, setUnitColor] = useState(colors.primary);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showingIntro, setShowingIntro] = useState(true);
  const [userAnswer, setUserAnswer] = useState<unknown>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [recordedAnswers, setRecordedAnswers] = useState<
    Array<{ questionId: number; userAnswer: unknown }>
  >([]);

  const [resultData, setResultData] = useState<LessonCompleteResponse | null>(null);
  const [displayXp, setDisplayXp] = useState(0);

  const progressAnim = useSharedValue(0);

  const loadQuestions = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiRequest<{
        level: { id: number; title: string; unitColor: string };
        questions: QuestionItem[];
      }>(`/levels/${levelId}/questions`);
      setLevelTitle(res.level.title);
      setUnitColor(res.level.unitColor || colors.primary);
      setQuestions(res.questions);
      const firstHasIntro = Boolean(res.questions[0]?.introTitle);
      setShowingIntro(firstHasIntro);
      progressAnim.value = 0;
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Gagal memuat soal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [levelId]);

  // Animasi count-up XP pada layar hasil
  useEffect(() => {
    if (!resultData) return;
    triggerCelebrate();
    const target = resultData.xpBreakdown.totalEarned;
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setDisplayXp(target);
        clearInterval(timer);
      } else {
        setDisplayXp(current);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [resultData, triggerCelebrate]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${Math.round(progressAnim.value * 100)}%`,
  }));

  const currentQuestion = questions[currentIndex];

  const handleExit = () => {
    Alert.alert(
      'Keluar dari Lesson?',
      'Progres soal pada sesi ini tidak akan disimpan.',
      [
        { text: 'Lanjut Belajar', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: () => router.back() },
      ]
    );
  };

  const handleCheck = () => {
    if (!currentQuestion) return;
    const isCorrect = evaluateQuestionLocally(currentQuestion, userAnswer);
    setCheckedState(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) triggerCorrect();
    else triggerWrong();

    const completedRatio = (currentIndex + 1) / Math.max(1, questions.length);
    progressAnim.value = withTiming(completedRatio, { duration: 350 });
  };

  const handleContinue = async () => {
    if (!currentQuestion) return;
    const nextRecorded = [
      ...recordedAnswers,
      { questionId: currentQuestion.id, userAnswer },
    ];
    setRecordedAnswers(nextRecorded);

    if (currentIndex + 1 < questions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      setUserAnswer(null);
      setCheckedState('idle');
      setShowingIntro(Boolean(questions[nextIdx]?.introTitle));
      return;
    }

    // Selesai semua soal: kirim ke server
    try {
      const res = await submitLessonCompletion(levelId, nextRecorded);
      setResultData(res);
    } catch (err) {
      Alert.alert(
        'Gagal Menyimpan Hasil',
        err instanceof Error ? err.message : 'Periksa koneksi internetmu lalu coba lagi.'
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, padding: SPACING.lg }]}>
        <Skeleton height={22} />
        <Skeleton height={160} style={{ marginTop: 24 }} />
        <Skeleton height={64} style={{ marginTop: 16 }} />
        <Skeleton height={64} style={{ marginTop: 12 }} />
      </SafeAreaView>
    );
  }

  if (loadError || !currentQuestion) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background, justifyContent: 'center' }]}>
        <EmptyState
          title="Soal Tidak Dapat Dimuat"
          message={loadError ?? 'Belum ada soal di level ini.'}
          actionLabel="COBA LAGI"
          onAction={loadQuestions}
        />
      </SafeAreaView>
    );
  }

  // LAYAR HASIL
  if (resultData) {
    const stars = resultData.xpBreakdown.stars;
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <ConfettiOverlay active={resultData.passed} />
        <View style={styles.resultContainer}>
          <Mascot mood={resultData.passed ? 'excited' : 'sad'} size={146} />

          <Text style={[TYPOGRAPHY.h1, { color: colors.text, textAlign: 'center' }]}>
            {resultData.passed ? 'Level Selesai!' : 'Hampir Berhasil!'}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textMuted, textAlign: 'center' }]}>
            {levelTitle} • Akurasi {resultData.xpBreakdown.accuracyPercent}%
          </Text>

          {/* Bintang 1-3 muncul bergantian dengan pantulan */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map((n) => (
              <BouncingStar key={n} active={n <= stars} delay={n * 180} />
            ))}
          </View>

          <Animated.View entering={ZoomIn.delay(220).springify()} style={{ width: '100%' }}>
            <LinearGradient
              colors={colors.goldGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.xpResultCard, { borderColor: colors.goldShadow }]}
            >
              <Ionicons name="flash" size={34} color={colors.onAccent} />
              <View>
                <Text style={[TYPOGRAPHY.h1, { color: colors.onAccent }]}>+{displayXp} XP</Text>
                <Text style={[TYPOGRAPHY.caption, { color: colors.onAccent }]}>
                  {resultData.correctCount} benar • {resultData.wrongCount} salah
                </Text>
                <Text style={[TYPOGRAPHY.micro, { color: colors.onAccentMuted }]}>
                  Base {resultData.xpBreakdown.baseXp} + Akurasi {resultData.xpBreakdown.accuracyBonus}
                  {resultData.xpBreakdown.perfectBonus > 0
                    ? ` + Perfect ${resultData.xpBreakdown.perfectBonus}`
                    : ''}
                  {resultData.xpBreakdown.streakBonus > 0
                    ? ` + Streak ${resultData.xpBreakdown.streakBonus}`
                    : ''}
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {resultData.newBadges.length > 0 ? (
            <View
              style={[
                styles.badgeEarnedBox,
                { backgroundColor: colors.infoSoft, borderColor: colors.info },
              ]}
            >
              <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>
                Badge Baru Diraih!
              </Text>
              {resultData.newBadges.map((b) => (
                <Text key={b.slug} style={[TYPOGRAPHY.bodyBold, { color: colors.text }]}>
                  • {b.title}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={{ width: '100%', marginTop: SPACING.md }}>
            <GameButton title="LANJUT" onPress={() => router.replace('/(tabs)')} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // LAYAR KARTU MATERI / SOAL
  const ready = isAnswerReady(currentQuestion, userAnswer);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {/* Top Progress Bar + Tombol X */}
      <View style={styles.topRow}>
        <Pressable onPress={handleExit} hitSlop={12} accessibilityLabel="Keluar lesson">
          <Ionicons name="close" size={30} color={colors.textMuted} />
        </Pressable>

        <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
          <Animated.View
            style={[styles.progressFill, { backgroundColor: unitColor }, progressStyle]}
          >
            <View style={[styles.progressShine, { backgroundColor: colors.shineOverlay }]} />
          </Animated.View>
        </View>

        <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
          {currentIndex + 1}/{questions.length}
        </Text>
      </View>

      {showingIntro && currentQuestion.introTitle ? (
        <Animated.View
          key={`intro-${currentQuestion.id}`}
          entering={SlideInRight.duration(220)}
          exiting={SlideOutLeft.duration(180)}
          style={styles.introWrap}
        >
          <View
            style={[
              styles.introCard,
              { backgroundColor: colors.surface, borderColor: unitColor },
            ]}
          >
            <Mascot mood="happy" size={108} />
            <View style={[styles.introPill, { backgroundColor: `${unitColor}22` }]}>
              <Text style={[TYPOGRAPHY.micro, { color: unitColor }]}>MATERI SINGKAT</Text>
            </View>
            <Text style={[TYPOGRAPHY.h2, { color: colors.text, textAlign: 'center' }]}>
              {currentQuestion.introTitle}
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.text, textAlign: 'center' }]}>
              {currentQuestion.introBody}
            </Text>
          </View>

          <GameButton
            title="PAHAM, LANJUT SOAL"
            onPress={() => setShowingIntro(false)}
          />
        </Animated.View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={styles.questionScroll}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View
              key={`q-${currentQuestion.id}`}
              entering={SlideInRight.duration(220)}
              exiting={SlideOutLeft.duration(180)}
            >
              <QuestionCard
                question={currentQuestion}
                userAnswer={userAnswer}
                onChangeAnswer={setUserAnswer}
                checkedState={checkedState}
              />
            </Animated.View>
          </ScrollView>

          <View style={[styles.bottomBar, { borderTopColor: colors.border }]}>
            <GameButton
              title={isSubmitting ? 'MENYIMPAN...' : 'PERIKSA'}
              onPress={handleCheck}
              disabled={!ready || checkedState !== 'idle'}
              loading={isSubmitting}
              variant={ready ? 'primary' : 'disabled'}
            />
          </View>

          <FeedbackSheet
            visible={checkedState !== 'idle'}
            isCorrect={checkedState === 'correct'}
            correctAnswerText={
              checkedState === 'wrong' ? getCorrectAnswerText(currentQuestion) : undefined
            }
            explanation={currentQuestion.explanation}
            onContinue={handleContinue}
          />
        </>
      )}
    </SafeAreaView>
  );
}

function BouncingStar({ active, delay }: { active: boolean; delay: number }) {
  const { colors } = useAuth();
  const scale = useSharedValue(0.2);

  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 9, stiffness: 220 }));
  }, [delay, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={style}>
      <Ionicons
        name={active ? 'star' : 'star-outline'}
        size={48}
        color={active ? colors.gold : colors.border}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
  },
  progressTrack: {
    flex: 1,
    height: 14,
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.chip,
    overflow: 'hidden',
  },
  progressShine: {
    height: 4,
    marginHorizontal: SPACING.sm - 2,
    marginTop: 2,
    borderRadius: RADIUS.chip,
  },
  introWrap: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  introCard: {
    flex: 1,
    marginVertical: SPACING.md,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  introPill: {
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADIUS.chip,
  },
  questionScroll: {
    padding: SPACING.md,
    paddingBottom: 120,
  },
  bottomBar: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderTopWidth: BORDER.cardWidth,
  },
  resultContainer: {
    flex: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginVertical: SPACING.xs,
  },
  xpResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    width: '100%',
    justifyContent: 'center',
  },
  badgeEarnedBox: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    width: '100%',
    gap: SPACING.xs,
  },
});
