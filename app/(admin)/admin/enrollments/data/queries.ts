"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ASSIGNMENTS_KEY } from "@/features/enrollments/queries";
import { apiRequest } from "@/lib/api/client";
import { paginated } from "@/lib/validations/common";
import { assignmentSchema } from "@/lib/validations/learning";

export function useAssignments(params: Record<string, string | number>) {
  return useQuery({
    queryKey: [...ASSIGNMENTS_KEY, params],
    queryFn: ({ signal }) => apiRequest("/assignments", { schema: paginated(assignmentSchema), query: params, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
