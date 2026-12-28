"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { RichContent } from "@/editor/blocks/rich-content";
import { END } from "@/lib/utils/branching";

import type { ActivityProps } from "./types";

export function BranchingActivity({ activity, session }: ActivityProps<"lesson">) {
  const { pages } = activity;
  const [path, setPath] = useState<string[]>(() => (pages[0] ? [pages[0].id] : []));
  const [isFinished, setIsFinished] = useState(false);
  const page = pages.find((item) => item.id === path.at(-1));
  if (!page) return null;

  const restart = () => {
    setPath(path.slice(0, 1));
    setIsFinished(false);
  };
  const go = (target: string) => {
    if (target !== END) setPath([...path, target]);
    else if (session.isPreview) setIsFinished(true);
    else session.send({ type: "lesson", path }, () => setIsFinished(true));
  };

  if (isFinished) {
    return (
      <Notice
        tone="success"
        title="You reached the end"
        action={
          <Button variant="outline" onClick={restart}>
            <RotateCcw /> Start again
          </Button>
        }
      >
        Go back and try other choices, or continue with the course.
      </Notice>
    );
  }

  return (
    <section aria-live="polite" className="space-y-5 rounded-xl border p-4 sm:p-6">
      {page.title ? <h3 className="text-lg font-semibold">{page.title}</h3> : null}
      <RichContent doc={page.doc} />
      <ul className="space-y-2.5">
        {page.choices.map((choice) => (
          <li key={choice.id}>
            <Button variant="outline" disabled={session.isSending} onClick={() => go(choice.target)} className="h-auto min-h-10 w-full rounded-2xl justify-between py-2 text-left whitespace-normal">
              {choice.text} <ArrowRight />
            </Button>
          </li>
        ))}
      </ul>
      {path.length > 1 ? (
        <Button variant="ghost" onClick={() => setPath(path.slice(0, -1))}>
          Back
        </Button>
      ) : null}
    </section>
  );
}
