import { useState, useCallback, useRef } from 'react';
import type { Box } from '../data/mockBoxes';
import { TRANSITION_DURATION_MS } from '../constants';

export type ViewMode = '2d' | '3d';

export interface BoxTransform {
  x: number;
  y: number;
  z: number;
  heightScale: number;
  rotation: number;
}

/** Ease in-out для плавного старта и финиша */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function useBoxTransition(boxes: Box[], initialMode: ViewMode = '2d') {
  const initialProgress = initialMode === '3d' ? 1 : 0;
  const progressRef = useRef(initialProgress);
  const [progress, setProgress] = useState(initialProgress);

  const transitionRef = useRef<{
    start: number;
    target: number;
    elapsed: number;
  } | null>(null);

  const toggleMode = useCallback(() => {
    const target = progressRef.current > 0.5 ? 0 : 1;
    transitionRef.current = {
      start: progressRef.current,
      target,
      elapsed: 0,
    };
  }, []);

  const onTransitionEnd = useCallback(() => {
    setProgress(progressRef.current);
  }, []);

  const durationSec = TRANSITION_DURATION_MS / 1000;

  const updateTransition = useCallback(
    (delta: number, onDone?: () => void): number => {
      const t = transitionRef.current;
      if (!t) return progressRef.current;
      t.elapsed += delta;
      const k = Math.min(1, t.elapsed / durationSec);
      const eased = easeInOutCubic(k);
      progressRef.current = t.start + (t.target - t.start) * eased;
      if (k >= 1) {
        progressRef.current = t.target;
        transitionRef.current = null;
        onDone?.();
      }
      return progressRef.current;
    },
    [durationSec]
  );

  const mode: ViewMode = progress > 0.5 ? '3d' : '2d';

  return {
    mode,
    progress,
    progressRef,
    transitionRef,
    onTransitionEnd,
    updateTransition,
    toggleMode,
    boxes,
  };
}

export function getBoxTransformAtProgress(box: Box, progress: number): BoxTransform {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  return {
    x: lerp(box.layout2D.x, box.layout3D.x, progress),
    y: lerp(0, box.layout3D.y, progress),
    z: lerp(box.layout2D.z, box.layout3D.z, progress),
    heightScale: lerp(0, 1, progress),
    rotation: lerp(0, box.layout3D.rotation ?? 0, progress),
  };
}
