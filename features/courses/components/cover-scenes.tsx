import type { CoverColors } from "../cover-palette";

/** Drawings for course covers, on a canvas of 320 by 160. The middle is always visible. */
export type Scene = (props: { c: CoverColors }) => React.ReactNode;

const SHIELD = "M0-34 28-24V0C28 20 14 30 0 36-14 30-28 20-28 0V-24Z";
const STAR = "M0-10 2.9-3.6 9.9-2.9 4.6 1.8 6.2 8.7 0 5 -6.2 8.7-4.6 1.8-9.9-2.9-2.9-3.6Z";

function Check({ x, y, size = 1, stroke }: { x: number; y: number; size?: number; stroke: string }) {
  return <path d="M-11 0-3 8 12-8" transform={`translate(${x} ${y}) scale(${size})`} fill="none" stroke={stroke} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
}

function Lines({ x, y, widths, fill }: { x: number; y: number; widths: readonly number[]; fill: string }) {
  return widths.map((width, i) => <rect key={i} x={x} y={y + i * 12} width={width} height={5} rx={2.5} fill={fill} opacity={0.3} />);
}

export const Scales: Scene = ({ c }) => (
  <>
    <rect x={157} y={44} width={6} height={78} fill={c.shape} />
    <rect x={130} y={118} width={60} height={9} rx={4.5} fill={c.shape} />
    <rect x={98} y={48} width={124} height={7} rx={3.5} fill={c.shape} />
    <circle cx={160} cy={46} r={9} fill={c.pop} />
    <circle cx={106} cy={80} r={10} fill={c.paper} />
    <rect x={203} y={66} width={22} height={24} rx={3} fill={c.paper} />
    {[106, 214].map((x) => (
      <g key={x}>
        <path d={`M${x} 52 ${x - 21} 90M${x} 52 ${x + 21} 90`} stroke={c.shape} strokeWidth={3} />
        <path d={`M${x - 26} 89h52a26 24 0 0 1-52 0Z`} fill={c.shape} />
      </g>
    ))}
  </>
);

export const ApprovedPolicy: Scene = ({ c }) => (
  <>
    <rect x={128} y={26} width={84} height={112} rx={8} fill={c.shape} transform="rotate(7 170 82)" />
    <rect x={106} y={26} width={84} height={112} rx={8} fill={c.paper} />
    <rect x={118} y={40} width={38} height={8} rx={4} fill={c.ground} />
    <Lines x={118} y={60} widths={[58, 50, 58, 34]} fill={c.ink} />
    <path d={SHIELD} transform="translate(200 96)" fill={c.pop} />
    <Check x={200} y={97} stroke={c.ink} />
  </>
);

export const Padlock: Scene = ({ c }) => (
  <>
    {[34, 214].map((x) => (
      <g key={x}>
        <rect x={x} y={86} width={72} height={30} rx={15} fill={c.paper} opacity={0.75} />
        {[20, 36, 52].map((dot) => <circle key={dot} cx={x + dot} cy={101} r={5} fill={c.shape} />)}
      </g>
    ))}
    <path d="M136 78V58a24 24 0 0 1 48 0v20" fill="none" stroke={c.shape} strokeWidth={11} />
    <rect x={118} y={74} width={84} height={62} rx={13} fill={c.pop} />
    <circle cx={160} cy={98} r={9} fill={c.ink} />
    <rect x={156} y={100} width={8} height={20} rx={4} fill={c.ink} />
  </>
);

export const SafeLaptop: Scene = ({ c }) => (
  <>
    <rect x={98} y={30} width={124} height={88} rx={9} fill={c.paper} />
    <rect x={106} y={38} width={108} height={72} rx={4} fill={c.shape} />
    <rect x={78} y={118} width={164} height={12} rx={6} fill={c.paper} />
    <path d={SHIELD} transform="translate(160 73) scale(.8)" fill={c.ground} />
    <Check x={160} y={73} size={0.8} stroke={c.pop} />
  </>
);

export const Fire: Scene = ({ c }) => (
  <>
    <rect x={36} y={56} width={58} height={42} rx={7} fill={c.paper} />
    <path d="M50 77h28M68 67l11 10-11 10" fill="none" stroke={c.shape} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M162 24C174 50 204 64 204 98A43 43 0 0 1 118 98C118 78 132 68 136 50 146 58 150 64 151 72 160 58 163 42 162 24Z" fill={c.shape} />
    <path d="M162 74C168 90 183 96 183 113A22 22 0 0 1 139 113C139 98 156 92 162 74Z" fill={c.pop} />
    <path d="M247 58C262 52 268 62 266 80" fill="none" stroke={c.ink} strokeWidth={4} />
    <rect x={238} y={52} width={16} height={12} rx={3} fill={c.ink} />
    <rect x={230} y={64} width={32} height={68} rx={11} fill={c.shape} />
    <rect x={236} y={88} width={20} height={18} rx={3} fill={c.paper} />
  </>
);

