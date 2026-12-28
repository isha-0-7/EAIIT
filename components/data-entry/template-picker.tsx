import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

export interface TemplateOption {
  id: string;
  name: string;
  /** A small picture of the design. */
  preview: React.ReactNode;
}

interface TemplatePickerProps {
  label: string;
  /** Groups the inputs. Must be unique on the page. */
  name: string;
  options: readonly TemplateOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}

/** Designs to choose from, shown as pictures. The chosen one has a border and a tick. */
export function TemplatePicker({ label, name, options, value, onChange, className }: TemplatePickerProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{label}</legend>
      <div className={cn("grid grid-cols-2 gap-3", className)}>
        {options.map((option) => (
          <label
            key={option.id}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-(--card-border) bg-card text-sm font-medium transition-colors hover:border-primary-strong has-checked:border-primary-strong has-checked:bg-primary-soft has-checked:ring-2 has-checked:ring-primary-strong has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input type="radio" name={name} value={option.id} checked={option.id === value} onChange={() => onChange(option.id)} className="sr-only" />
            {option.preview}
            <span className="flex items-center justify-between gap-2 px-3 py-2">
              <span className="truncate">{option.name}</span>
              <Check aria-hidden className="size-4 shrink-0 text-primary-ink opacity-0 group-has-checked:opacity-100" />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
