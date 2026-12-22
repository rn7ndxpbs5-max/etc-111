import { useEffect, useRef, useState } from 'react';

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Lightweight one-shot IntersectionObserver reveal hook.
 * Immediately returns visible when prefers-reduced-motion is enabled
 * or IntersectionObserver is unavailable, preventing hidden content.
 */
export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.14,
  rootMargin = '0px 0px -40px 0px',
}: UseScrollRevealOptions = {}) {
  const ref = useRef<T>(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed, threshold, rootMargin]);

  return { ref, revealed };
}
