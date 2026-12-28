"use client";

import { FileText, Upload, X } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/utils/format";

interface FileDropProps {
  label: string;
  hint: string;
  /** File extensions, such as `.pdf`. */
  accept: readonly string[];
  maxBytes: number;
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string | undefined;
}

export function FileDrop({ label, hint, accept, maxBytes, file, onChange, error }: FileDropProps) {
  const id = useId();
  const [isOver, setIsOver] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const message = problem ?? error;

  const take = (next: File | undefined) => {
    if (!next) return;
    if (!accept.some((extension) => next.name.toLowerCase().endsWith(extension))) {
      setProblem(`Choose one of these formats: ${accept.join(", ")}`);
      return;
    }
    if (next.size > maxBytes) {
      setProblem(`Choose a file smaller than ${formatBytes(maxBytes)}`);
      return;
    }
    if (next.size === 0) {
      setProblem("This file is empty");
      return;
    }
    setProblem(null);
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      {file ? (
        <div className="flex items-center gap-3 rounded-xl border bg-muted p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
            <FileText aria-hidden className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{file.name}</p>
            <p className="text-[0.8125rem] text-muted-foreground">{formatBytes(file.size)}</p>
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${file.name}`} onClick={() => onChange(null)}>
            <X />
          </Button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(event) => {
            event.preventDefault();
            setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsOver(false);
            take(event.dataTransfer.files[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-input px-4 py-8 text-center transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 hover:border-primary-strong hover:bg-primary-soft",
            isOver && "border-primary-strong bg-primary-soft",
          )}
        >
          <Upload aria-hidden className="size-6 text-primary-ink" />
          <span className="font-semibold">{label}</span>
          <span className="text-[0.8125rem] text-muted-foreground">{hint}</span>
          <input
            id={id}
            type="file"
            accept={accept.join(",")}
            className="sr-only"
            onChange={(event) => {
              take(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      )}
      {message ? (
        <p role="alert" className="text-[0.8125rem] font-medium text-critical">
          {message}
        </p>
      ) : null}
    </div>
  );
}
