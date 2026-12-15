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
import type { ActivityLevel, Gender } from '@/types';

const ACTIVITY_OPTIONS: Array<{ value: ActivityLevel; label: string; desc: string }> = [
  { value: 'sedentary', label: 'Minim Gerak', desc: 'Banyak duduk, jarang olahraga' },
  { value: 'light', label: 'Ringan', desc: 'Olahraga 1-3 hari/minggu' },
  { value: 'moderate', label: 'Sedang', desc: 'Olahraga 3-5 hari/minggu' },
  { value: 'active', label: 'Aktif', desc: 'Aktivitas fisik 6-7 hari/minggu' },
];

export default function RegisterScreen() {
  const { colors, register, isLoading, error, clearError } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [weightKg, setWeightKg] = useState('60');
  const [heightCm, setHeightCm] = useState('165');
  const [age, setAge] = useState('22');
  const [gender, setGender] = useState<Gender>('male');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('light');
  const [localError, setLocalError] = useState<string | null>(null);

  const goStepTwo = () => {
    clearError();
    setLocalError(null);
    if (name.trim().length < 2) {
      setLocalError('Nama minimal 2 karakter.');
      return;
    }
    if (!email.includes('@')) {
      setLocalError('Masukkan format email yang valid.');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password minimal 6 karakter.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    clearError();
    setLocalError(null);
    const w = Number(weightKg);
    const h = Number(heightCm);
    const a = Number(age);

    if (!Number.isFinite(w) || w < 25 || w > 300) {
      setLocalError('Berat badan harus antara 25 - 300 kg.');
      return;
    }
    if (!Number.isFinite(h) || h < 100 || h > 250) {
      setLocalError('Tinggi badan harus antara 100 - 250 cm.');
      return;
    }
    if (!Number.isFinite(a) || a < 13 || a > 100) {
      setLocalError('Usia minimal 13 tahun.');
      return;
    }

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        weightKg: w,
        heightCm: h,
        age: Math.round(a),
        gender,
        activityLevel,
      });
      router.replace('/(tabs)');
    } catch {
      // handled in AuthContext
    }
  };

  const displayError = localError ?? error;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Mascot mood="excited" size={96} />
            <Text style={[TYPOGRAPHY.h1, { color: colors.text }]}>
              {step === 1 ? 'Buat Akun Baru' : 'Profil Tubuhmu'}
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted, textAlign: 'center' }]}>
              {step === 1
                ? 'Langkah 1 dari 2 • Data akun'
                : 'Langkah 2 dari 2 • Digunakan untuk kalkulator BMR, TDEE & target protein'}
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

          {step === 1 ? (
            <View style={styles.form}>
              <FieldInput
                label="Nama Panggilan"
                value={name}
                onChangeText={setName}
                placeholder="Contoh: Raka"
              />
              <FieldInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="nama@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <FieldInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Minimal 6 karakter"
                secureTextEntry
              />
              <GameButton title="LANJUT" onPress={goStepTwo} style={{ marginTop: 8 }} />
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.row3}>
                <View style={{ flex: 1 }}>
                  <FieldInput
                    label="Berat (kg)"
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <FieldInput
                    label="Tinggi (cm)"
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <FieldInput
                    label="Usia"
                    value={age}
                    onChangeText={setAge}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Jenis Kelamin</Text>
              <View style={styles.row2}>
                {(
                  [
                    { value: 'male', label: 'Laki-laki' },
                    { value: 'female', label: 'Perempuan' },
                  ] as const
                ).map((g) => {
                  const active = gender === g.value;
                  return (
                    <Pressable
                      key={g.value}
                      onPress={() => setGender(g.value)}
                      style={[
                        styles.chipOption,
                        {
                          backgroundColor: active ? colors.infoSoft : colors.surface,
                          borderColor: active ? colors.info : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.info : colors.text },
                        ]}
                      >
                        {g.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Level Aktivitas Saat Ini</Text>
              <View style={{ gap: 8 }}>
                {ACTIVITY_OPTIONS.map((opt) => {
                  const active = activityLevel === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => setActivityLevel(opt.value)}
                      style={[
                        styles.activityCard,
                        {
                          backgroundColor: active ? colors.infoSoft : colors.surface,
                          borderColor: active ? colors.info : colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: active ? colors.info : colors.text }]}>
                        {opt.label}
                      </Text>
                      <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
                        {opt.desc}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <GameButton
                title="DAFTAR & MULAI"
                onPress={handleSubmit}
                loading={isLoading}
                style={{ marginTop: 8 }}
              />
              <GameButton
                title="KEMBALI"
                variant="secondary"
                onPress={() => setStep(1)}
              />
            </View>
          )}

          <Pressable onPress={() => router.back()} style={styles.switchLink}>
            <Text style={[TYPOGRAPHY.body, { color: colors.textMuted }]}>
              Sudah punya akun?{' '}
              <Text style={{ fontFamily: FONTS.extraBold, color: colors.primary }}>Masuk</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function FieldInput({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { colors } = useAuth();
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        {...props}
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
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  header: {
    alignItems: 'center',
    gap: 6,
  },
  errorBox: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
  },
  form: {
    gap: SPACING.sm + 4,
  },
  label: {
    ...TYPOGRAPHY.caption,
  },
  input: {
    height: 50,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    ...TYPOGRAPHY.body,
  },
  row3: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  row2: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  chipOption: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    ...TYPOGRAPHY.caption,
  },
  activityCard: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
  },
  switchLink: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
});
