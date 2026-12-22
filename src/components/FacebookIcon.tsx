import React from 'react';

/**
 * Clean monochrome Facebook mark icon matching Lucide stroke/size conventions.
 */
export function FacebookIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 22v-8.2h2.76l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.7 22.7 0 0 0 14.32 4c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.79V22h3.31Z" />
    </svg>
  );
}
