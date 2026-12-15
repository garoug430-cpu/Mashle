import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import {
  type BreathPhase,
  type MuscleZone,
  resolveExerciseAnimation,
} from '@/data/animations';
import { useMotionConfig } from '@/hooks/useMotionConfig';
import type { ExerciseAnimationData } from '@/types';

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);
const AnimatedPath = Animated.createAnimatedComponent(Path);

interface ExerciseAnimationProps {
  slug?: string;
  animationData: ExerciseAnimationData;
  primaryMuscles?: string[];
  height?: number;
  showControls?: boolean;
}

const BREATH_LABELS: Record<BreathPhase, string> = {
  inhale: 'Tarik Napas',
  exhale: 'Hembuskan',
  steady: 'Napas Teratur',
};

/**
 * Komponen ExerciseAnimation:
 * - Keyframe koordinat sendi 2D akurat dengan perspektif ganda (tampak samping & depan)
 * - Properti latar kontekstual (matras, dinding, atau kursi) agar posisi kaki/tangan logis
 * - Highlight otot target mengikuti fase gerakan + indikator napas & kontrol 0.5x/1x
 * - Otomatis jeda saat layar tidak fokus atau aplikasi masuk background
 */
export function ExerciseAnimation({
  slug,
  animationData,
  primaryMuscles = [],
  height = 228,
  showControls = true,
}: ExerciseAnimationProps) {
  const { colors } = useAuth();
  const { reducedMotion } = useMotionConfig();

  const resolved = useMemo(
    () => resolveExerciseAnimation(slug, animationData, primaryMuscles),
    [animationData, primaryMuscles, slug]
  );
  const { keyframes, phases, view, prop } = resolved;
  const isFront = view === 'front';

  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [paused, setPaused] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  const progress = useSharedValue(0);
  const glowPulse = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      setAppActive(state === 'active');
    });
    return () => sub.remove();
  }, []);

  const shouldAnimate = !paused && !reducedMotion && isFocused && appActive;
  const duration = Math.round(resolved.cycleDurationMs / speed);

  const baseUpper = useMemo(
    () =>
      primaryMuscles.some((m) =>
        ['dada', 'bahu', 'bisep', 'trisep', 'punggung_atas'].includes(m)
      ),
    [primaryMuscles]
  );
  const baseCore = useMemo(
    () => primaryMuscles.some((m) => ['perut', 'punggung_bawah'].includes(m)),
    [primaryMuscles]
  );
  const baseLower = useMemo(
    () =>
      primaryMuscles.some((m) =>
        ['paha_depan', 'paha_belakang', 'bokong', 'betis'].includes(m)
      ),
    [primaryMuscles]
  );

  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(progress);
      return;
    }
    progress.value = 0;
    if (loopEnabled) {
      progress.value = withRepeat(
        withTiming(1, { duration, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      progress.value = withTiming(1, { duration, easing: Easing.linear }, (finished) => {
        if (finished) runOnJS(setPaused)(true);
      });
    }
    return () => {
      cancelAnimation(progress);
    };
  }, [duration, loopEnabled, progress, shouldAnimate]);

  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(glowPulse);
      glowPulse.value = 0.5;
      return;
    }
    glowPulse.value = withRepeat(
      withTiming(1, { duration: 750, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => {
      cancelAnimation(glowPulse);
    };
  }, [glowPulse, shouldAnimate]);

  useAnimatedReaction(
    () => {
      const t = progress.value;
      for (let i = 0; i < phases.length; i++) {
        const p = phases[i]!;
        if (t >= p.fromT && t <= p.toT) return i;
      }
      return 0;
    },
    (nextIdx, prevIdx) => {
      if (nextIdx !== prevIdx) {
        runOnJS(setPhaseIdx)(nextIdx);
      }
    },
    [phases]
  );

  const currentPhase = phases[phaseIdx] ?? phases[0]!;
  const activeZone: MuscleZone = currentPhase.activeZone;

  const highlightUpper = baseUpper || activeZone === 'upper' || activeZone === 'all';
  const highlightCore = baseCore || activeZone === 'core' || activeZone === 'all';
  const highlightLower = baseLower || activeZone === 'lower' || activeZone === 'all';

  const pose = useDerivedValue(() => {
    'worklet';
    const t = progress.value;
    let k0 = keyframes[0]!;
    let k1 = keyframes[keyframes.length - 1]!;

    for (let i = 0; i < keyframes.length - 1; i++) {
      const curr = keyframes[i]!;
      const next = keyframes[i + 1]!;
      if (t >= curr.t && t <= next.t) {
        k0 = curr;
        k1 = next;
        break;
      }
    }

    const span = Math.max(0.0001, k1.t - k0.t);
    const localT = Math.max(0, Math.min(1, (t - k0.t) / span));
    const f = 0.5 - 0.5 * Math.cos(Math.PI * localT);
    const lerp = (a: number, b: number) => a + (b - a) * f;

    const hx = lerp(k0.hx, k1.hx);
    const hy = lerp(k0.hy, k1.hy);
    const spineX = lerp(k0.spineX, k1.spineX);
    const spineY = lerp(k0.spineY, k1.spineY);

    const lShX = lerp(k0.lShX, k1.lShX);
    const lShY = lerp(k0.lShY, k1.lShY);
    const rShX = lerp(k0.rShX, k1.rShX);
    const rShY = lerp(k0.rShY, k1.rShY);
    const lHipX = lerp(k0.lHipX, k1.lHipX);
    const lHipY = lerp(k0.lHipY, k1.lHipY);
    const rHipX = lerp(k0.rHipX, k1.rHipX);
    const rHipY = lerp(k0.rHipY, k1.rHipY);

    const lElX = lerp(k0.lElX, k1.lElX);
    const lElY = lerp(k0.lElY, k1.lElY);
    const rElX = lerp(k0.rElX, k1.rElX);
    const rElY = lerp(k0.rElY, k1.rElY);
    const lHaX = lerp(k0.lHaX, k1.lHaX);
    const lHaY = lerp(k0.lHaY, k1.lHaY);
    const rHaX = lerp(k0.rHaX, k1.rHaX);
    const rHaY = lerp(k0.rHaY, k1.rHaY);

    const lKnX = lerp(k0.lKnX, k1.lKnX);
    const lKnY = lerp(k0.lKnY, k1.lKnY);
    const rKnX = lerp(k0.rKnX, k1.rKnX);
    const rKnY = lerp(k0.rKnY, k1.rKnY);
    const lFoX = lerp(k0.lFoX, k1.lFoX);
    const lFoY = lerp(k0.lFoY, k1.lFoY);
    const rFoX = lerp(k0.rFoX, k1.rFoX);
    const rFoY = lerp(k0.rFoY, k1.rFoY);

    const lToeX = lFoX + lerp(k0.lToeDx, k1.lToeDx);
    const lToeY = lFoY + lerp(k0.lToeDy, k1.lToeDy);
    const rToeX = rFoX + lerp(k0.rToeDx, k1.rToeDx);
    const rToeY = rFoY + lerp(k0.rToeDy, k1.rToeDy);

    const shMidX = (lShX + rShX) * 0.5;
    const shMidY = (lShY + rShY) * 0.5;
    const hipMidX = (lHipX + rHipX) * 0.5;
    const hipMidY = (lHipY + rHipY) * 0.5;

    const neckX = shMidX + (hx - shMidX) * 0.42;
    const neckY = shMidY + (hy - shMidY) * 0.42;

    const thighGlowX = (lHipX + lKnX) * 0.5;
    const thighGlowY = (lHipY + lKnY) * 0.5;

    const minX = Math.min(hx, lFoX, rFoX, lHaX, rHaX, hipMidX, shMidX);
    const maxX = Math.max(hx, lFoX, rFoX, lHaX, rHaX, hipMidX, shMidX);
    const shadowCx = (minX + maxX) * 0.5;
    const spanX = Math.max(26, (maxX - minX) * 0.52);
    const highestFootY = Math.min(lFoY, rFoY);
    const jumpFactor = Math.max(0.72, 1 - Math.max(0, 178 - highestFootY) * 0.004);
    const shadowRx = Math.min(72, spanX * jumpFactor);

    return {
      hx,
      hy,
      neckX,
      neckY,
      shMidX,
      shMidY,
      hipMidX,
      hipMidY,
      spineX,
      spineY,
      lShX,
      lShY,
      rShX,
      rShY,
      lHipX,
      lHipY,
      rHipX,
      rHipY,
      lElX,
      lElY,
      rElX,
      rElY,
      lHaX,
      lHaY,
      rHaX,
      rHaY,
      lKnX,
      lKnY,
      rKnX,
      rKnY,
      lFoX,
      lFoY,
      rFoX,
      rFoY,
      lToeX,
      lToeY,
      rToeX,
      rToeY,
      thighGlowX,
      thighGlowY,
      shadowCx,
      shadowRx,
    };
  });

  const headProps = useAnimatedProps(() => ({ cx: pose.value.hx, cy: pose.value.hy }));
  const neckProps = useAnimatedProps(() => ({
    x1: pose.value.shMidX,
    y1: pose.value.shMidY,
    x2: pose.value.neckX,
    y2: pose.value.neckY,
  }));

  // Tampak depan: poligon torso atletik; Tampak samping: kurva tulang belakang
  const torsoPathProps = useAnimatedProps(() => {
    const p = pose.value;
    if (isFront) {
      return {
        d: `M ${p.lShX} ${p.lShY} L ${p.rShX} ${p.rShY} L ${p.rHipX} ${p.rHipY} L ${p.lHipX} ${p.lHipY} Z`,
      };
    }
    return {
      d: `M ${p.hipMidX} ${p.hipMidY} Q ${p.spineX} ${p.spineY} ${p.shMidX} ${p.shMidY}`,
    };
  });

  const lUpperArmProps = useAnimatedProps(() => ({
    x1: pose.value.lShX,
    y1: pose.value.lShY,
    x2: pose.value.lElX,
    y2: pose.value.lElY,
  }));
  const lForeArmProps = useAnimatedProps(() => ({
    x1: pose.value.lElX,
    y1: pose.value.lElY,
    x2: pose.value.lHaX,
    y2: pose.value.lHaY,
  }));
  const lHandProps = useAnimatedProps(() => ({ cx: pose.value.lHaX, cy: pose.value.lHaY }));

  const rUpperArmProps = useAnimatedProps(() => ({
    x1: pose.value.rShX,
    y1: pose.value.rShY,
    x2: pose.value.rElX,
    y2: pose.value.rElY,
  }));
  const rForeArmProps = useAnimatedProps(() => ({
    x1: pose.value.rElX,
    y1: pose.value.rElY,
    x2: pose.value.rHaX,
    y2: pose.value.rHaY,
  }));
  const rHandProps = useAnimatedProps(() => ({ cx: pose.value.rHaX, cy: pose.value.rHaY }));

  const lThighProps = useAnimatedProps(() => ({
    x1: pose.value.lHipX,
    y1: pose.value.lHipY,
    x2: pose.value.lKnX,
    y2: pose.value.lKnY,
  }));
  const lShinProps = useAnimatedProps(() => ({
    x1: pose.value.lKnX,
    y1: pose.value.lKnY,
    x2: pose.value.lFoX,
    y2: pose.value.lFoY,
  }));
  const lFootProps = useAnimatedProps(() => ({
    x1: pose.value.lFoX,
    y1: pose.value.lFoY,
    x2: pose.value.lToeX,
    y2: pose.value.lToeY,
  }));

  const rThighProps = useAnimatedProps(() => ({
    x1: pose.value.rHipX,
    y1: pose.value.rHipY,
    x2: pose.value.rKnX,
    y2: pose.value.rKnY,
  }));
  const rShinProps = useAnimatedProps(() => ({
    x1: pose.value.rKnX,
    y1: pose.value.rKnY,
    x2: pose.value.rFoX,
    y2: pose.value.rFoY,
  }));
  const rFootProps = useAnimatedProps(() => ({
    x1: pose.value.rFoX,
    y1: pose.value.rFoY,
    x2: pose.value.rToeX,
    y2: pose.value.rToeY,
  }));

  const shadowProps = useAnimatedProps(() => ({
    cx: pose.value.shadowCx,
    rx: pose.value.shadowRx,
  }));

  const upperGlowProps = useAnimatedProps(() => ({
    cx: pose.value.shMidX,
    cy: pose.value.shMidY + 3,
    r: 12 + glowPulse.value * 5,
    fillOpacity: 0.22 + glowPulse.value * 0.25,
  }));
  const coreGlowProps = useAnimatedProps(() => ({
    cx: pose.value.spineX,
    cy: pose.value.spineY,
    r: 12 + glowPulse.value * 5,
    fillOpacity: 0.22 + glowPulse.value * 0.25,
  }));
  const lowerGlowProps = useAnimatedProps(() => ({
    cx: pose.value.thighGlowX,
    cy: pose.value.thighGlowY,
    r: 13 + glowPulse.value * 5,
    fillOpacity: 0.22 + glowPulse.value * 0.25,
  }));

  const breathScale = useDerivedValue(() => {
    const b = currentPhase.breath;
    if (b === 'inhale') return 1 + glowPulse.value * 0.28;
    if (b === 'exhale') return 1.25 - glowPulse.value * 0.25;
    return 1.08;
  });

  const breathDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  const bodyBase = colors.text;
  const upperColor = highlightUpper ? colors.primary : bodyBase;
  const torsoColor = highlightCore ? colors.primary : bodyBase;
  const lowerColor = highlightLower ? colors.primary : bodyBase;
  const backLimbOpacity = isFront ? 1 : 0.48;

  return (
    <View
      style={[
        styles.stage,
        {
          height,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 220 205">
        {/* Latar studio */}
        <Rect x="0" y="164" width="220" height="41" fill={colors.surfaceMuted} />
        <Line x1="0" y1="164" x2="220" y2="164" stroke={colors.border} strokeWidth="1.5" />
        <Line x1="14" y1="186" x2="206" y2="186" stroke={colors.borderStrong} strokeWidth="3" strokeLinecap="round" />

        {/* Properti kontekstual: Dinding / Kursi / Matras */}
        {prop === 'wall' ? (
          <>
            <Rect x="176" y="18" width="44" height="168" fill={colors.surfaceElevated} />
            <Line x1="176" y1="18" x2="176" y2="186" stroke={colors.borderStrong} strokeWidth="3" />
          </>
        ) : null}

        {prop === 'chair' ? (
          <>
            <Line x1="44" y1="140" x2="44" y2="185" stroke={colors.borderStrong} strokeWidth="4" strokeLinecap="round" />
            <Line x1="78" y1="140" x2="78" y2="185" stroke={colors.borderStrong} strokeWidth="4" strokeLinecap="round" />
            <Rect x="36" y="134" width="50" height="8" rx="4" fill={colors.infoSoft} stroke={colors.info} strokeWidth="2" />
          </>
        ) : null}

        {prop === 'mat' ? (
          <Rect x="24" y="180" width="172" height="5" rx="2.5" fill={colors.info} opacity={0.35} />
        ) : null}

        {/* Bayangan lantai dinamis */}
        <AnimatedEllipse animatedProps={shadowProps} cy="187" ry="4" fill={colors.shadowOverlay} />

        {/* Glow otot target fase aktif */}
        {highlightUpper ? <AnimatedCircle animatedProps={upperGlowProps} fill={colors.primary} /> : null}
        {highlightCore ? <AnimatedCircle animatedProps={coreGlowProps} fill={colors.primary} /> : null}
        {highlightLower ? <AnimatedCircle animatedProps={lowerGlowProps} fill={colors.primary} /> : null}

        {/* Sisi kanan / belakang */}
        <AnimatedLine animatedProps={rUpperArmProps} stroke={upperColor} strokeOpacity={backLimbOpacity} strokeWidth="7" strokeLinecap="round" />
        <AnimatedLine animatedProps={rForeArmProps} stroke={upperColor} strokeOpacity={backLimbOpacity} strokeWidth="6" strokeLinecap="round" />
        <AnimatedCircle animatedProps={rHandProps} r="3.8" fill={colors.mascot.skin} opacity={isFront ? 1 : 0.72} />
        <AnimatedLine animatedProps={rThighProps} stroke={lowerColor} strokeOpacity={backLimbOpacity} strokeWidth="8" strokeLinecap="round" />
        <AnimatedLine animatedProps={rShinProps} stroke={lowerColor} strokeOpacity={backLimbOpacity} strokeWidth="7" strokeLinecap="round" />
        <AnimatedLine animatedProps={rFootProps} stroke={colors.mascot.shoe} strokeOpacity={isFront ? 1 : 0.62} strokeWidth="5.5" strokeLinecap="round" />

        {/* Leher, Torso & Kepala */}
        <AnimatedLine animatedProps={neckProps} stroke={colors.mascot.skin} strokeWidth="6" strokeLinecap="round" />
        <AnimatedPath
          animatedProps={torsoPathProps}
          stroke={torsoColor}
          strokeWidth={isFront ? 8 : 11.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={isFront ? torsoColor : 'none'}
        />
        <AnimatedCircle animatedProps={headProps} r="10.8" fill={colors.info} />

        {/* Sisi kiri / depan */}
        <AnimatedLine animatedProps={lThighProps} stroke={lowerColor} strokeWidth="8.2" strokeLinecap="round" />
        <AnimatedLine animatedProps={lShinProps} stroke={lowerColor} strokeWidth="7.2" strokeLinecap="round" />
        <AnimatedLine animatedProps={lFootProps} stroke={colors.mascot.shoe} strokeWidth="6" strokeLinecap="round" />
        <AnimatedLine animatedProps={lUpperArmProps} stroke={upperColor} strokeWidth="7.2" strokeLinecap="round" />
        <AnimatedLine animatedProps={lForeArmProps} stroke={upperColor} strokeWidth="6.2" strokeLinecap="round" />
        <AnimatedCircle animatedProps={lHandProps} r="4.1" fill={colors.mascot.skin} />
      </Svg>

      {/* Indikator Fase & Napas di kiri atas */}
      <View style={styles.phaseOverlay}>
        <View style={[styles.phasePill, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.primary }]} numberOfLines={1}>
            {currentPhase.label}
          </Text>
        </View>
        <View style={[styles.breathPill, { backgroundColor: colors.infoSoft, borderColor: colors.info }]}>
          <Animated.View
            style={[styles.breathDot, { backgroundColor: colors.info }, breathDotStyle]}
          />
          <Text style={[TYPOGRAPHY.micro, { color: colors.info }]}>
            {BREATH_LABELS[currentPhase.breath]}
          </Text>
        </View>
      </View>

      {/* Kontrol Putar/Jeda, Kecepatan, & Loop di kanan atas */}
      {showControls ? (
        <View style={styles.controlsOverlay}>
          <Pressable
            onPress={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: speed === 0.5 ? colors.infoSoft : colors.surfaceElevated,
                borderColor: speed === 0.5 ? colors.info : colors.border,
              },
            ]}
            accessibilityLabel="Ubah kecepatan animasi"
          >
            <Text style={[TYPOGRAPHY.micro, { color: speed === 0.5 ? colors.info : colors.text }]}>
              {speed}x
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setLoopEnabled((l) => !l)}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: loopEnabled ? colors.primarySoft : colors.surfaceElevated,
                borderColor: loopEnabled ? colors.primary : colors.border,
              },
            ]}
            accessibilityLabel="Mode loop"
          >
            <Ionicons
              name="repeat"
              size={15}
              color={loopEnabled ? colors.primary : colors.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => {
              if (paused && !loopEnabled) {
                progress.value = 0;
              }
              setPaused((p) => !p);
            }}
            style={[
              styles.ctrlBtn,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
            accessibilityLabel={paused ? 'Putar animasi' : 'Jeda animasi'}
          >
            <Ionicons name={paused ? 'play' : 'pause'} size={15} color={colors.text} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    overflow: 'hidden',
    position: 'relative',
  },
  phaseOverlay: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.sm,
    maxWidth: '62%',
    gap: SPACING.xs,
    alignItems: 'flex-start',
  },
  phasePill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.chip,
    borderWidth: 1.5,
  },
  breathPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs + 2,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.chip,
    borderWidth: 1.5,
  },
  breathDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.chip,
  },
  controlsOverlay: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  ctrlBtn: {
    minHeight: TOUCH_TARGET.minHeight - 14,
    minWidth: 34,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
