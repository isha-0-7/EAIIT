"use client";

import { useAssetUrl } from "@/lib/api/use-asset-url";
import type { CoverTemplateId } from "@/lib/constants/templates";
import { cn } from "@/lib/utils";

import { DrawnCover } from "./drawn-cover";

interface CourseCoverProps {
  title: string;
  category: string;
  thumbnailAssetId: string | null;
  coverTemplate: CoverTemplateId | null;
  className?: string;
}

/**
 * The author's image, or a drawing: the template they chose, or else one of the
 * course's subject. The category shifts the theme's hue.
 */
export function CourseCover({ title, category, thumbnailAssetId, coverTemplate, className }: CourseCoverProps) {
  const { data: url } = useAssetUrl(thumbnailAssetId);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {url ? (
        // Uploaded files have no known size, so next/image can't optimize them.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <DrawnCover title={title} category={category} template={coverTemplate} />
      )}
    </div>
  );
}
