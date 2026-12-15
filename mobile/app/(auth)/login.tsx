import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameButton } from '@/components/GameButton';
import { Mascot } from '@/components/Mascot';
import { BORDER, FONTS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const { colors, login, isLoading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleLogin = async () => {
    clearError();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Email dan password wajib diisi.');
      return;
    }
    try {
      await login(email.trim(), password);
      router.replace('/(tabs)');
    } catch {
      // Error sudah diset ke AuthContext
    }
  };

  const displayError = localError ?? error;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Mascot mood={displayError ? 'sad' : 'happy'} size={118} />
            <Text style={[TYPOGRAPHY.h1, { color: colors.text }]}>Masuk ke MASHLE</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textMuted, textAlign: 'center' }]}>
              Lanjutkan streak latihan dan belajarmu hari ini!
            </Text>
          </View>

          {displayError ? (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Text style={[TYPOGRAPHY.caption, { color: colors.danger }]}>{displayError}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.text }]}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="nama@email.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.text }]}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={colors.textMuted}
                secureTextEntry
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
            </View>

            <GameButton
              title="MASUK"
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginTop: SPACING.sm }}
            />
          </View>

          <Pressable
            onPress={() => {
              clearError();
              router.push('/(auth)/register');
            }}
            style={styles.switchLink}
          >
            <Text style={[TYPOGRAPHY.body, { color: colors.textMuted }]}>
              Belum punya akun?{' '}
              <Text style={{ fontFamily: FONTS.extraBold, color: colors.primary }}>
                Daftar Gratis
              </Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  errorBox: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
  },
  form: {
    gap: SPACING.md,
  },
  field: {
    gap: 6,
  },
  label: {
    ...TYPOGRAPHY.caption,
  },
  input: {
    height: 52,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.body,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
});
