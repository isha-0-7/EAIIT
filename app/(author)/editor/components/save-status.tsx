"use client";

import { Check, CloudAlert, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useDraft } from "../context/draft-context";

export function SaveStatus() {
  const { save, flush } = useDraft();

  if (save.status === "error" || save.status === "conflict") {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2 text-sm font-medium text-critical">
        <CloudAlert aria-hidden className="size-4 shrink-0" />
        <span className="max-w-72">{save.message}</span>
        {save.status === "error" ? (
          <Button variant="outline" size="sm" onClick={() => void flush()}>Save again</Button>
        ) : (
          <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Reload</Button>
        )}
      </div>
    );
  }

  const isSaved = save.status === "saved";

  return (
    <p role="status" className="flex h-10 items-center gap-1.5 px-1 text-sm text-muted-foreground">
      {isSaved ? <Check aria-hidden className="size-4 text-primary-ink" /> : <LoaderCircle aria-hidden className="size-4 animate-spin" />}
      {isSaved ? "Saved" : "Saving…"}
    </p>
  );
}
