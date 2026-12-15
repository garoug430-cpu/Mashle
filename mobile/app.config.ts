import type { ExpoConfig, ConfigContext } from 'expo/config';

type Variant = 'development' | 'preview' | 'production';

// APP_VARIANT diisi lewat field "env" di eas.json (per profil build)
const variant = (process.env.APP_VARIANT ?? 'development') as Variant;

// Isi dengan project ID (format UUID) yang muncul setelah menjalankan `eas init`
const EAS_PROJECT_ID = 'd3e21d47-3cba-4d6a-9ae8-096ce0ddff92';

const VARIANTS: Record<Variant, { name: string; id: string; scheme: string }> = {
  development: { name: 'MASHLE (Dev)', id: 'com.mashle.workout.dev', scheme: 'mashle-dev' },
  preview: { name: 'MASHLE (Preview)', id: 'com.mashle.workout.preview', scheme: 'mashle-preview' },
  production: { name: 'MASHLE', id: 'com.mashle.workout', scheme: 'mashle' },
};

const current = VARIANTS[variant] ?? VARIANTS.development;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: current.name,
  slug: 'mashle-workout',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: current.scheme,
  userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  ios: {
    supportsTablet: true,
    bundleIdentifier: current.id,
    buildNumber: '1',
  },
  android: {
    package: current.id,
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#FF7A00',
    },
    permissions: ['VIBRATE'],
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    'expo-asset',
    'expo-audio',
    ['expo-navigation-bar', { hidden: true }],
    ['expo-splash-screen', { backgroundColor: '#FF7A00', resizeMode: 'contain' }],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:4000',
    appVariant: variant,
    ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}),
  },
});
