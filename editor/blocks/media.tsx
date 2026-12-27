"use client";

import { Download, FileText, ImageOff } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAssetUrl } from "@/lib/api/use-asset-url";
import { formatBytes } from "@/lib/utils/format";

import { numberAttr, textAttr } from "../utils/attrs";
import { toEmbedUrl } from "../utils/embed-url";

export type MediaType = "image" | "video" | "attachment" | "embed";

interface MediaProps {
  attrs: Record<string, unknown> | undefined;
}

/** Shows a media block. The editor and the player both use it. */
export function Media({ type, attrs }: MediaProps & { type: MediaType }) {
  if (type === "image") return <ImageMedia attrs={attrs} />;
  if (type === "video") return <VideoMedia attrs={attrs} />;
  if (type === "embed") return <EmbedMedia attrs={attrs} />;

  return <AttachmentMedia attrs={attrs} />;
}

function Unavailable() {
  return (
    <p className="flex items-center gap-2 rounded-xl border border-dashed border-input p-4 text-sm text-muted-foreground">
      <ImageOff aria-hidden className="size-4" /> This file is no longer available.
    </p>
  );
}

function ImageMedia({ attrs }: MediaProps) {
  const { data: url, isError } = useAssetUrl(textAttr(attrs, "assetId"));
  const caption = textAttr(attrs, "caption");
  if (isError) return <Unavailable />;
  if (!url) return <Skeleton className="aspect-video rounded-xl" />;

  return (
    <figure>
      {/* Uploaded files have no known size, so next/image can't optimize them. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={textAttr(attrs, "alt")} className="max-h-[32rem] w-full rounded-xl border bg-muted object-contain" />
      {caption ? <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}

function VideoMedia({ attrs }: MediaProps) {
  const { data: url, isError } = useAssetUrl(textAttr(attrs, "assetId"));
  const transcript = textAttr(attrs, "transcript");
  if (isError) return <Unavailable />;
  if (!url) return <Skeleton className="aspect-video rounded-xl" />;

  return (
    <figure className="space-y-2">
      <video controls preload="metadata" src={url} aria-label={textAttr(attrs, "title") || "Lesson video"} className="aspect-video w-full rounded-xl bg-black" />
      {transcript ? (
        <details className="rounded-xl border px-4 py-3 text-sm">
          <summary className="font-semibold">Transcript</summary>
          <p className="mt-2 whitespace-pre-line text-muted-foreground">{transcript}</p>
        </details>
      ) : null}
    </figure>
  );
}

function EmbedMedia({ attrs }: MediaProps) {
  const url = toEmbedUrl(textAttr(attrs, "src"));
  if (!url) return <Unavailable />;

  return (
    <iframe
      src={url}
      title={textAttr(attrs, "title") || "Embedded video"}
      loading="lazy"
      allow="fullscreen; picture-in-picture"
      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
      className="aspect-video w-full rounded-xl border bg-muted"
    />
  );
}

function AttachmentMedia({ attrs }: MediaProps) {
  const { data: url, isError } = useAssetUrl(textAttr(attrs, "assetId"));
  const name = textAttr(attrs, "name") || "File";
  if (isError) return <Unavailable />;

  return (
    <div className="flex items-center gap-3 rounded-xl border bg-muted p-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
        <FileText aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1 text-sm">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-muted-foreground">{formatBytes(numberAttr(attrs, "size"))}</span>
      </span>
      {url ? (
        <a href={url} download={name} aria-label={`Download ${name}`} className={buttonVariants({ variant: "outline", size: "icon", className: "no-underline" })}>
          <Download />
        </a>
      ) : null}
    </div>
  );
}
