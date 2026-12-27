"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { assignmentPath } from "@/features/learning/api";
import { learningQueries } from "@/features/learning/queries";
import { apiRequest } from "@/lib/api/client";
import { attemptResultSchema, learnerQuizSchema, type AttemptInput } from "@/lib/validations/learning";

export function useQuiz(assignmentId: string) {
  return useQuery({
    queryKey: [...learningQueries.all(), "quiz", assignmentId],
    queryFn: ({ signal }) => apiRequest(`${assignmentPath(assignmentId)}/quiz`, { schema: learnerQuizSchema, signal }),
    staleTime: 0,
  });
}

/** The backend scores the answers. The browser never gets the correct ones. */
export function useSubmitAttempt(assignmentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: AttemptInput) =>
      apiRequest(`${assignmentPath(assignmentId)}/attempts`, { method: "POST", body, schema: attemptResultSchema }),
    onSuccess: () =>
      Promise.all(
        [learningQueries.all(), ["certificates"], ["notifications"], ["catalog"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
