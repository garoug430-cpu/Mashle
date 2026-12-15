import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect } from 'expo-router';
import { Mascot } from '@/components/Mascot';
import { SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function SplashGateScreen() {
  const { user, isBootstrapping, hasSeenOnboarding, colors } = useAuth();

  useEffect(() => {
    // Bootstrapping ditangani otomatis oleh AuthProvider
  }, []);

  if (!isBootstrapping) {
    if (user) {
      return <Redirect href="/(tabs)" />;
    }
    if (!hasSeenOnboarding) {
      return <Redirect href="/(auth)/onboarding" />;
    }
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <LinearGradient colors={colors.primaryGradient} style={styles.container}>
      <Mascot mood="excited" size={148} />
      <Text style={[TYPOGRAPHY.display, styles.brand, { color: colors.onAccent }]}>MASHLE</Text>
      <Text style={[TYPOGRAPHY.bodyBold, styles.tagline, { color: colors.onAccentMuted }]}>
        Belajar Workout Pemula Jadi Seru
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  brand: {
    letterSpacing: 3,
    marginTop: SPACING.md,
  },
  tagline: {
    textAlign: 'center',
  },
});
