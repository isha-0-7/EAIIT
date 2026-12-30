"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { cleanLine, cleanText, tidyLine, tidyText } from "@/lib/utils/clean-text";

const DEFAULT_LIMITS: Record<string, number> = {
  text: TEXT_LIMITS.line,
  search: TEXT_LIMITS.search,
  email: TEXT_LIMITS.email,
  url: TEXT_LIMITS.url,
};

/** The limit of a field that doesn't set its own. Dates, numbers and colors have none. */
export const getInputLimit = (type = "text"): number | undefined => DEFAULT_LIMITS[type];

/** Changes the text in place, and keeps the cursor where it was. Returns whether anything changed. */
function rewrite(element: HTMLInputElement | HTMLTextAreaElement, change: (value: string) => string): boolean {
  const { value } = element;
  const next = change(value);
  if (next === value) return false;
  const cursor = change(value.slice(0, element.selectionStart ?? value.length)).length;
  element.value = next;
  if (document.activeElement === element) element.setSelectionRange(cursor, cursor);

  return true;
}

/** Someone typing with an input method, such as Japanese, hasn't finished the word yet. */
const isComposing = ({ nativeEvent }: React.SyntheticEvent) => nativeEvent instanceof InputEvent && nativeEvent.isComposing;

/** An input that doesn't accept repeated spaces, and always has a character limit. */
export function TextInput({ type = "text", maxLength = getInputLimit(type), onChange, onBlur, ...props }: React.ComponentProps<typeof Input>) {
  // Other types, such as email, don't let scripts move the cursor. Schemas check those.
  const isPlain = type === "text" || type === "search";

  return (
    <Input
      {...props}
      type={type}
      maxLength={maxLength}
      onChange={(event) => {
        if (isPlain && !isComposing(event)) rewrite(event.currentTarget, tidyLine);
        onChange?.(event);
      }}
      onBlur={(event) => {
        if (isPlain && rewrite(event.currentTarget, cleanLine)) onChange?.(event);
        onBlur?.(event);
      }}
    />
  );
}

/** `TextInput` for several lines. */
export function MultilineInput({ maxLength = TEXT_LIMITS.text, onChange, onBlur, ...props }: React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      {...props}
      maxLength={maxLength}
      onChange={(event) => {
        if (!isComposing(event)) rewrite(event.currentTarget, tidyText);
        onChange?.(event);
      }}
      onBlur={(event) => {
        if (rewrite(event.currentTarget, cleanText)) onChange?.(event);
        onBlur?.(event);
      }}
    />
  );
}
