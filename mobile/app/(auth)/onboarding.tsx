import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameButton } from '@/components/GameButton';
import { Mascot, type MascotMood } from '@/components/Mascot';
import { BORDER, FONTS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

interface SlideData {
  mood: MascotMood;
  badge: string;
  title: string;
  body: string;
  disclaimer?: string;
}

const SLIDES: SlideData[] = [
  {
    mood: 'excited',
    badge: '1 / 3 • MAIN & BELAJAR',
    title: 'Belajar Workout Dari Nol',
    body: 'Kuasai dasar olahraga lewat level singkat 3 menit, kumpulkan XP, jaga streak harian, dan pahami otot yang bekerja.',
  },
  {
    mood: 'happy',
    badge: '2 / 3 • AMAN UNTUK PEMULA',
    title: 'Gerakan Jelas & Nutrisi Lokal',
    body: 'Lihat animasi gerak interaktif, peta recovery otot, timer pemanasan, serta panduan makanan simpel khas Indonesia.',
  },
  {
    mood: 'default',
    badge: '3 / 3 • PENTING DIKETAHUI',
    title: 'Utamakan Keselamatanmu',
    body: 'Mulailah perlahan sesuai kemampuan tubuhmu. Tidak ada hasil instan, yang terpenting adalah konsistensi aman.',
    disclaimer:
      'Disclaimer: Konten MASHLE bersifat edukasi umum, bukan saran medis. Hentikan latihan segera jika merasakan nyeri tajam atau pusing, dan konsultasikan ke tenaga kesehatan profesional bila memiliki kondisi kesehatan tertentu.',
  },
];

export default function OnboardingScreen() {
  const { colors, markOnboardingDone } = useAuth();
  const [step, setStep] = useState(0);

  const slide = SLIDES[step]!;
  const isLast = step === SLIDES.length - 1;

  const handleNext = async () => {
    if (!isLast) {
      setStep((s) => s + 1);
      return;
    }
    await markOnboardingDone();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.topDots}>
        {SLIDES.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.dot,
              {
                width: idx === step ? 28 : 10,
                backgroundColor: idx === step ? colors.primary : colors.border,
              },
            ]}
          />
        ))}
      </View>

      <Animated.View
        key={step}
        entering={FadeInRight.duration(240)}
        exiting={FadeOutLeft.duration(180)}
        style={styles.centerContent}
      >
        <View style={[styles.pill, { backgroundColor: colors.infoSoft }]}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.info }]}>{slide.badge}</Text>
        </View>

        <Mascot mood={slide.mood} size={156} />

        <Text style={[TYPOGRAPHY.h1, styles.title, { color: colors.text }]}>{slide.title}</Text>
        <Text style={[TYPOGRAPHY.body, styles.body, { color: colors.textMuted }]}>
          {slide.body}
        </Text>

        {slide.disclaimer ? (
          <View
            style={[
              styles.disclaimerBox,
              { backgroundColor: colors.goldSoft, borderColor: colors.gold },
            ]}
          >
            <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>{slide.disclaimer}</Text>
          </View>
        ) : null}
      </Animated.View>

      <View style={styles.footer}>
        <GameButton
          title={isLast ? 'MULAI SEKARANG' : 'LANJUT'}
          onPress={handleNext}
        />
        {!isLast ? (
          <GameButton
            title="LEWATI KE LOGIN"
            variant="secondary"
            onPress={async () => {
              await markOnboardingDone();
              router.replace('/(auth)/login');
            }}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  topDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: SPACING.sm,
  },
  dot: {
    height: 10,
    borderRadius: 999,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
  },
  pill: {
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.chip,
  },
  title: {
    textAlign: 'center',
  },
  body: {
    textAlign: 'center',
    maxWidth: 320,
  },
  disclaimerBox: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    marginTop: SPACING.xs,
  },
  footer: {
    gap: SPACING.sm + 4,
  },
});
