"use client";

import { useAssetUrl } from "@/lib/api/use-asset-url";
import { cn } from "@/lib/utils";

import { getCoverChoices, getCoverColors } from "../cover-palette";
import { CoverGround } from "./cover-ground";
import { FALLBACK_SCENES, SCENES } from "./cover-scenes";

interface CourseCoverProps {
  title: string;
  category: string;
  thumbnailAssetId: string | null;
  className?: string;
}

/**
 * The author's thumbnail, or a drawing of the course's subject. The category
 * shifts the theme's hue, and the title picks the drawing, the tone and the pattern.
 */
export function CourseCover({ title, category, thumbnailAssetId, className }: CourseCoverProps) {
  const { data: url } = useAssetUrl(thumbnailAssetId);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {url ? (
        // Uploaded files have no known size, so next/image can't optimize them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <DrawnCover title={title} category={category} />
      )}
    </div>
  );
}

function DrawnCover({ title, category }: { title: string; category: string }) {
  const { isDeep, pattern } = getCoverChoices(title);
  const colors = getCoverColors(category, isDeep);
  const Scene = (SCENES[category] ?? FALLBACK_SCENES)[isDeep ? 1 : 0];

  return (
    <CoverGround colors={colors} pattern={pattern}>
      <Scene c={colors} />
    </CoverGround>
  );
}
