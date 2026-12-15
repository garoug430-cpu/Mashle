import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { BORDER, RADIUS, SPACING, TOUCH_TARGET, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import {
  ANATOMICAL_MUSCLES,
  BODY_SILHOUETTE,
  COMBINED_FIBER_LINES,
  MUSCLES_BY_SIDE,
  type MuscleAnatomySpec,
} from '@/data/muscles';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import { useMotionConfig } from '@/hooks/useMotionConfig';
import type { MuscleRecoveryStatus } from '@/types';

export type MuscleMapMode = 'quiz' | 'highlight' | 'recovery';

interface MuscleMapProps {
  side?: 'front' | 'back';
  allowFlip?: boolean;
  mode?: MuscleMapMode;
  selectedMuscle?: string | null;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  recoveryMap?: Record<string, MuscleRecoveryStatus>;
  onSelectMuscle?: (backendSlug: string, spec?: MuscleAnatomySpec) => void;
  height?: number;
  enableZoom?: boolean;
  showStageGradient?: boolean;
}

export const MUSCLE_LABELS_ID: Record<string, string> = {
  dada: 'Dada (Pectoralis)',
  bahu: 'Bahu (Deltoid)',
  bisep: 'Bisep & Lengan Bawah',
  trisep: 'Trisep & Lengan Bawah',
  perut: 'Perut (Abs & Obliques)',
  punggung_atas: 'Punggung Atas & Lats',
  punggung_bawah: 'Punggung Bawah',
  paha_depan: 'Paha Depan & Adductor',
  paha_belakang: 'Paha Belakang (Hamstring)',
  bokong: 'Bokong (Gluteus)',
  betis: 'Betis & Tulang Kering',
};

interface ResolvedMuscleRenderItem {
  spec: MuscleAnatomySpec;
  fill: string;
  stroke: string;
  isSelected: boolean;
  shouldPulse: boolean;
}

/**
 * Otot biasa tanpa animasi apa pun, di-memo untuk menghindari render ulang.
 */
const StaticMusclePath = React.memo(function StaticMusclePath({
  spec,
  fill,
  stroke,
  isSelected,
  onSelect,
}: {
  spec: MuscleAnatomySpec;
  fill: string;
  stroke: string;
  isSelected: boolean;
  onSelect?: (spec: MuscleAnatomySpec) => void;
}) {
  return (
    <Path
      d={spec.d}
      fill={fill}
      fillOpacity={isSelected ? 0.95 : 0.85}
      stroke={stroke}
      strokeWidth={isSelected ? 2.5 : 1.4}
      strokeLinejoin="round"
      onPress={onSelect ? () => onSelect(spec) : undefined}
    />
  );
});

/**
 * Lapisan statis tunggal (siluet gabungan + otot non-target + 1 path garis serat gabungan).
 */
const StaticMuscleLayer = React.memo(function StaticMuscleLayer({
  svgWidth,
  svgHeight,
  side,
  silhouetteFill,
  accentStroke,
  fiberStroke,
  nonTargetMuscles,
  onSelect,
}: {
  svgWidth: number;
  svgHeight: number;
  side: 'front' | 'back';
  silhouetteFill: string;
  accentStroke: string;
  fiberStroke: string;
  nonTargetMuscles: ResolvedMuscleRenderItem[];
  onSelect?: (spec: MuscleAnatomySpec) => void;
}) {
  return (
    <Svg width={svgWidth} height={svgHeight} viewBox="0 0 240 400">
      {/* 1 Path gabungan untuk seluruh siluet tubuh */}
      <Path d={BODY_SILHOUETTE.combinedBody} fill={silhouetteFill} />
      <Path
        d={side === 'front' ? BODY_SILHOUETTE.clavicleLine : BODY_SILHOUETTE.spineCenterLine}
        stroke={accentStroke}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
        opacity={0.7}
      />

      {/* Otot statis non-target (React.memo, 0 animasi) */}
      {nonTargetMuscles.map((item) => (
        <StaticMusclePath
          key={item.spec.id}
          spec={item.spec}
          fill={item.fill}
          stroke={item.stroke}
          isSelected={item.isSelected}
          onSelect={onSelect}
        />
      ))}

      {/* 1 Path gabungan untuk seluruh garis serat otot di sisi aktif */}
      <Path
        d={COMBINED_FIBER_LINES[side]}
        fill="none"
        stroke={fiberStroke}
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.5}
      />
    </Svg>
  );
});

