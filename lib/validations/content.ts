import { z } from "zod";

/** Tiptap document. Its inner structure is validated by the editor schema. */
export interface RichDoc {
  type: string;
  attrs?: Record<string, unknown> | undefined;
  content?: RichDoc[] | undefined;
  marks?: { type: string; attrs?: Record<string, unknown> | undefined }[] | undefined;
  text?: string | undefined;
}

export const richDocSchema: z.ZodType<RichDoc> = z.lazy(() =>
  z.object({
    type: z.string(),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(richDocSchema).optional(),
    marks: z
      .array(
        z.object({
          type: z.string(),
          attrs: z.record(z.string(), z.unknown()).optional(),
        }),
      )
      .optional(),
    text: z.string().optional(),
  }),
);

export const questionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  options: z.array(z.object({ id: z.string(), text: z.string() })),
  correctOptionId: z.string(),
  explanation: z.string(),
});
export type Question = z.infer<typeof questionSchema>;

export const quizSchema = z.object({
  instructions: z.string(),
  passMark: z.number().min(1).max(100),
  questions: z.array(questionSchema),
});
export type Quiz = z.infer<typeof quizSchema>;

export const assetSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  size: z.number(),
});
export type Asset = z.infer<typeof assetSchema>;
