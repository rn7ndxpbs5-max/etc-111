import { useCallback, useEffect, useRef } from 'react';
import type { MouseEvent } from 'react';

const MAX_TILT_DEG = 6;

function canUseTilt(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia('(min-width: 1024px)').matches) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Lightweight desktop-only 3D tilt & gold sheen handler.
 * Updates CSS custom properties directly inside requestAnimationFrame (zero re-renders).
 * Automatically disabled on touch devices, small screens, and reduced-motion mode,
 * and cleanly cancels any pending animation frame on unmount.
 */
export function useCardTilt<T extends HTMLElement = HTMLElement>() {
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const onMouseMove = useCallback((event: MouseEvent<T>) => {
    if (!canUseTilt()) return;
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    const tiltY = (px - 0.5) * 2 * MAX_TILT_DEG;
    const tiltX = (0.5 - py) * 2 * MAX_TILT_DEG;

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      target.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
      target.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
      target.style.setProperty('--glow-x', `${(px * 100).toFixed(1)}%`);
      target.style.setProperty('--glow-y', `${(py * 100).toFixed(1)}%`);
    });
  }, []);

  const onMouseLeave = useCallback((event: MouseEvent<T>) => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const target = event.currentTarget;
    target.style.setProperty('--tilt-x', '0deg');
    target.style.setProperty('--tilt-y', '0deg');
  }, []);

  return { onMouseMove, onMouseLeave };
}
