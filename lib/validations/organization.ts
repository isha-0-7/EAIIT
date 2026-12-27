import { z } from "zod";

import { isoDate } from "./common";

export const organizationSchema = z.object({
  id: z.string(),
  name: z.string(),
  industry: z.string(),
  contactName: z.string(),
  contactEmail: z.string(),
  status: z.enum(["active", "suspended"]),
  createdAt: isoDate,
  aiCostCap: z.number(),
  aiTokenCap: z.number(),
});
export type Organization = z.infer<typeof organizationSchema>;

export const aiUsageSchema = z.object({
  tokens: z.number(),
  cost: z.number(),
  jobs: z.number(),
  costCap: z.number(),
  tokenCap: z.number(),
  /** Past six months, oldest first. */
  history: z.array(
    z.object({ month: z.string(), cost: z.number(), tokens: z.number() }),
  ),
});
export type AiUsage = z.infer<typeof aiUsageSchema>;

export const organizationDetailSchema = organizationSchema.extend({
  userCount: z.number(),
  activeUserCount: z.number(),
  learnerCount: z.number(),
  adminNames: z.array(z.string()),
  usage: aiUsageSchema,
});
export type OrganizationDetail = z.infer<typeof organizationDetailSchema>;

export const organizationInput = z.object({
  name: z.string().trim().min(2, "Enter the organization's name"),
  industry: z.string().min(1, "Choose an industry"),
  contactName: z.string().trim().min(2, "Enter a contact name"),
  contactEmail: z.email("Enter a valid email address"),
  aiCostCap: z
    .number("Enter an amount")
    .min(0, "The limit can't be negative")
    .max(100_000, "Enter 100,000 or less"),
  aiTokenCap: z
    .number("Enter a number of tokens")
    .int("Enter a whole number")
    .min(0, "The limit can't be negative"),
});
export type OrganizationInput = z.infer<typeof organizationInput>;

export const platformSettingsSchema = z.object({
  defaultCostCap: z.number().min(0),
  defaultTokenCap: z.number().int().min(0),
  warnAtPercent: z.number().int().min(50).max(95),
});
export type PlatformSettings = z.infer<typeof platformSettingsSchema>;
