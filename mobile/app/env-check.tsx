import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { API_BASE_URL } from '@/services/api';

export default function EnvCheckScreen() {
  const { colors } = useAuth();
  const cfg = Constants.expoConfig;

  const rows: Array<[string, string]> = [
    ['APP_NAME', process.env.EXPO_PUBLIC_APP_NAME ?? cfg?.name ?? '-'],
    ['API_URL', API_BASE_URL],
    ['VARIANT', String(cfg?.extra?.appVariant ?? '-')],
    ['PACKAGE', cfg?.android?.package ?? '-'],
    ['VERSION', cfg?.version ?? '-'],
    ['MODE', __DEV__ ? 'development' : 'production'],
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Environment Check" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: SPACING.sm }}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>{label}</Text>
              <Text style={[TYPOGRAPHY.bodyBold, { color: colors.text }]} selectable>
                {value}
              </Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: SPACING.md, gap: SPACING.md },
  row: { gap: 2 },
});