export const HardHat: Scene = ({ c }) => (
  <>
    <path d="M106 102A54 54 0 0 1 214 102Z" fill={c.pop} />
    <rect x={149} y={42} width={22} height={60} rx={9} fill={c.paper} />
    <rect x={92} y={98} width={136} height={14} rx={7} fill={c.shape} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 30 - 10} 142l12-16h14l-12 16Z`} fill={i % 2 ? c.pop : c.paper} />)}
  </>
);

export const Team: Scene = ({ c }) => (
  <>
    {[96, 224].map((x) => (
      <g key={x}>
        <circle cx={x} cy={74} r={16} fill={c.paper} />
        <path d={`M${x - 32} 134a32 38 0 0 1 64 0Z`} fill={c.pop} />
      </g>
    ))}
    <circle cx={160} cy={56} r={20} fill={c.paper} stroke={c.ground} strokeWidth={5} />
    <path d="M118 137a42 54 0 0 1 84 0Z" fill={c.shape} stroke={c.ground} strokeWidth={5} />
    <rect x={56} y={132} width={208} height={8} rx={4} fill={c.ink} />
  </>
);

export const KindWords: Scene = ({ c }) => (
  <>
    <path d="M102 28h82a16 16 0 0 1 16 16v32a16 16 0 0 1-16 16h-54l-18 16V92h-10a16 16 0 0 1-16-16V44a16 16 0 0 1 16-16Z" fill={c.paper} />
    <path d="M143 80C128 70 121 62 121 53a11 11 0 0 1 22-3 11 11 0 0 1 22 3C165 62 158 70 143 80Z" fill={c.pop} />
    <path d="M158 80h64a14 14 0 0 1 14 14v22a14 14 0 0 1-14 14v14l-16-14h-48a14 14 0 0 1-14-14V94a14 14 0 0 1 14-14Z" fill={c.shape} stroke={c.ground} strokeWidth={4} />
    <Lines x={160} y={95} widths={[58, 40]} fill={c.ink} />
  </>
);

export const Headset: Scene = ({ c }) => (
  <>
    <path d="M112 92V78a48 48 0 0 1 96 0v14" fill="none" stroke={c.shape} strokeWidth={11} />
    <path d="M208 112c0 18-14 23-34 23" fill="none" stroke={c.shape} strokeWidth={6} />
    <rect x={98} y={82} width={28} height={42} rx={11} fill={c.pop} />
    <rect x={194} y={82} width={28} height={42} rx={11} fill={c.pop} />
    <rect x={150} y={128} width={28} height={13} rx={6.5} fill={c.ink} />
    <circle cx={160} cy={84} r={22} fill={c.paper} />
    <path d="M150 86a11 11 0 0 0 20 0" fill="none" stroke={c.ink} strokeWidth={4} strokeLinecap="round" />
    <circle cx={153} cy={78} r={2.5} fill={c.ink} />
    <circle cx={167} cy={78} r={2.5} fill={c.ink} />
  </>
);

export const Rating: Scene = ({ c }) => (
  <>
    <path d="M98 34h124a18 18 0 0 1 18 18v28a18 18 0 0 1-18 18h-78l-22 20V98H98a18 18 0 0 1-18-18V52a18 18 0 0 1 18-18Z" fill={c.paper} />
    {[108, 134, 160, 186, 212].map((x, i) => <path key={x} d={STAR} transform={`translate(${x} 66) scale(1.15)`} fill={i < 4 ? c.pop : c.shape} />)}
    <rect x={164} y={108} width={92} height={28} rx={14} fill={c.shape} />
    <Check x={182} y={122} size={0.6} stroke={c.ink} />
    <rect x={198} y={119} width={42} height={6} rx={3} fill={c.ink} opacity={0.5} />
  </>
);

function Gear({ x, y, r, fill, hole }: { x: number; y: number; r: number; fill: string; hole: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 45, 90, 135].map((turn) => <rect key={turn} x={-r * 0.22} y={-r * 1.28} width={r * 0.44} height={r * 2.56} rx={3} fill={fill} transform={`rotate(${turn})`} />)}
      <circle r={r} fill={fill} />
      <circle r={r * 0.42} fill={hole} />
    </g>
  );
}

export const Gears: Scene = ({ c }) => (
  <>
    <Gear x={138} y={72} r={34} fill={c.shape} hole={c.ground} />
    <Gear x={200} y={106} r={22} fill={c.pop} hole={c.ground} />
    <Gear x={206} y={46} r={14} fill={c.paper} hole={c.ground} />
  </>
);

export const Workflow: Scene = ({ c }) => (
  <>
    <path d="M92 80h136M160 80v38" stroke={c.shape} strokeWidth={5} strokeDasharray="8 6" />
    <rect x={62} y={58} width={52} height={44} rx={9} fill={c.paper} />
    <Lines x={73} y={71} widths={[30, 20]} fill={c.ink} />
    <path d="M160 46l34 34-34 34-34-34Z" fill={c.pop} />
    <Check x={160} y={80} size={0.9} stroke={c.ink} />
    <circle cx={232} cy={80} r={25} fill={c.shape} />
    <path d="M226 69l16 11-16 11Z" fill={c.ground} />
    <rect x={136} y={120} width={48} height={18} rx={9} fill={c.paper} />
  </>
);

/** The first drawing goes on the light tone of the category, the second on the deep one. */
export const SCENES: Record<string, readonly [Scene, Scene]> = {
  Compliance: [Scales, ApprovedPolicy],
  "Information security": [Padlock, SafeLaptop],
  "Health and safety": [Fire, HardHat],
  "People and culture": [Team, KindWords],
  "Customer service": [Headset, Rating],
  Operations: [Gears, Workflow],
};
export const FALLBACK_SCENES: readonly [Scene, Scene] = [ApprovedPolicy, Workflow];
