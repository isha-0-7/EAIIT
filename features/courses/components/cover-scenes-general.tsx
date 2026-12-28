import type { Scene } from "./cover-scenes";

/** Drawings that suit any subject, on the same canvas of 320 by 160. */

export const Idea: Scene = ({ c }) => (
  <>
    {[-60, -30, 0, 30, 60].map((angle) => <rect key={angle} x={157} y={12} width={6} height={16} rx={3} fill={c.paper} transform={`rotate(${angle} 160 74)`} />)}
    <path d="M160 36a36 36 0 0 0-20 66c4 3 6 7 6 12h28c0-5 2-9 6-12a36 36 0 0 0-20-66Z" fill={c.pop} />
    <path d="M150 112V84l10 8 10-8v28" fill="none" stroke={c.ink} strokeWidth={4} strokeLinejoin="round" />
    <rect x={145} y={117} width={30} height={8} rx={4} fill={c.shape} />
    <rect x={149} y={129} width={22} height={8} rx={4} fill={c.shape} />
  </>
);

export const Target: Scene = ({ c }) => (
  <>
    {[54, 40, 26, 12].map((r, i) => <circle key={r} cx={154} cy={82} r={r} fill={i === 3 ? c.pop : i % 2 ? c.paper : c.shape} />)}
    <path d="M154 82 216 32" stroke={c.ink} strokeWidth={5} strokeLinecap="round" />
    <path d="M206 40l4-18 16-10 1 14 14 3-12 14Z" fill={c.pop} />
  </>
);

export const Growth: Scene = ({ c }) => (
  <>
    {[34, 52, 74, 98].map((height, i) => <rect key={height} x={92 + i * 36} y={132 - height} width={26} height={height} rx={5} fill={i === 3 ? c.pop : c.shape} />)}
    <rect x={80} y={132} width={160} height={7} rx={3.5} fill={c.paper} />
    <path d="M96 80 136 60 170 44 206 18M188 18h18v17" fill="none" stroke={c.paper} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </>
);

export const Launch: Scene = ({ c }) => (
  <g transform="rotate(35 160 80)">
    <path d="M148 118h24l-12 32Z" fill={c.pop} />
    <path d="M138 84 118 108v18l24-12ZM182 84l20 24v18l-24-12Z" fill={c.shape} />
    <path d="M160 8c20 18 26 40 26 62 0 18-4 34-10 48h-32c-6-14-10-30-10-48 0-22 6-44 26-62Z" fill={c.paper} />
    <circle cx={160} cy={62} r={12} fill={c.pop} stroke={c.shape} strokeWidth={5} />
  </g>
);

export const Handbook: Scene = ({ c }) => (
  <>
    <path d="M160 46C136 32 108 30 82 36v86c26-6 54-4 78 10 24-14 52-16 78-10V36c-26-6-54-4-78 10Z" fill={c.paper} />
    <path d="M160 46v86" stroke={c.shape} strokeWidth={5} />
    {[58, 74, 90].map((y) => <path key={y} d={`M98 ${y}q22-3 44 6M222 ${y}q-22-3-44 6`} fill="none" stroke={c.ink} strokeWidth={5} strokeLinecap="round" opacity={0.3} />)}
    <path d="M198 30h20v44l-10-9-10 9Z" fill={c.pop} />
  </>
);

export const Calendar: Scene = ({ c }) => (
  <>
    <rect x={104} y={30} width={112} height={106} rx={11} fill={c.paper} />
    <path d="M104 58V41a11 11 0 0 1 11-11h90a11 11 0 0 1 11 11v17Z" fill={c.shape} />
    {[130, 190].map((x) => <rect key={x} x={x - 4} y={20} width={8} height={20} rx={4} fill={c.pop} />)}
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={117 + (i % 4) * 23} y={69 + Math.floor(i / 4) * 21} width={16} height={14} rx={4} fill={i === 6 ? c.pop : c.ink} opacity={i === 6 ? 1 : 0.18} />)}
  </>
);
