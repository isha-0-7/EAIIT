"use client";

import { Plus, X } from "lucide-react";
import { useId } from "react";

import { TextareaField } from "@/components/data-entry/field";
import { TextInput } from "@/components/data-entry/text-input";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/validations/course";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;

interface QuestionEditorProps {
  question: Question;
  onChange: (patch: Partial<Question>) => void;
}

export function QuestionEditor({ question, onChange: update }: QuestionEditorProps) {
  const name = useId();
  const { options, correctOptionId } = question;

  return (
    <div className="space-y-5">
      <TextareaField label="Question text" isRequired rows={2} value={question.prompt} onChange={(event) => update({ prompt: event.target.value })} />
      <fieldset className="space-y-2">
        <legend className="mb-1.5 text-sm font-semibold">Answers</legend>
        <p className="text-[0.8125rem] text-muted-foreground">Select the correct one.</p>
        {options.map((option, i) => (
          <div key={option.id} className="flex items-center gap-2">
            <input
              type="radio"
              name={name}
              aria-label={`Answer ${i + 1} is correct`}
              checked={option.id === correctOptionId}
              onChange={() => update({ correctOptionId: option.id })}
              className="size-5 shrink-0 accent-(--primary)"
            />
            <TextInput
              aria-label={`Answer ${i + 1}`}
              placeholder={`Answer ${i + 1}`}
              value={option.text}
              onChange={(event) =>
                update({ options: options.map((item) => (item.id === option.id ? { ...item, text: event.target.value } : item)) })
              }
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove answer ${i + 1}`}
              disabled={options.length <= MIN_OPTIONS}
              onClick={() => {
                const rest = options.filter((item) => item.id !== option.id);
                update({ options: rest, correctOptionId: option.id === correctOptionId ? (rest[0]?.id ?? "") : correctOptionId });
              }}
            >
              <X />
            </Button>
          </div>
        ))}
        {options.length < MAX_OPTIONS ? (
          <Button variant="ghost" size="sm" className="text-primary-ink" onClick={() => update({ options: [...options, { id: crypto.randomUUID(), text: "" }] })}>
            <Plus /> Add answer
          </Button>
        ) : null}
      </fieldset>
      <TextareaField
        label="Explanation"
        hint="Shown to learners after they pass"
        rows={2}
        value={question.explanation}
        onChange={(event) => update({ explanation: event.target.value })}
      />
    </div>
  );
}
