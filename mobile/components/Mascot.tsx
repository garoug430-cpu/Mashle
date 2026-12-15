import React, { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { useAuth } from '@/context/AuthContext';
import { useMotionConfig } from '@/hooks/useMotionConfig';

export type MascotMood = 'default' | 'happy' | 'excited' | 'sad';

interface MascotProps {
  mood?: MascotMood;
  size?: number;
}

/**
 * Maskot original MASHLE: karakter atlet mungil ber-headband oranye.
 * Seluruh warna mengambil dari Design Tokens di constants/theme.ts.
 */
export function Mascot({ mood = 'default', size = 120 }: MascotProps) {
  const { colors } = useAuth();
  const { reducedMotion } = useMotionConfig();
  const floatY = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      floatY.value = 0;
      return;
    }
    floatY.value = withRepeat(
      withTiming(mood === 'excited' ? -7 : -4, {
        duration: mood === 'excited' ? 650 : 1200,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
  }, [floatY, mood, reducedMotion]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const m = colors.mascot;

  return (
    <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, animStyle]}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Ellipse cx="60" cy="110" rx="30" ry="6" fill={m.floorShadow} opacity={0.5} />

        <Rect x="44" y="88" width="11" height="16" rx="5.5" fill={m.pants} />
        <Rect x="65" y="88" width="11" height="16" rx="5.5" fill={m.pants} />
        <Rect x="40" y="99" width="17" height="8" rx="4" fill={m.shoe} />
        <Rect x="63" y="99" width="17" height="8" rx="4" fill={m.shoe} />

        {mood === 'excited' ? (
          <>
            <Path d="M32 62 Q16 42 22 26" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
            <Path d="M88 62 Q104 42 98 26" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
            <Circle cx="22" cy="25" r="6" fill={m.skin} />
            <Circle cx="98" cy="25" r="6" fill={m.skin} />
          </>
        ) : mood === 'sad' ? (
          <>
            <Path d="M32 62 Q22 76 26 86" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
            <Path d="M88 62 Q98 76 94 86" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <Path d="M32 62 Q18 68 24 78" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
            <Path d="M88 62 Q102 68 96 78" stroke={m.sleeve} strokeWidth="10" strokeLinecap="round" fill="none" />
          </>
        )}

        <Rect x="32" y="54" width="56" height="40" rx="18" fill={m.shirt} />
        <Path d="M62 63 L55 74 H61 L58 84 L68 71 H62 Z" fill={m.bolt} />

        <Circle cx="60" cy="36" r="24" fill={m.skin} />
        <Path d="M40 24 Q48 8 60 14 Q72 8 80 24 Z" fill={m.hair} />
        <Rect x="36" y="21" width="48" height="8" rx="4" fill={m.shoe} />
        <Path d="M82 24 L92 18 L90 27 Z" fill={m.shoe} />

        {mood === 'happy' || mood === 'excited' ? (
          <>
            <Path d="M46 37 Q50 32 54 37" stroke={m.eye} strokeWidth="3" strokeLinecap="round" fill="none" />
            <Path d="M66 37 Q70 32 74 37" stroke={m.eye} strokeWidth="3" strokeLinecap="round" fill="none" />
            <Path d="M51 44 Q60 53 69 44" stroke={m.eye} strokeWidth="3" strokeLinecap="round" fill="none" />
            <Circle cx="44" cy="43" r="3" fill={m.cheek} opacity={0.6} />
            <Circle cx="76" cy="43" r="3" fill={m.cheek} opacity={0.6} />
          </>
        ) : mood === 'sad' ? (
          <>
            <Circle cx="50" cy="37" r="3" fill={m.eye} />
            <Circle cx="70" cy="37" r="3" fill={m.eye} />
            <Path d="M52 48 Q60 42 68 48" stroke={m.eye} strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <Circle cx="50" cy="37" r="3.2" fill={m.eye} />
            <Circle cx="70" cy="37" r="3.2" fill={m.eye} />
            <Circle cx="51" cy="36" r="1" fill={colors.white} />
            <Circle cx="71" cy="36" r="1" fill={colors.white} />
            <Path d="M53 45 Q60 50 67 45" stroke={m.eye} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}
