"use client";

import { useState } from "react";

import { TextareaField } from "@/components/data-entry/field";
import { Button } from "@/components/ui/button";
import { AssetUploads } from "@/features/courses/components/asset-uploads";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import type { Asset } from "@/lib/validations/course";

import { Submission } from "./submission";
import type { ActivityProps } from "./types";

export function AssignmentActivity({ activity, session }: ActivityProps<"assignment">) {
  const { allowText, allowFiles, maxPoints, passPoints } = activity;
  const [text, setText] = useState("");
  const [files, setFiles] = useState<Asset[]>([]);
  const submissions = session.responses.filter(({ data }) => data.type === "assignment");
  const last = submissions.at(-1)?.data;
  const canHandIn = last?.type !== "assignment" || (last.grade !== null && !last.grade.passed);

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        The course team grades your work. You need {passPoints} of {maxPoints} points to pass.
      </p>
      {submissions.length ? (
        <ol className="space-y-3">
          {submissions.map((response) => (
            <li key={response.id}>
              <Submission response={response} maxPoints={maxPoints} />
            </li>
          ))}
        </ol>
      ) : null}
      {canHandIn ? (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            session.send({ type: "assignment", text, files }, () => {
              setText("");
              setFiles([]);
            });
          }}
        >
          {allowText ? <TextareaField label={submissions.length ? "Your improved answer" : "Your answer"} rows={8} maxLength={TEXT_LIMITS.answer} value={text} onChange={(event) => setText(event.target.value)} /> : null}
          {allowFiles && !session.isPreview ? (
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">Files</legend>
              <AssetUploads files={files} max={5} onAdd={(file) => setFiles((current) => [...current, file])} onRemove={(id) => setFiles((current) => current.filter((file) => file.id !== id))} />
            </fieldset>
          ) : null}
          <Button type="submit" disabled={session.isPreview || session.isSending || (!text.trim() && !files.length)}>
            {session.isSending ? "Handing in…" : "Hand in"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
