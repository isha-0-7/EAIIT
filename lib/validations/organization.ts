import { z } from "zod";

import { AI_LIMITS, TEXT_LIMITS } from "@/lib/constants/limits";
import { formatNumber } from "@/lib/utils/format";

import { isoDate, trendSchema } from "./common";
import { emailAddress, lineText, personName } from "./text";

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
  /** Share of the AI limit that raises an alert. Null follows the platform's setting. */
  alertPercent: z.number().nullable(),
  /** People enter this to ask to join. An admin still has to approve them. */
  joinCode: z.string(),
});
export type Organization = z.infer<typeof organizationSchema>;

export const aiUsageSchema = z.object({
  tokens: z.number(),
  cost: z.number(),
  jobs: z.number(),
  costCap: z.number(),
  tokenCap: z.number(),
  /** The alert threshold that applies, whoever set it. */
  warnAtPercent: z.number(),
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
  trends: z.object({ users: trendSchema, activeUsers: trendSchema, learners: trendSchema }),
  usage: aiUsageSchema,
});
export type OrganizationDetail = z.infer<typeof organizationDetailSchema>;

const costCap = z
  .number("Enter an amount")
  .min(0, "The limit can't be negative")
  .max(AI_LIMITS.cost, `Enter ${formatNumber(AI_LIMITS.cost)} or less`)
  .multipleOf(0.01, "Use no more than 2 decimal places");
const tokenCap = z
  .number("Enter a number of tokens")
  .int("Enter a whole number")
  .min(0, "The limit can't be negative")
  .max(AI_LIMITS.tokens, `Enter ${formatNumber(AI_LIMITS.tokens)} or less`);

export const organizationInput = z.object({
  name: lineText({ message: "Enter the organization's name", min: 2, max: TEXT_LIMITS.organization }),
  industry: z.string().min(1, "Choose an industry"),
  contactName: personName("Enter a contact name"),
  contactEmail: emailAddress,
  aiCostCap: costCap,
  aiTokenCap: tokenCap,
});
export type OrganizationInput = z.infer<typeof organizationInput>;

const alertPercent = z
  .number("Enter a number")
  .int("Enter a whole number")
  .min(50, "Enter a number from 50 to 95")
  .max(95, "Enter a number from 50 to 95");

export const alertInput = z.object({ alertPercent });
export type AlertInput = z.infer<typeof alertInput>;
/** Null goes back to the platform's setting. */
export const alertRequest = z.object({ alertPercent: alertPercent.nullable() });

export const platformSettingsSchema = z.object({
  defaultCostCap: costCap,
  defaultTokenCap: tokenCap,
  warnAtPercent: alertPercent,
});
export type PlatformSettings = z.infer<typeof platformSettingsSchema>;
