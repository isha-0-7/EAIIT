"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { RichContent } from "@/editor/blocks/rich-content";
import { cn } from "@/lib/utils";
import { scrollPageToTop } from "@/lib/utils/page-scroll";

import type { ActivityProps } from "./types";

interface BookActivityProps extends Pick<ActivityProps<"book">, "activity"> {
  onReadToEnd: (() => void) | undefined;
}

export function BookActivity({ activity, onReadToEnd }: BookActivityProps) {
  const { chapters } = activity;
  const [index, setIndex] = useState(0);
  const chapter = chapters[index];
  if (!chapter) return null;

  const open = (next: number) => {
    setIndex(next);
    scrollPageToTop();
    if (next === chapters.length - 1) onReadToEnd?.();
  };

  return (
    <div className="space-y-6">
      <nav aria-label="Chapters">
        <ol className="flex flex-wrap gap-2">
          {chapters.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={i === index ? "step" : undefined}
                onClick={() => open(i)}
                className={cn(
                  "h-10 rounded-lg border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  i === index ? "border-primary-strong bg-primary-soft text-primary-ink" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {i + 1}. {item.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <section aria-label={chapter.title} className="space-y-4">
        <h3 className="text-xl font-semibold">{chapter.title}</h3>
        <RichContent doc={chapter.doc} />
      </section>
      {chapters.length > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <Button variant="outline" disabled={index === 0} onClick={() => open(index - 1)}>
            <ArrowLeft /> Previous chapter
          </Button>
          <Button variant="outline" disabled={index === chapters.length - 1} onClick={() => open(index + 1)}>
            Next chapter <ArrowRight />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
