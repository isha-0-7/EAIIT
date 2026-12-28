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

const MARKERS: Record<string, string> = {
  Compliance: "#ffcf3d",
  "Information security": "#9cc8f7",
  "Health and safety": "#ffa07f",
  "People and culture": "#f6acc9",
  "Customer service": "#a3dfb8",
  Operations: "#c6b6f7",
};
const FALLBACK = "#ffcf3d";
const INK = "#35215f";

const WIDTH = 320;
const HEIGHT = 180;
const LINE_WIDTHS = [186, 158, 194, 142, 172];

/**
 * The author's thumbnail, or a drawing of the course as a marked-up page: a
 * highlighted heading per module, with one line for each lesson.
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
        <MarkedPage marker={MARKERS[category] ?? FALLBACK} modules={modules} />
      )}
    </div>
  );
}

function MarkedPage({ marker, modules }: { marker: string; modules: readonly number[] }) {
  const top = (m: number) => 62 + modules.slice(0, m).reduce((sum, count) => sum + 24 + count * 12, 0);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMin slice" aria-hidden className="absolute inset-0 size-full">
      <rect width={WIDTH} height={HEIGHT} fill={marker} />
      <g transform={`rotate(-4 ${WIDTH / 2} ${HEIGHT})`}>
        <rect x={42} y={34} width={236} height={400} rx={10} fill="#fff" />
        {modules.map((count, m) => (
          <g key={m}>
            <rect x={58} y={top(m) - 4} width={100 + ((m * 37) % 60)} height={15} rx={3} fill={marker} />
            <rect x={63} y={top(m)} width={84 + ((m * 37) % 60)} height={7} rx={2} fill={INK} />
            {Array.from({ length: count }, (_, i) => (
              <rect key={i} x={63} y={top(m) + 17 + i * 12} width={LINE_WIDTHS[(m * 2 + i) % LINE_WIDTHS.length]} height={4} rx={2} fill={INK} opacity={0.24} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
