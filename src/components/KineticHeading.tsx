import { Fragment } from 'react';
import type { Locale } from '../types/domain';

interface KineticHeadingProps {
  text: string;
  locale: Locale;
  mode?: 'word' | 'char';
  className?: string;
  tokenClassName?: string;
}

/**
 * Arabic-safe typography splitter for masked GSAP reveals.
 * - English (LTR): supports intact word-by-word or subtle character-by-character reveals.
 * - Arabic (RTL): ALWAYS splits by intact words ONLY so cursive shaping and ligatures
 *   are never disconnected or broken.
 */
export function KineticHeading({
  text,
  locale,
  mode = 'word',
  className = '',
  tokenClassName = '',
}: KineticHeadingProps) {
  const safeMode = locale === 'ar' ? 'word' : mode;
  const words = text.split(/\s+/).filter(Boolean);

  if (safeMode === 'char') {
    return (
      <span className={className} aria-label={text}>
        {words.map((word, wIdx) => (
          <Fragment key={`w-${wIdx}`}>
            <span
              aria-hidden="true"
              className="inline-block whitespace-nowrap align-baseline overflow-hidden pb-[0.06em]"
            >
              {Array.from(word).map((ch, cIdx) => (
                <span
                  key={`c-${wIdx}-${cIdx}`}
                  className={`kinetic-token inline-block ${tokenClassName}`}
                >
                  {ch}
                </span>
              ))}
            </span>
            {wIdx < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    );
  }

  return (
    <span className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <Fragment key={`w-${wIdx}`}>
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden align-baseline pb-[0.08em]"
          >
            <span className={`kinetic-token inline-block ${tokenClassName}`}>{word}</span>
          </span>
          {wIdx < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}
