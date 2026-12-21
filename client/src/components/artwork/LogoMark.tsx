interface LogoMarkProps {
  className?: string;
  size?: number;
  inverted?: boolean;
}

/** Minimal editorial SVG brand mark echoing the Hero orbit motif. */
export function LogoMark({ className = '', size = 34, inverted = false }: LogoMarkProps) {
  const stroke = inverted ? '#F7F5F2' : '#171717';
  const ringBg = inverted ? 'rgba(247,245,242,0.06)' : 'rgba(114,88,245,0.06)';
  const letterFill = inverted ? '#F7F5F2' : '#171717';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <circle cx="20" cy="20" r="16" fill={ringBg} stroke={stroke} strokeOpacity="0.22" strokeWidth="1.2" />
      <ellipse
        cx="20"
        cy="20"
        rx="18"
        ry="7.5"
        transform="rotate(-28 20 20)"
        stroke="#7258F5"
        strokeOpacity="0.85"
        strokeWidth="1.2"
      />
      <circle cx="35.8" cy="11.6" r="2.1" fill="#3978F6" />
      <text
        x="20"
        y="24.2"
        textAnchor="middle"
        fill={letterFill}
        fontFamily="inherit"
        fontSize="12.5"
        fontWeight="600"
        letterSpacing="-0.04em"
      >
        GV
      </text>
    </svg>
  );
}
