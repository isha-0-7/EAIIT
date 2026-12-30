import { z } from "zod";

import { TEXT_LIMITS } from "@/lib/constants/limits";
import { cleanLine, cleanText } from "@/lib/utils/clean-text";
import { formatNumber } from "@/lib/utils/format";

const tooLong = (max: number) => `Use ${formatNumber(max)} characters or fewer`;

interface LineOptions {
  /** Shown when the text is empty or shorter than `min`. */
  message: string;
  min?: number;
  max?: number;
}

/** A required line, such as a title. Repeated spaces become one, and symbols alone don't count. */
export const lineText = ({ message, min = 1, max = TEXT_LIMITS.line }: LineOptions) =>
  z
    .string()
    .overwrite(cleanLine)
    .min(min, message)
    .max(max, tooLong(max))
    .regex(/[\p{L}\p{N}]/u, "Use at least one letter or number");

export const optionalLine = (max: number = TEXT_LIMITS.line) => z.string().overwrite(cleanLine).max(max, tooLong(max));

/** Required text that may have several lines. */
export const longText = (message: string, max: number = TEXT_LIMITS.text) =>
  z.string().overwrite(cleanText).min(1, message).max(max, tooLong(max));

export const optionalText = (max: number = TEXT_LIMITS.text) => z.string().overwrite(cleanText).max(max, tooLong(max));

/** A person's name, in any alphabet. */
export const personName = (message: string) =>
  z
    .string()
    .overwrite(cleanLine)
    .min(2, message)
    .max(TEXT_LIMITS.name, tooLong(TEXT_LIMITS.name))
    .regex(/^\p{L}[\p{L}\p{M}.'’ -]*$/u, "Use only letters, spaces, periods, hyphens and apostrophes");

export const emailAddress = z
  .string()
  .trim()
  .max(TEXT_LIMITS.email, tooLong(TEXT_LIMITS.email))
  .pipe(z.email("Enter a valid email address"));

/** The first message for each field, for forms that don't use React Hook Form. */
export function getFieldErrors(schema: z.ZodType, values: unknown): Record<string, string> {
  const result = schema.safeParse(values);
  const errors: Record<string, string> = {};
  for (const { path, message } of result.error?.issues ?? []) errors[String(path[0])] ??= message;

  return errors;
}
