"use client";

import { CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { cn } from "@/lib/utils";

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({ error, onRetry, action, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-2xl bg-critical-soft text-critical">
        <CircleAlert aria-hidden className="size-6" />
      </span>
      <p className="max-w-sm text-sm text-foreground">{getErrorMessage(error)}</p>
      {action}
      {onRetry ? (
        <Button variant="outline" onClick={onRetry}>
          <RotateCw /> Try again
        </Button>
      ) : null}
    </div>
  );
}
