export interface ThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  onAccent: string;
  onAccentMuted: string;
  overlay: string;
  shadowOverlay: string;
  shineOverlay: string;

  primary: string;
  primaryShadow: string;
  primarySoft: string;
  primaryGradient: [string, string];

  success: string;
  successShadow: string;
  successSoft: string;
  successGradient: [string, string];

  danger: string;
  dangerShadow: string;
  dangerSoft: string;

  gold: string;
  goldShadow: string;
  goldSoft: string;
  goldGradient: [string, string];

  info: string;
  infoShadow: string;
  infoSoft: string;
  infoGradient: [string, string];

  purple: string;
  purpleShadow: string;
  purpleSoft: string;

  pink: string;
  pinkShadow: string;
  pinkSoft: string;

  silver: string;
  bronze: string;

  disabled: string;
  disabledShadow: string;
  disabledText: string;
  white: string;

  muscleSilhouette: string;
  muscleNeutral: string;
  muscleStroke: string;
  muscleStageGradient: [string, string];

  confettiPalette: string[];
  pairPalette: string[];

  mascot: {
    skin: string;
    hair: string;
    shirt: string;
    sleeve: string;
    bolt: string;
    pants: string;
    shoe: string;
    cheek: string;
    eye: string;
    floorShadow: string;
  };
}

export const LIGHT_COLORS: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F4F7FB',
  surfaceMuted: '#EBF0F7',
  surfaceElevated: '#FFFFFF',
  border: '#DCE4F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textMuted: '#475569', // Rasio kontras > 7:1 di atas putih & #F4F7FB (WCAG AA+)
  onAccent: '#FFFFFF',
  onAccentMuted: '#FFFFFFD9',
  overlay: 'rgba(15, 23, 42, 0.48)',
  shadowOverlay: 'rgba(15, 23, 42, 0.2)',
  shineOverlay: 'rgba(255, 255, 255, 0.35)',

  primary: '#EA580C', // Oranye energik dengan kontras AA untuk teks putih & gelap
  primaryShadow: '#C2410C',
  primarySoft: '#FFEDD5',
  primaryGradient: ['#FF7A00', '#EA580C'],

  success: '#16A34A',
  successShadow: '#15803D',
  successSoft: '#DCFCE7',
  successGradient: ['#22C55E', '#16A34A'],

  danger: '#DC2626',
  dangerShadow: '#B91C1C',
  dangerSoft: '#FEE2E2',

  gold: '#D97706',
  goldShadow: '#B45309',
  goldSoft: '#FEF3C7',
  goldGradient: ['#FBBF24', '#D97706'],

  info: '#1D74E6',
  infoShadow: '#1E5BB8',
  infoSoft: '#DBEAFE',
  infoGradient: ['#3898FF', '#1D74E6'],

  purple: '#9333EA',
  purpleShadow: '#7E22CE',
  purpleSoft: '#F3E8FF',

  pink: '#DB2777',
  pinkShadow: '#BE185D',
  pinkSoft: '#FCE7F3',

  silver: '#64748B',
  bronze: '#B45309',

  disabled: '#E2E8F0',
  disabledShadow: '#CBD5E1',
  disabledText: '#64748B',
  white: '#FFFFFF',

  muscleSilhouette: '#E2E8F0',
  muscleNeutral: '#94A3B8',
  muscleStroke: '#64748B',
  muscleStageGradient: ['#F8FAFC', '#EBF2FC'],

  confettiPalette: ['#FF7A00', '#22C55E', '#F59E0B', '#2B8DFB', '#EC4899', '#A855F7'],
  pairPalette: ['#1D74E6', '#EA580C', '#9333EA', '#16A34A'],

  mascot: {
    skin: '#FDE68A',
    hair: '#1E293B',
    shirt: '#2B8DFB',
    sleeve: '#38BDF8',
    bolt: '#FACC15',
    pants: '#1E293B',
    shoe: '#FF7A00',
    cheek: '#FB7185',
    eye: '#0F172A',
    floorShadow: '#CBD5E1',
  },
};

