"use client";

import { useId, useState } from "react";

import { OptionCards } from "@/components/data-entry/option-cards";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { percent, plural } from "@/lib/utils/format";

import type { ActivityProps } from "./types";

export function ChoiceActivity({ activity, session }: ActivityProps<"choice">) {
  const name = useId();
  const [selected, setSelected] = useState<string[]>([]);
  const answer = session.responses.find((response) => response.isMine)?.data;

  if (answer?.type === "choice") {
    const chosen = activity.options.filter((option) => answer.optionIds.includes(option.id)).map((option) => option.text);
    return (
      <div className="space-y-5">
        <h3 className="text-lg font-semibold">{activity.question}</h3>
        <Notice tone="success">You chose: {chosen.join(", ")}</Notice>
        {session.votes ? <VoteResults options={activity.options} votes={session.votes} /> : null}
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        session.send({ type: "choice", optionIds: selected });
      }}
    >
      <fieldset>
        <legend className="mb-3 text-lg font-semibold">{activity.question}</legend>
        {activity.allowMultiple ? <p className="mb-3 text-sm text-muted-foreground">You can choose more than one.</p> : null}
        <OptionCards name={name} options={activity.options} value={selected} isMultiple={activity.allowMultiple} onChange={setSelected} />
      </fieldset>
      <Button type="submit" disabled={session.isPreview || session.isSending || !selected.length}>
        Save my choice
      </Button>
    </form>
  );
}

interface VoteResultsProps {
  options: readonly { id: string; text: string }[];
  votes: Record<string, number>;
}

export function VoteResults({ options, votes }: VoteResultsProps) {
  const total = Object.values(votes).reduce((sum, count) => sum + count, 0);

  return (
    <ul aria-label="Results" className="space-y-3">
      {options.map((option) => {
        const count = votes[option.id] ?? 0;
        return (
          <li key={option.id} className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <span>{option.text}</span>
              <span className="shrink-0 text-muted-foreground tabular-nums">
                {plural(count, "vote")}, {percent(count, total)}%
              </span>
            </div>
            <div aria-hidden className="h-2 overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-primary-strong" style={{ width: `${percent(count, total)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
