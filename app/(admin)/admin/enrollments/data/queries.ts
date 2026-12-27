"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { paginated } from "@/lib/validations/common";
import { assignmentSchema, assignResultSchema, type AssignInput } from "@/lib/validations/learning";

const ROOT = ["assignments"] as const;

export function useAssignments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: [...ROOT, params],
    queryFn: ({ signal }) => apiRequest("/assignments", { schema: paginated(assignmentSchema), query: params, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

export function useAssignCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: AssignInput) => apiRequest("/assignments", { method: "POST", body, schema: assignResultSchema }),
    onSuccess: () =>
      Promise.all(
        [ROOT, ["dashboard"], ["report"], ["emails"], ["catalog"], ["audit"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