export const DARK_COLORS: ThemeColors = {
  background: '#0B1426',
  surface: '#132038',
  surfaceMuted: '#1A2B4B',
  surfaceElevated: '#182844',
  border: '#253A5E',
  borderStrong: '#334E7A',
  text: '#F8FAFC',
  textMuted: '#CBD5E1', // Kontras tinggi di atas #0B1426 & #182844 (WCAG AA+)
  onAccent: '#FFFFFF',
  onAccentMuted: '#FFFFFFD9',
  overlay: 'rgba(2, 6, 23, 0.7)',
  shadowOverlay: 'rgba(0, 0, 0, 0.45)',
  shineOverlay: 'rgba(255, 255, 255, 0.25)',

  primary: '#FF851B',
  primaryShadow: '#C75B00',
  primarySoft: '#3D210B',
  primaryGradient: ['#FF9436', '#EA580C'],

  success: '#22C55E',
  successShadow: '#15803D',
  successSoft: '#123824',
  successGradient: ['#34D399', '#16A34A'],

  danger: '#F87171',
  dangerShadow: '#B91C1C',
  dangerSoft: '#3B181E',

  gold: '#FBBF24',
  goldShadow: '#B45309',
  goldSoft: '#3A2C10',
  goldGradient: ['#FCD34D', '#D97706'],

  info: '#3898FF',
  infoShadow: '#1D6FD8',
  infoSoft: '#132D4F',
  infoGradient: ['#60A5FA', '#2563EB'],

  purple: '#C084FC',
  purpleShadow: '#7E22CE',
  purpleSoft: '#2E184A',

  pink: '#F472B6',
  pinkShadow: '#BE185D',
  pinkSoft: '#421630',

  silver: '#94A3B8',
  bronze: '#F59E0B',

  disabled: '#1E293B',
  disabledShadow: '#0F172A',
  disabledText: '#94A3B8',
  white: '#FFFFFF',

  muscleSilhouette: '#1E3252',
  muscleNeutral: '#3B5988',
  muscleStroke: '#64748B',
  muscleStageGradient: ['#101D34', '#182C4D'],

  confettiPalette: ['#FF851B', '#22C55E', '#FBBF24', '#3898FF', '#F472B6', '#C084FC'],
  pairPalette: ['#3898FF', '#FF851B', '#C084FC', '#22C55E'],

  mascot: {
    skin: '#FDE68A',
    hair: '#0F172A',
    shirt: '#2B8DFB',
    sleeve: '#38BDF8',
    bolt: '#FACC15',
    pants: '#334155',
    shoe: '#FF851B',
    cheek: '#FB7185',
    eye: '#0F172A',
    floorShadow: '#0F172A',
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
} as const;

export const RADIUS = {
  sm: 10,
  card: 16,
  button: 16,
  lg: 20,
  chip: 999,
} as const;

export const BORDER = {
  cardWidth: 2,
  thickWidth: 3,
  buttonShadowDepth: 4,
} as const;

export const TOUCH_TARGET = {
  minHeight: 48,
  minWidth: 48,
} as const;

export const ELEVATION = {
  none: {
    shadowOpacity: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const FONTS = {
  regular: 'Nunito_400Regular',
  semiBold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
  extraBold: 'Nunito_800ExtraBold',
} as const;

export const TYPOGRAPHY = {
  display: { fontFamily: FONTS.extraBold, fontSize: 34, lineHeight: 40, letterSpacing: 0.8 },
  h1: { fontFamily: FONTS.extraBold, fontSize: 26, lineHeight: 32 },
  h2: { fontFamily: FONTS.extraBold, fontSize: 21, lineHeight: 27 },
  h3: { fontFamily: FONTS.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: FONTS.regular, fontSize: 16, lineHeight: 23 },
  bodyBold: { fontFamily: FONTS.bold, fontSize: 16, lineHeight: 23 },
  caption: { fontFamily: FONTS.semiBold, fontSize: 13, lineHeight: 18 },
  micro: { fontFamily: FONTS.extraBold, fontSize: 11, lineHeight: 15, letterSpacing: 0.5 },
  button: { fontFamily: FONTS.extraBold, fontSize: 15, lineHeight: 20, letterSpacing: 0.6 },
} as const;

/**
 * Menghasilkan pasangan gradasi 2 warna dari warna dasar unit backend
 * agar tetap konsisten tanpa hardcode di layar.
 */
export function getUnitGradient(unitColor: string, colors: ThemeColors): [string, string] {
  const normalized = unitColor.toUpperCase();
  if (normalized === '#FF7A00') return colors.primaryGradient;
  if (normalized === '#2B8DFB') return colors.infoGradient;
  if (normalized === '#22C55E') return colors.successGradient;
  if (normalized === '#F59E0B') return colors.goldGradient;
  if (normalized === '#A855F7') return [colors.purple, colors.purpleShadow];
  if (normalized === '#EC4899') return [colors.pink, colors.pinkShadow];
  return [unitColor, unitColor];
}
