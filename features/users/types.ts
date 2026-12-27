import { z } from "zod";

import { userSchema } from "@/lib/validations/user";

export const personSchema = userSchema.extend({
  managerName: z.string().nullable(),
  inviteLink: z.string().nullable(),
});
export type Person = z.infer<typeof personSchema>;

export interface PeopleParams {
  search?: string;
  role?: string;
  status?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}
