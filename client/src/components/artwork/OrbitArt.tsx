import { useReducedMotion } from 'framer-motion';

interface OrbitArtProps {
  className?: string;
}

// Thin orbital curves + architectural lines. Purely decorative (aria-hidden).
// Orbit dots travel along the ellipses with SMIL; they are not rendered at all
// when the visitor prefers reduced motion.
export function OrbitArt({ className = '' }: OrbitArtProps) {
  const reduce = useReducedMotion();

  const orbitA = 'M 560 300 A 260 105 0 1 1 40 300 A 260 105 0 1 1 560 300';
  const orbitB = 'M 500 300 A 200 72 0 1 1 100 300 A 200 72 0 1 1 500 300';

  return (
    <svg
      viewBox="0 0 600 600"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`h-full w-full ${className}`}
    >
      {/* Architectural construction lines */}
      <g stroke="currentColor" strokeWidth="1" className="text-line">
        <line x1="0" y1="90" x2="600" y2="90" />
        <line x1="0" y1="510" x2="600" y2="510" />
        <line x1="90" y1="0" x2="90" y2="600" />
        <line x1="510" y1="0" x2="510" y2="600" />
      </g>
      <g stroke="currentColor" strokeWidth="1" className="text-charcoal" opacity="0.5">
        <path d="M 90 90 h 14 M 90 90 v 14" />
        <path d="M 510 90 h -14 M 510 90 v 14" />
        <path d="M 90 510 h 14 M 90 510 v -14" />
        <path d="M 510 510 h -14 M 510 510 v -14" />
      </g>

      {/* Soft violet disc behind the portrait arch */}
      <circle cx="300" cy="300" r="190" fill="#7258F5" fillOpacity="0.06" />

      {/* Orbits */}
      <g transform="rotate(-24 300 300)">
        <path d={orbitA} stroke="#7258F5" strokeOpacity="0.55" strokeWidth="1" />
        <path d={orbitB} stroke="#3978F6" strokeOpacity="0.45" strokeWidth="1" />
        {!reduce && (
          <>
            <circle r="6" fill="#7258F5">
              <animateMotion dur="46s" repeatCount="indefinite" path={orbitA} />
            </circle>
            <circle r="4.5" fill="#3978F6">
              <animateMotion dur="32s" repeatCount="indefinite" path={orbitB} />
            </circle>
          </>
        )}
        {reduce && (
          <>
            <circle cx="560" cy="300" r="6" fill="#7258F5" />
            <circle cx="100" cy="300" r="4.5" fill="#3978F6" />
          </>
        )}
      </g>
      <circle cx="300" cy="300" r="268" stroke="currentColor" strokeWidth="1" className="text-charcoal" opacity="0.18" />
      <circle cx="300" cy="300" r="1.5" fill="#171717" />
    </svg>
  );
}
