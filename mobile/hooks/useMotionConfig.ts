import { useReducedMotion } from 'react-native-reanimated';

/**
 * Mengikuti pengaturan aksesibilitas "Reduce Motion" perangkat.
 * Semua animasi berat/berulang dapat mempercepat atau menonaktifkan gerak saat aktif.
 */
export function useMotionConfig() {
  const reducedMotion = useReducedMotion();

  return {
    reducedMotion,
    duration: (ms: number) => (reducedMotion ? 0 : ms),
    springConfig: reducedMotion
      ? { damping: 50, stiffness: 500 }
      : { damping: 16, stiffness: 240 },
  };
}
