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
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { formatNumber } from "@/lib/utils/format";

import { getInputLimit, MultilineInput, TextInput } from "./text-input";

interface FieldProps {
  label: string;
  /** Marks the field as mandatory. The schema still has to check it. */
  isRequired?: boolean | undefined;
  hint?: string | undefined;
  error?: string | undefined;
}

interface FieldIds {
  id: string;
  "aria-invalid": boolean;
  "aria-required": true | undefined;
  "aria-describedby": string | undefined;
}

/** Connects a label, a hint and an error message to one control. */
export function Field({
  label,
  isRequired,
  hint,
  error,
  children,
}: FieldProps & { children: (ids: FieldIds) => React.ReactNode }) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        <Label htmlFor={id} className="font-semibold">
          {label}
        </Label>
        {isRequired ? <span aria-hidden className="text-sm leading-none font-semibold text-critical">*</span> : null}
      </div>
      {children({
        id,
        "aria-required": isRequired || undefined,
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

/** Says so when a field is full, because the browser silently drops the rest. */
function useLimitHint(value: unknown, limit: number | undefined) {
  const [typedLength, setTypedLength] = useState(0);
  const length = typeof value === "string" ? value.length : typedLength;

  return {
    limitHint: limit !== undefined && length >= limit ? `You've reached the limit of ${formatNumber(limit)} characters` : undefined,
    onLength: setTypedLength,
  };
}

export function TextField({
  label,
  isRequired,
  hint,
  error,
  maxLength,
  onChange,
  ...props
}: FieldProps & React.ComponentProps<typeof TextInput>) {
  const limit = maxLength ?? getInputLimit(props.type);
  const { limitHint, onLength } = useLimitHint(props.value, limit);

  return (
    <Field label={label} isRequired={isRequired} hint={limitHint ?? hint} error={error}>
      {(ids) => (
        <TextInput
          {...props}
          {...ids}
          maxLength={limit}
          onChange={(event) => {
            onLength(event.target.value.length);
            onChange?.(event);
          }}
        />
      )}
    </Field>
  );
}

export function TextareaField({
  label,
  isRequired,
  hint,
  error,
  rows = 2,
  maxLength = TEXT_LIMITS.text,
  onChange,
  ...props
}: FieldProps & React.ComponentProps<typeof MultilineInput>) {
  const { limitHint, onLength } = useLimitHint(props.value, maxLength);

  // The field grows with its text, so `rows` alone wouldn't set a height.
  return (
    <Field label={label} isRequired={isRequired} hint={limitHint ?? hint} error={error}>
      {(ids) => (
        <MultilineInput
          {...props}
          {...ids}
          rows={rows}
          maxLength={maxLength}
          style={{ minHeight: `calc(${rows}lh + 1.125rem)` }}
          onChange={(event) => {
            onLength(event.target.value.length);
            onChange?.(event);
          }}
        />
      )}
    </Field>
  );
}

export function PasswordField({
  label,
  isRequired,
  hint,
  error,
  ...props
}: FieldProps & React.ComponentProps<typeof TextInput>) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Field label={label} isRequired={isRequired} hint={hint} error={error}>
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
  isRequired,
  hint,
  error,
  options,
  value,
  onChange,
  placeholder = "Choose an option",
  disabled = false,
}: SelectFieldProps) {
  return (
    <Field label={label} isRequired={isRequired} hint={hint} error={error}>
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

/**
 * Whole numbers only. Text that isn't in range yet, such as the 3 of 30, stays
 * in the field, and becomes the nearest number that is once the person is done.
 */
export function NumberField({ value, min, max, onChange, hint, ...field }: NumberFieldProps) {
  const [text, setText] = useState<string | null>(null);
  const isAllowed = (number: number) => Number.isInteger(number) && number >= min && number <= max;
  const finish = () => {
    if (text === null) return;
    const number = Number(text);
    if (text.trim() && !isAllowed(number)) onChange(Math.max(min, Math.min(max, Math.round(number))));
    setText(null);
  };

  return (
    <TextField
      {...field}
      hint={text !== null && !(text.trim() && isAllowed(Number(text))) ? `Enter a whole number from ${formatNumber(min)} to ${formatNumber(max)}` : hint}
      type="number"
      min={min}
      max={max}
      value={text ?? String(value)}
      onChange={(event) => {
        setText(event.target.value);
        const number = event.target.valueAsNumber;
        if (isAllowed(number)) onChange(number);
      }}
      onBlur={finish}
      // Enter submits a form without leaving the field.
      onKeyDown={(event) => event.key === "Enter" && finish()}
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
