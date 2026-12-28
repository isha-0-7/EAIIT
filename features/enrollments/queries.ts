"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { peopleQueries } from "@/features/users/queries";
import { apiRequest } from "@/lib/api/client";
import { assignableLearnerSchema, assignResultSchema, type AssignInput } from "@/lib/validations/learning";

export const ASSIGNMENTS_KEY = ["assignments"] as const;

/** Learners to choose from. Its key is under `people`, so inviting someone refreshes it. */
export function useAssignableLearners() {
  return useQuery({
    queryKey: [...peopleQueries.all(), "assignable"],
    queryFn: ({ signal }) => apiRequest("/assignments/learners", { schema: z.array(assignableLearnerSchema), signal }),
  });
}

export function useAssignCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: AssignInput) => apiRequest("/assignments", { method: "POST", body, schema: assignResultSchema }),
    onSuccess: () =>
      Promise.all(
        [ASSIGNMENTS_KEY, ["dashboard"], ["report"], ["emails"], ["catalog"], ["audit"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
