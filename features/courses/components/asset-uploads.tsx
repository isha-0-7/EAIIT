"use client";

import { X } from "lucide-react";

import { FileDrop } from "@/components/data-entry/file-drop";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { MAX_UPLOAD_BYTES, UPLOAD_EXTENSIONS } from "@/lib/constants/options";
import { formatBytes } from "@/lib/utils/format";
import type { Asset } from "@/lib/validations/course";

import { useUploadAsset } from "../mutations";

interface AssetUploadsProps {
  files: readonly Asset[];
  onAdd: (file: Asset) => void;
  onRemove: (id: string) => void;
  /** Hides the drop area once this many files are attached. */
  max?: number;
}

/** Uploads files right away, and lists what is attached. */
export function AssetUploads({ files, onAdd, onRemove, max = 20 }: AssetUploadsProps) {
  const upload = useUploadAsset();

  return (
    <div className="space-y-3">
      <ul className="space-y-2 empty:hidden">
        {files.map((file) => (
          <li key={file.id} className="flex items-center gap-3 rounded-xl border bg-muted py-1.5 pr-1.5 pl-3 text-sm">
            <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
            <span className="shrink-0 text-muted-foreground">{formatBytes(file.size)}</span>
            <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${file.name}`} onClick={() => onRemove(file.id)}>
              <X />
            </Button>
          </li>
        ))}
      </ul>
      {files.length < max ? (
        <FileDrop
          label={upload.isPending ? "Uploading…" : "Choose a file, or drop it here"}
          hint={`Documents, images and video, up to ${formatBytes(MAX_UPLOAD_BYTES)}`}
          accept={UPLOAD_EXTENSIONS}
          maxBytes={MAX_UPLOAD_BYTES}
          file={null}
          onChange={(file) => file && upload.mutate(file, { onSuccess: onAdd })}
          error={upload.isError ? getErrorMessage(upload.error) : undefined}
        />
      ) : null}
    </div>
  );
}
