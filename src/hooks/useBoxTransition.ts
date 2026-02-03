import { useState, useCallback, useRef, useMemo } from 'react';
import type { Box } from '../data/mockBoxes';
import { TRANSITION_DURATION_MS } from '../constants';
import { computeLayout2DRows, computeLayout2DColumns, type Layout2DPoint, type ContainerSize } from '../utils/layout2D';

export type ViewMode = '3d' | 'rows' | 'columns';

export interface BoxTransform {
  x: number;
  y: number;
  z: number;
  heightScale: number;
  rotation: number;
}

export function useBoxTransition(boxes: Box[], initialMode: ViewMode = 'rows', containerSize?: ContainerSize) {
  const initialProgress = initialMode === '3d' ? 1 : 0;
  const initialBlend = initialMode === 'columns' ? 1 : 0;
  const progressRef = useRef(initialProgress);
  const layoutBlendRef = useRef(initialBlend);
  const [progress, setProgress] = useState(initialProgress);
  const [mode, setModeState] = useState<ViewMode>(initialMode);
  const last2DModeRef = useRef<ViewMode>(initialMode === '3d' ? 'rows' : initialMode);

  const transitionRef = useRef<{
    start: number;
    target: number;
    elapsed: number;
  } | null>(null);

  const layoutBlendTransitionRef = useRef<{
    start: number;
    target: number;
    elapsed: number;
  } | null>(null);

  const layout2DRows = useMemo(
    () => computeLayout2DRows(boxes, containerSize),
    [boxes, containerSize]
  );
  const layout2DColumns = useMemo(
    () => computeLayout2DColumns(boxes, containerSize),
    [boxes, containerSize]
  );

  const setMode = useCallback((newMode: ViewMode) => {
    if (newMode === '3d') {
      if (mode === 'rows' || mode === 'columns') last2DModeRef.current = mode;
      setModeState('3d');
      transitionRef.current = {
        start: progressRef.current,
        target: 1,
        elapsed: 0,
      };
    } else {
      setModeState(newMode);
      last2DModeRef.current = newMode;
      layoutBlendTransitionRef.current = {
        start: layoutBlendRef.current,
        target: newMode === 'rows' ? 0 : 1,
        elapsed: 0,
      };
      if (progressRef.current > 0.01) {
        transitionRef.current = {
          start: progressRef.current,
          target: 0,
          elapsed: 0,
        };
      }
    }
  }, [mode]);

  const onTransitionEnd = useCallback(() => {
    setProgress(progressRef.current);
  }, []);

  const durationSec = TRANSITION_DURATION_MS / 1000;

  const updateTransition = useCallback(
    (delta: number, onDone?: () => void): number => {
      const t = transitionRef.current;
      const bt = layoutBlendTransitionRef.current;

      if (t) {
        t.elapsed += delta;
        const k = Math.min(1, t.elapsed / durationSec);
        progressRef.current = t.start + (t.target - t.start) * k;
        if (k >= 1) {
          progressRef.current = t.target;
          transitionRef.current = null;
          onDone?.();
        }
      }

      if (bt) {
        bt.elapsed += delta;
        const k = Math.min(1, bt.elapsed / durationSec);
        layoutBlendRef.current = bt.start + (bt.target - bt.start) * k;
        if (k >= 1) {
          layoutBlendRef.current = bt.target;
          layoutBlendTransitionRef.current = null;
        }
      }

      return progressRef.current;
    },
    [durationSec]
  );

  return {
    mode,
    setMode,
    progress,
    progressRef,
    transitionRef,
    onTransitionEnd,
    updateTransition,
    boxes,
    layout2DRows,
    layout2DColumns,
    last2DModeRef,
    layoutBlendRef,
  };
}

export function getBoxTransformAtProgress(
  box: Box,
  progress: number,
  layout2D?: Layout2DPoint
): BoxTransform {
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const x2 = layout2D?.x ?? box.layout2D.x;
  const z2 = layout2D?.z ?? box.layout2D.z;
  return {
    x: lerp(x2, box.layout3D.x, progress),
    y: lerp(0, box.layout3D.y, progress),
    z: lerp(z2, box.layout3D.z, progress),
    heightScale: lerp(0, 1, progress),
    rotation: lerp(0, box.layout3D.rotation ?? 0, progress),
  };
}
