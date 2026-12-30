"use client";

import { Plus, X } from "lucide-react";

import { TextInput } from "@/components/data-entry/text-input";
import { Button } from "@/components/ui/button";

import { newOption } from "../../context/new-lesson";

interface ChoiceOption {
  id: string;
  text: string;
}

interface OptionsEditorProps {
  options: readonly ChoiceOption[];
  onChange: (options: ChoiceOption[]) => void;
}

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

/** Answers without a right or wrong one. */
export function OptionsEditor({ options, onChange }: OptionsEditorProps) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5 text-sm font-semibold">Options</legend>
      {options.map((option, i) => (
        <div key={option.id} className="flex items-center gap-2">
          <TextInput
            aria-label={`Option ${i + 1}`}
            placeholder={`Option ${i + 1}`}
            value={option.text}
            onChange={(event) => onChange(options.map((item) => (item.id === option.id ? { ...item, text: event.target.value } : item)))}
          />
          <Button variant="ghost" size="icon" aria-label={`Remove option ${i + 1}`} disabled={options.length <= MIN_OPTIONS} onClick={() => onChange(options.filter((item) => item.id !== option.id))}>
            <X />
          </Button>
        </div>
      ))}
      {options.length < MAX_OPTIONS ? (
        <Button variant="ghost" size="sm" className="text-primary-ink" onClick={() => onChange([...options, newOption()])}>
          <Plus /> Add option
        </Button>
      ) : null}
    </fieldset>
  );
}