export function MuscleMap({
  side: initialSide = 'front',
  allowFlip = false,
  mode = 'highlight',
  selectedMuscle = null,
  primaryMuscles = [],
  secondaryMuscles = [],
  recoveryMap = {},
  onSelectMuscle,
  height = 310,
  enableZoom = false,
  showStageGradient = false,
}: MuscleMapProps) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const { reducedMotion, duration } = useMotionConfig();

  const [side, setSide] = useState<'front' | 'back'>(initialSide);
  const [zoomed, setZoomed] = useState(false);

  // SATU shared value bersama untuk animasi denyut seluruh otot target
  const pulse = useSharedValue(1);
  const flipSpin = useSharedValue(0);

  // Ripple sentuh berbasis View (tanpa animatedProps SVG)
  const rippleX = useSharedValue(0);
  const rippleY = useSharedValue(0);
  const rippleProgress = useSharedValue(0);

  // Pinch & Pan shared values
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  const svgWidth = height * (240 / 400);

  useEffect(() => {
    setSide(initialSide);
  }, [initialSide]);

  const { staticMuscles, pulsingMuscles } = useMemo(() => {
    const list = MUSCLES_BY_SIDE[side];
    const staticList: ResolvedMuscleRenderItem[] = [];
    const pulseList: ResolvedMuscleRenderItem[] = [];

    const isMatched = (spec: MuscleAnatomySpec, targets: string[]) =>
      targets.includes(spec.id) || targets.includes(spec.backendSlug);

    for (const spec of list) {
      const isSelected = selectedMuscle === spec.id || selectedMuscle === spec.backendSlug;
      let item: ResolvedMuscleRenderItem;

      if (mode === 'quiz') {
        item = isSelected
          ? { spec, fill: colors.info, stroke: colors.infoShadow, isSelected: true, shouldPulse: true }
          : { spec, fill: colors.muscleNeutral, stroke: colors.muscleStroke, isSelected: false, shouldPulse: false };
      } else if (mode === 'recovery') {
        const status = recoveryMap[spec.backendSlug] ?? 'siap';
        if (status === 'lelah') {
          item = {
            spec,
            fill: colors.danger,
            stroke: isSelected ? colors.text : colors.dangerShadow,
            isSelected,
            shouldPulse: true,
          };
        } else if (status === 'hampir_pulih') {
          item = {
            spec,
            fill: colors.gold,
            stroke: isSelected ? colors.text : colors.goldShadow,
            isSelected,
            shouldPulse: isSelected,
          };
        } else {
          item = {
            spec,
            fill: colors.success,
            stroke: isSelected ? colors.text : colors.successShadow,
            isSelected,
            shouldPulse: isSelected,
          };
        }
      } else if (isMatched(spec, primaryMuscles)) {
        item = {
          spec,
          fill: colors.primary,
          stroke: colors.primaryShadow,
          isSelected: true,
          shouldPulse: true,
        };
      } else if (isMatched(spec, secondaryMuscles)) {
        item = {
          spec,
          fill: colors.info,
          stroke: colors.infoShadow,
          isSelected: false,
          shouldPulse: false,
        };
      } else {
        item = {
          spec,
          fill: colors.muscleNeutral,
          stroke: colors.muscleStroke,
          isSelected: false,
          shouldPulse: false,
        };
      }

      if (item.shouldPulse) {
        pulseList.push(item);
      } else {
        staticList.push(item);
      }
    }

    return { staticMuscles: staticList, pulsingMuscles: pulseList };
  }, [
    colors,
    mode,
    primaryMuscles,
    recoveryMap,
    secondaryMuscles,
    selectedMuscle,
    side,
  ]);

  const hasPulsing = pulsingMuscles.length > 0;

  useEffect(() => {
    if (reducedMotion || !hasPulsing) {
      cancelAnimation(pulse);
      pulse.value = 1;
      return;
    }
    pulse.value = 0.55;
    pulse.value = withRepeat(
      withTiming(1, { duration: 850, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => {
      cancelAnimation(pulse);
    };
  }, [hasPulsing, pulse, reducedMotion]);

  const handleSwitchSide = useCallback(
    (nextSide: 'front' | 'back') => {
      if (nextSide === side) return;
      triggerTap();
      if (!reducedMotion) {
        flipSpin.value = withSequence(
          withTiming(90, { duration: 130, easing: Easing.in(Easing.ease) }),
          withTiming(0, { duration: 170, easing: Easing.out(Easing.ease) })
        );
      }
      setTimeout(() => setSide(nextSide), reducedMotion ? 0 : 120);
    },
    [flipSpin, reducedMotion, side, triggerTap]
  );

  const resetZoom = useCallback(() => {
    triggerTap();
    scale.value = withSpring(1);
    savedScale.value = 1;
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedX.value = 0;
    savedY.value = 0;
    setZoomed(false);
  }, [savedScale, savedX, savedY, scale, translateX, translateY, triggerTap]);

  const handleMuscleTap = useCallback(
    (spec: MuscleAnatomySpec) => {
      triggerTap();
      if (!reducedMotion) {
        rippleX.value = (spec.center.x / 240) * svgWidth;
        rippleY.value = (spec.center.y / 400) * height;
        rippleProgress.value = 0.01;
        rippleProgress.value = withTiming(1, {
          duration: duration(400),
          easing: Easing.out(Easing.quad),
        });
      }
      if (enableZoom && scale.value > 1.05) setZoomed(true);
      onSelectMuscle?.(spec.backendSlug, spec);
    },
    [
      duration,
      enableZoom,
      height,
      onSelectMuscle,
      reducedMotion,
      rippleProgress,
      rippleX,
      rippleY,
      scale,
      svgWidth,
      triggerTap,
    ]
  );

  const pinchGesture = useMemo(
    () =>
      Gesture.Pinch()
        .enabled(enableZoom)
        .onUpdate((e) => {
          scale.value = Math.max(1, Math.min(2.4, savedScale.value * e.scale));
        })
        .onEnd(() => {
          savedScale.value = scale.value;
          if (scale.value <= 1.05) {
            scale.value = withSpring(1);
            savedScale.value = 1;
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
            savedX.value = 0;
            savedY.value = 0;
          }
        }),
    [enableZoom, savedScale, savedX, savedY, scale, translateX, translateY]
  );

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(enableZoom)
        .onUpdate((e) => {
          if (savedScale.value <= 1.05) return;
          const limit = (savedScale.value - 1) * 75;
          translateX.value = Math.max(-limit, Math.min(limit, savedX.value + e.translationX));
          translateY.value = Math.max(-limit, Math.min(limit, savedY.value + e.translationY));
        })
        .onEnd(() => {
          savedX.value = translateX.value;
          savedY.value = translateY.value;
        }),
    [enableZoom, savedScale, savedX, savedY, translateX, translateY]
  );

  const composedGesture = useMemo(
    () => Gesture.Simultaneous(pinchGesture, panGesture),
    [panGesture, pinchGesture]
  );

  const stageTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateY: `${flipSpin.value}deg` },
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  // SATU useAnimatedStyle untuk seluruh lapisan otot target yang berdenyut
  const pulseOverlayStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
  }));

  const rippleViewStyle = useAnimatedStyle(() => {
    const s = 0.4 + rippleProgress.value * 1.4;
    return {
      opacity: rippleProgress.value > 0 && rippleProgress.value < 1 ? (1 - rippleProgress.value) * 0.75 : 0,
      transform: [
        { translateX: rippleX.value - 18 },
        { translateY: rippleY.value - 18 },
        { scale: s },
      ],
    };
  });

  const selectedSpec = useMemo(
    () =>
      ANATOMICAL_MUSCLES.find(
        (m) => m.id === selectedMuscle || m.backendSlug === selectedMuscle
      ),
    [selectedMuscle]
  );

  const stageBody = (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[styles.svgWrap, { width: svgWidth, height }, stageTransformStyle]}>
        {/* Lapisan 1: Statis (Siluet + Otot Non-Target + Serat Gabungan) */}
        <StaticMuscleLayer
          svgWidth={svgWidth}
          svgHeight={height}
          side={side}
          silhouetteFill={colors.muscleSilhouette}
          accentStroke={colors.borderStrong}
          fiberStroke={colors.background}
          nonTargetMuscles={staticMuscles}
          onSelect={onSelectMuscle ? handleMuscleTap : undefined}
        />

        {/* Lapisan 2: Dinamis Overlay (Otot Target Berdenyut via 1 Animated.View opacity) */}
        {pulsingMuscles.length > 0 ? (
          <Animated.View
            pointerEvents="box-none"
            style={[StyleSheet.absoluteFill, pulseOverlayStyle]}
          >
            <Svg width={svgWidth} height={height} viewBox="0 0 240 400">
              {pulsingMuscles.map((item) => (
                <Path
                  key={`pulse-${item.spec.id}`}
                  d={item.spec.d}
                  fill={item.fill}
                  stroke={item.stroke}
                  strokeWidth={item.isSelected ? 2.6 : 1.8}
                  strokeLinejoin="round"
                  onPress={onSelectMuscle ? () => handleMuscleTap(item.spec) : undefined}
                />
              ))}
            </Svg>
          </Animated.View>
        ) : null}

        {/* Efek Ripple Sentuh View ringan (tanpa SVG animatedProps) */}
        <Animated.View
          pointerEvents="none"
          style={[styles.rippleRing, { borderColor: colors.info }, rippleViewStyle]}
        />
      </Animated.View>
    </GestureDetector>
  );

  return (
    <View style={styles.container}>
      {allowFlip ? (
        <View style={styles.topControls}>
          <View style={[styles.flipRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {(['front', 'back'] as const).map((tabSide) => {
              const active = side === tabSide;
              return (
                <Pressable
                  key={tabSide}
                  onPress={() => handleSwitchSide(tabSide)}
                  style={[styles.flipBtn, active && { backgroundColor: colors.info }]}
                >
                  <Ionicons
                    name="sync-outline"
                    size={13}
                    color={active ? colors.onAccent : colors.textMuted}
                  />
                  <Text
                    style={[
                      TYPOGRAPHY.micro,
                      { color: active ? colors.onAccent : colors.textMuted },
                    ]}
                  >
                    {tabSide === 'front' ? 'DEPAN' : 'BELAKANG'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {enableZoom && zoomed ? (
            <Pressable
              onPress={resetZoom}
              style={[styles.resetZoomBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Ionicons name="contract-outline" size={14} color={colors.text} />
              <Text style={[TYPOGRAPHY.micro, { color: colors.text }]}>1x</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {showStageGradient ? (
        <LinearGradient
          colors={colors.muscleStageGradient}
          style={[styles.stageBox, { borderColor: colors.border }]}
        >
          {stageBody}
          {enableZoom ? (
            <Text style={[TYPOGRAPHY.micro, { color: colors.textMuted }]}>
              Cubit untuk zoom • Ketuk otot untuk detail
            </Text>
          ) : null}
        </LinearGradient>
      ) : (
        stageBody
      )}

      {selectedMuscle && mode === 'quiz' ? (
        <View style={[styles.selectedChip, { backgroundColor: colors.infoSoft, borderColor: colors.info }]}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.info }]}>
            Dipilih: {selectedSpec?.nameId ?? MUSCLE_LABELS_ID[selectedMuscle] ?? selectedMuscle}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.sm,
    width: '100%',
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  flipRow: {
    flexDirection: 'row',
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
    padding: 3,
    gap: SPACING.xs,
  },
  flipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.md,
    minHeight: TOUCH_TARGET.minHeight - 12,
    borderRadius: RADIUS.chip,
  },
  resetZoomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm + 4,
    minHeight: TOUCH_TARGET.minHeight - 10,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
  stageBox: {
    width: '100%',
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    overflow: 'hidden',
    gap: SPACING.xs,
  },
  svgWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rippleRing: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 36,
    height: 36,
    borderRadius: RADIUS.chip,
    borderWidth: 3,
  },
  selectedChip: {
    paddingHorizontal: SPACING.md - 2,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.chip,
    borderWidth: BORDER.cardWidth,
  },
});
