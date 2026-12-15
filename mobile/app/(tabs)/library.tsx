import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';

interface LibraryCardItem {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  accentKey: 'primary' | 'info' | 'success' | 'gold' | 'purple';
  route:
    | '/exercises'
    | '/muscle-map'
    | '/guided-routine'
    | '/workout-planner'
    | '/nutrition'
    | '/calculators';
}

const MENU_ITEMS: LibraryCardItem[] = [
  {
    title: 'Jadwal Latihan Mandiri',
    subtitle: 'Susun jadwalmu sendiri dengan drag & drop + saran pemula',
    icon: 'calendar',
    accentKey: 'primary',
    route: '/workout-planner',
  },
  {
    title: 'Gerakan',
    subtitle: 'Animasi teknik benar, otot utama & kesalahan umum',
    icon: 'barbell',
    accentKey: 'info',
    route: '/exercises',
  },
  {
    title: 'Peta Otot',
    subtitle: 'Siluet depan/belakang interaktif & status recovery',
    icon: 'body',
    accentKey: 'info',
    route: '/muscle-map',
  },
  {
    title: 'Pemanasan & Pendinginan',
    subtitle: 'Mode guided satu per satu dengan timer hitung mundur',
    icon: 'timer',
    accentKey: 'success',
    route: '/guided-routine',
  },
  {
    title: 'Nutrisi Recovery',
    subtitle: 'Makanan simpel khas Indonesia & contoh menu latihan',
    icon: 'restaurant',
    accentKey: 'gold',
    route: '/nutrition',
  },
  {
    title: 'Alat Hitung & Rutinitas',
    subtitle: 'BMR, TDEE, protein harian, 1RM & jadwal pemula',
    icon: 'calculator',
    accentKey: 'purple',
    route: '/calculators',
  },
];

function LibraryMenuCard({ item, index }: { item: LibraryCardItem; index: number }) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const press = useSharedValue(0);

  const accent = colors[item.accentKey];

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: press.value * 3 },
      { scale: 1 - press.value * 0.015 },
    ],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 65).springify()}>
      <Pressable
        onPressIn={() => {
          press.value = withSpring(1, { damping: 18, stiffness: 320 });
        }}
        onPressOut={() => {
          press.value = withSpring(0, { damping: 14, stiffness: 260 });
        }}
        onPress={() => {
          triggerTap();
          router.push(item.route);
        }}
      >
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              borderBottomColor: accent,
            },
            animStyle,
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: `${accent}20` }]}>
            <Ionicons name={item.icon} size={32} color={accent} />
          </View>
          <View style={styles.textCol}>
            <Text style={[TYPOGRAPHY.h2, { color: colors.text }]}>{item.title}</Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
              {item.subtitle}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.textMuted} />
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

export default function LibraryTabScreen() {
  const { colors } = useAuth();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[TYPOGRAPHY.h1, { color: colors.text }]}>Pustaka</Text>
        <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
          Panduan praktis latihan, recovery otot, nutrisi & kalkulator
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {MENU_ITEMS.map((item, idx) => (
          <LibraryMenuCard key={item.route} item={item} index={idx} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: BORDER.cardWidth,
    gap: 2,
  },
  list: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    borderBottomWidth: 5,
    padding: SPACING.md + 2,
    minHeight: 96,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
    gap: SPACING.xs,
  },
});
