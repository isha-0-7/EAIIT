"use client";

import { ExternalLink } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Media } from "@/editor/blocks/media";
import { toEmbedUrl } from "@/editor/utils/embed-url";
import { useAssetUrl } from "@/lib/api/use-asset-url";
import { isWebAddress } from "@/lib/utils/web-address";
import type { Asset } from "@/lib/validations/course";

import type { ActivityProps } from "./types";

export function FileCard({ file }: { file: Asset }) {
  return <Media type="attachment" attrs={{ assetId: file.id, name: file.name, size: file.size }} />;
}

export function FileActivity({ activity: { file } }: Pick<ActivityProps<"file">, "activity">) {
  if (!file) return null;

  return (
    <div className="space-y-4">
      {file.type.startsWith("image/") ? <Media type="image" attrs={{ assetId: file.id, alt: file.name }} /> : null}
      {file.type.startsWith("video/") ? <Media type="video" attrs={{ assetId: file.id, title: file.name }} /> : null}
      {file.type === "application/pdf" ? <PdfPreview file={file} /> : null}
      <FileCard file={file} />
    </div>
  );
}

function PdfPreview({ file }: { file: Asset }) {
  const { data: url } = useAssetUrl(file.id);

  return url ? <iframe src={url} title={file.name} className="h-[70dvh] w-full rounded-xl border bg-muted" /> : null;
}

export function FolderActivity({ activity }: Pick<ActivityProps<"folder">, "activity">) {
  return (
    <ul className="space-y-3">
      {activity.files.map((file) => (
        <li key={file.id}>
          <FileCard file={file} />
        </li>
      ))}
    </ul>
  );
}

export function UrlActivity({ activity: { href } }: Pick<ActivityProps<"url">, "activity">) {
  if (!isWebAddress(href)) return null;

  return (
    <div className="space-y-4">
      {toEmbedUrl(href) ? <Media type="embed" attrs={{ src: href }} /> : null}
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
        <ExternalLink /> Open {new URL(href).hostname.replace(/^www\./, "")}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </div>
  );
}
