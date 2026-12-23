import { useEffect, useRef, useState } from 'react';

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isElementInOrAboveViewport(node: HTMLElement): boolean {
  const rect = node.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 0;
  // Reveal if element intersects viewport or user has already scrolled past its top
  return rect.top <= vh * 1.02 && rect.height >= 0;
}

/**
 * Resilient one-shot IntersectionObserver reveal hook.
 * - Immediately reveals content for prefers-reduced-motion or missing IntersectionObserver.
 * - Checks bounding rect on mount and on passive scroll fallback so tall sections
 *   (especially on 320px–430px mobile viewports) can never remain permanently hidden.
 * - Clamps threshold safely for tall elements.
 * - Disconnects observer and removes listeners once revealed or unmounted.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.06,
  rootMargin = '0px 0px -16px 0px',
}: UseScrollRevealOptions = {}) {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (prefersReducedMotion()) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;

    const revealNow = () => setRevealed(true);

    // 1. Live reduced-motion preference check
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      revealNow();
      return;
    }
    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) revealNow();
    };
    mq?.addEventListener('change', onMotionChange);

    // 2. Immediate check if already visible or scrolled past (handles mid-page loads / route changes)
    if (isElementInOrAboveViewport(node)) {
      revealNow();
      mq?.removeEventListener('change', onMotionChange);
      return;
    }

    // 3. Clamp threshold safely for elements taller than the viewport (common on mobile)
    const vh = window.innerHeight || 800;
    const nodeHeight = node.getBoundingClientRect().height || 0;
    const safeThreshold =
      nodeHeight > vh * 0.8 ? Math.min(threshold, 0.01) : Math.min(Math.max(threshold, 0.01), 0.12);

    let observer: IntersectionObserver | null = null;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.boundingClientRect.top <= vh) {
              revealNow();
              observer?.disconnect();
              break;
            }
          }
        },
        { threshold: safeThreshold, rootMargin }
      );
      observer.observe(node);
    } catch {
      revealNow();
      mq?.removeEventListener('change', onMotionChange);
      return;
    }

    // 4. Passive scroll fallback in case iframe/browser throttles IntersectionObserver
    let rafId = 0;
    const onScrollCheck = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (isElementInOrAboveViewport(node)) {
          revealNow();
        }
      });
    };
    window.addEventListener('scroll', onScrollCheck, { passive: true });
    window.addEventListener('resize', onScrollCheck, { passive: true });

    return () => {
      observer?.disconnect();
      mq?.removeEventListener('change', onMotionChange);
      window.removeEventListener('scroll', onScrollCheck);
      window.removeEventListener('resize', onScrollCheck);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [revealed, threshold, rootMargin]);

  return { ref, revealed };
}
