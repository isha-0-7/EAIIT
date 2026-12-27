"use client";

import { useAssetUrl } from "@/lib/api/use-asset-url";
import { cn } from "@/lib/utils";

interface CourseCoverProps {
  category: string;
  /** Number of lessons in each module. */
  modules: readonly number[];
  thumbnailAssetId: string | null;
  className?: string;
}

const PALETTES: Record<string, readonly [background: string, near: string, far: string]> = {
  Compliance: ["#0f3d4c", "#2bb9a9", "#8fe3d6"],
  "Information security": ["#1d2b62", "#6d8cf5", "#c3d0ff"],
  "Health and safety": ["#6a2f12", "#f0973c", "#ffd9a0"],
  "People and culture": ["#5a1f45", "#e0719f", "#ffc7dc"],
  "Customer service": ["#14463a", "#48b883", "#b9efcf"],
  Operations: ["#33324f", "#a390f0", "#ddd4ff"],
};
const FALLBACK = ["#0f3d4c", "#2bb9a9", "#8fe3d6"] as const;

const WIDTH = 320;
const HEIGHT = 180;
const GAP = 5;
const MODULE_GAP = 16;

/**
 * The author's thumbnail, or a drawing of the course itself: one step per
 * lesson, climbing from the first module to the last.
 */
export function CourseCover({ category, modules, thumbnailAssetId, className }: CourseCoverProps) {
  const { data: url } = useAssetUrl(thumbnailAssetId);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {url ? (
        // Uploaded files have no known size, so next/image can't optimize them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <Steps palette={PALETTES[category] ?? FALLBACK} modules={modules} />
      )}
    </div>
  );
}

function Steps({ palette, modules }: { palette: readonly [string, string, string]; modules: readonly number[] }) {
  const [background, near, far] = palette;
  const total = Math.max(1, modules.reduce((sum, count) => sum + count, 0));
  const gaps = GAP * (total - 1) + (MODULE_GAP - GAP) * Math.max(0, modules.length - 1);
  const width = (WIDTH - 48 - gaps) / total;
  const bars = modules.flatMap((count, m) =>
    Array.from({ length: count }, (_, l) => {
      const index = modules.slice(0, m).reduce((sum, value) => sum + value, 0) + l;
      return {
        key: `${m}-${l}`,
        x: 24 + index * (width + GAP) + m * (MODULE_GAP - GAP),
        height: 34 + (index / Math.max(1, total - 1)) * 98,
        color: m % 2 ? far : near,
      };
    }),
  );

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-0 size-full">
      <rect width={WIDTH} height={HEIGHT} fill={background} />
      <circle cx={WIDTH - 34} cy={26} r={92} fill={near} opacity={0.16} />
      <circle cx={WIDTH - 34} cy={26} r={52} fill={far} opacity={0.14} />
      {bars.map(({ key, x, height, color }) => (
        <rect key={key} x={x} y={HEIGHT - height} width={width} height={height + 12} rx={Math.min(7, width / 3)} fill={color} opacity={0.92} />
      ))}
    </svg>
  );
}
