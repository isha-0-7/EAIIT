"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

interface FieldProps {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
}

interface FieldIds {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** Connects a label, a hint and an error message to one control. */
export function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (ids: FieldIds) => React.ReactNode }) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="font-semibold">
        {label}
      </Label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {message ? (
        <p
          id={`${id}-message`}
          role={error ? "alert" : undefined}
          className={error ? "text-[0.8125rem] font-medium text-critical" : "text-[0.8125rem] text-muted-foreground"}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  ...props
}: FieldProps & React.ComponentProps<typeof Input>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(ids) => <Input {...props} {...ids} />}
    </Field>
  );
}

export function TextareaField({
  label,
  hint,
  error,
  rows = 2,
  ...props
}: FieldProps & React.ComponentProps<typeof Textarea>) {
  // The field grows with its text, so `rows` alone wouldn't set a height.
  return (
    <Field label={label} hint={hint} error={error}>
      {(ids) => <Textarea {...props} {...ids} rows={rows} style={{ minHeight: `calc(${rows}lh + 1.125rem)` }} />}
    </Field>
  );
}

export function PasswordField({
  label,
  hint,
  error,
  ...props
}: FieldProps & React.ComponentProps<typeof Input>) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Field label={label} hint={hint} error={error}>
      {(ids) => (
        <div className="relative">
          <Input {...props} {...ids} type={isVisible ? "text" : "password"} className="pr-11" />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={isVisible ? "Hide password" : "Show password"}
            onClick={() => setIsVisible((value) => !value)}
            className="absolute top-1/2 right-1 -translate-y-1/2"
          >
            {isVisible ? <EyeOff /> : <Eye />}
          </Button>
        </div>
      )}
    </Field>
  );
}

export interface Option {
  value: string;
  label: string;
}

interface SelectFieldProps extends FieldProps {
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SelectField({
  label,
  hint,
  error,
  options,
  value,
  onChange,
  placeholder = "Choose an option",
  disabled = false,
}: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(ids) => (
        <Select
          items={[...options]}
          value={value || null}
          disabled={disabled}
          onValueChange={(next) => onChange(next ?? "")}
        >
          <SelectTrigger {...ids} className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  );
}

interface NumberFieldProps extends FieldProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/** Whole numbers only, kept between `min` and `max`. */
export function NumberField({ value, min, max, onChange, ...field }: NumberFieldProps) {
  return (
    <TextField
      {...field}
      type="number"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(Math.max(min, Math.min(max, Math.round(event.target.valueAsNumber || min))))}
    />
  );
}

interface SwitchFieldProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function SwitchField({ label, hint, checked, onChange }: SwitchFieldProps) {
  const id = useId();

  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label htmlFor={id} className="font-semibold">{label}</Label>
        {hint ? <p id={`${id}-hint`} className="mt-0.5 text-[0.8125rem] text-muted-foreground">{hint}</p> : null}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={hint ? `${id}-hint` : undefined} />
    </div>
  );
}
