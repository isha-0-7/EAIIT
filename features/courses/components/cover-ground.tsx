import type { CoverColors } from "../cover-palette";

const PATTERNS = [
  // Rings from a corner
  (fill: string) => [40, 76, 112, 148].map((r) => <circle key={r} cx={300} cy={10} r={r} fill="none" stroke={fill} strokeWidth={12} />),
  // Dots
  (fill: string) => Array.from({ length: 66 }, (_, i) => <circle key={i} cx={(i % 11) * 32} cy={Math.floor(i / 11) * 30 + 5} r={4} fill={fill} />),
  // Slanted bands
  (fill: string) => [-40, 50, 140, 230].map((x) => <path key={x} d={`M${x} 160 ${x + 90} 0h38l-90 160Z`} fill={fill} />),
  // Hills
  (fill: string) => ["M0 110q80-60 160 0t160 0v50H0Z", "M0 140q80-50 160 0t160 0v20H0Z"].map((d) => <path key={d} d={d} fill={fill} />),
];

interface CoverGroundProps {
  colors: CoverColors;
  /** Which of the four patterns to draw. */
  pattern: number;
  children: React.ReactNode;
}

/** The colored background that every drawn cover starts with. */
export function CoverGround({ colors, pattern, children }: CoverGroundProps) {
  return (
    <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      <rect width={320} height={160} fill={colors.ground} />
      <g opacity={0.16}>{PATTERNS[pattern]?.(colors.paper)}</g>
      {children}
    </svg>
  );
}
