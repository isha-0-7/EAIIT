"use client";

import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { learnerSessionSchema } from "@/lib/validations/cohort";

/** Cohort sessions that haven't ended yet, soonest first. */
export function useMySessions() {
  return useQuery({
    queryKey: ["my-sessions"],
    queryFn: ({ signal }) => apiRequest("/learning/sessions", { schema: z.array(learnerSessionSchema), signal }),
    staleTime: 0,
  });
}
