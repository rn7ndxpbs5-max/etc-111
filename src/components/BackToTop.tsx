import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SHOW_AFTER_PX = 480;

/**
 * Refined accessible scroll-to-top button positioned cleanly above
 * the floating contact trigger so the two never overlap on mobile or desktop.
 */
export function BackToTop() {
  const { locale } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      setVisible(window.scrollY > SHOW_AFTER_PX);
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClick = () => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const isRtl = locale === 'ar';
  const label = isRtl ? 'العودة إلى أعلى الصفحة' : 'Back to top';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-[76px] sm:bottom-[86px] z-30 w-10 h-10 sm:w-11 sm:h-11 inline-flex items-center justify-center bg-white/95 hover:bg-[#071B34] text-[#071B34] hover:text-[#E7D5A3] border border-slate-300 hover:border-[#C9A34E] shadow-md transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A34E] ${
        isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
      } ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
