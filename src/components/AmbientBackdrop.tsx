interface AmbientBackdropProps {
  variant?: 'hero' | 'showcase' | 'dark-section';
}

const HERO_PARTICLES = [
  { id: 'p1', left: '14%', top: '24%', size: 3, delay: '0s', duration: '11s' },
  { id: 'p2', left: '28%', top: '68%', size: 2, delay: '1.8s', duration: '13s' },
  { id: 'p3', left: '46%', top: '18%', size: 2.5, delay: '3.2s', duration: '12s' },
  { id: 'p4', left: '63%', top: '76%', size: 3, delay: '0.9s', duration: '14s' },
  { id: 'p5', left: '78%', top: '30%', size: 2, delay: '2.4s', duration: '10.5s' },
  { id: 'p6', left: '88%', top: '58%', size: 2.5, delay: '4.1s', duration: '12.5s' },
  { id: 'p7', left: '36%', top: '44%', size: 2, delay: '2.1s', duration: '13.5s' },
  { id: 'p8', left: '71%', top: '15%', size: 2, delay: '3.6s', duration: '11.5s' },
];

/**
 * Restrained decorative ambient backdrop featuring abstract architectural
 * hairlines, slow champagne-gold directional light, and lightweight CSS
 * drifting gold particles (desktop only; automatically hidden on mobile and
 * under prefers-reduced-motion to preserve performance and battery life).
 */
export function AmbientBackdrop({ variant = 'hero' }: AmbientBackdropProps) {
  const showParticles = variant === 'hero' || variant === 'dark-section';

  return (
    <div
      aria-hidden="true"
      className="ambient-backdrop pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Slow ambient directional champagne-gold gradient drift */}
      <div
        className={
          variant === 'showcase'
            ? 'ambient-gradient-drift absolute -inset-[20%] bg-[radial-gradient(ellipse_at_75%_25%,rgba(201,163,78,0.16),transparent_52%),radial-gradient(ellipse_at_20%_80%,rgba(30,78,140,0.22),transparent_58%)]'
            : 'ambient-gradient-drift absolute -inset-[18%] bg-[radial-gradient(ellipse_at_80%_20%,rgba(201,163,78,0.18),transparent_50%),radial-gradient(ellipse_at_15%_85%,rgba(30,78,140,0.2),transparent_55%)]'
        }
      />

      {/* Abstract architectural financial geometry (crisp hairline SVG, zero blur filters) */}
      <svg
        className="hidden lg:block absolute inset-0 w-full h-full opacity-[0.11] text-[#E7D5A3]"
        preserveAspectRatio="none"
        viewBox="0 0 1200 600"
        fill="none"
      >
        <line x1="940" y1="0" x2="720" y2="600" stroke="currentColor" strokeWidth="0.7" />
        <line x1="1060" y1="0" x2="840" y2="600" stroke="currentColor" strokeWidth="0.45" />
        <line x1="0" y1="470" x2="1200" y2="470" stroke="currentColor" strokeWidth="0.4" />
        <rect
          x="870"
          y="96"
          width="210"
          height="210"
          stroke="currentColor"
          strokeWidth="0.6"
          transform="rotate(45 975 201)"
        />
        <circle cx="975" cy="201" r="118" stroke="currentColor" strokeWidth="0.4" />
      </svg>

      {/* Lightweight desktop-only drifting gold micro-particles (pure transform + opacity) */}
      {showParticles && (
        <div className="hidden lg:block absolute inset-0">
          {HERO_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="ambient-gold-particle absolute rounded-full bg-[#E7D5A3]"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
