"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";

import { assignmentPath } from "@/features/learning/api";
import { learningQueries } from "@/features/learning/queries";
import { apiRequest } from "@/lib/api/client";
import { activityStateSchema, type ResponseInput } from "@/lib/validations/activity-responses";
import { playerSchema, type ProgressInput } from "@/lib/validations/learning";

const playerQuery = (assignmentId: string) =>
  queryOptions({
    queryKey: [...learningQueries.all(), "player", assignmentId],
    queryFn: ({ signal }) => apiRequest(assignmentPath(assignmentId), { schema: playerSchema, signal }),
  });

export const usePlayer = (assignmentId: string) => useQuery(playerQuery(assignmentId));

/** Stores the reading position, and marks a lesson as complete. */
export function useSaveProgress(assignmentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    // One at a time, so a slow earlier save can't undo a later one.
    scope: { id: `progress-${assignmentId}` },
    mutationFn: (body: ProgressInput) =>
      apiRequest(`${assignmentPath(assignmentId)}/progress`, {
        method: "POST",
        body,
        schema: z.object({ completedLessonIds: z.array(z.string()) }),
      }),
    onSuccess: async ({ completedLessonIds }, { lessonId, position }) => {
      queryClient.setQueryData(playerQuery(assignmentId).queryKey, (current) =>
        current && { ...current, completedLessonIds, lastLessonId: lessonId, lastPosition: position },
      );
      await queryClient.invalidateQueries({ queryKey: learningQueries.assignments().queryKey });
      // The quiz unlocks with the last lesson.
      await queryClient.invalidateQueries({ queryKey: [...learningQueries.all(), "quiz", assignmentId] });
    },
  });
}

const activityPath = (assignmentId: string, lessonId: string) =>
  `${assignmentPath(assignmentId)}/activities/${encodeURIComponent(lessonId)}`;

const activityQuery = (assignmentId: string, lessonId: string) =>
  queryOptions({
    queryKey: [...learningQueries.all(), "activity", assignmentId, lessonId],
    queryFn: ({ signal }) => apiRequest(activityPath(assignmentId, lessonId), { schema: activityStateSchema, signal }),
    // Other learners add to shared activities.
    staleTime: 0,
  });

export const useActivity = (assignmentId: string, lessonId: string) => useQuery(activityQuery(assignmentId, lessonId));

/** Sends an answer, a post or a submission. */
export function useRespond(assignmentId: string, lessonId: string) {
  const queryClient = useQueryClient();
  // Stays the same until a request succeeds, so trying again can't send twice.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());

  return useMutation({
    mutationFn: (response: ResponseInput) =>
      apiRequest(activityPath(assignmentId, lessonId), {
        method: "POST",
        body: { idempotencyKey, response },
        schema: activityStateSchema,
      }),
    onSuccess: async (state) => {
      setIdempotencyKey(crypto.randomUUID());
      queryClient.setQueryData(activityQuery(assignmentId, lessonId).queryKey, state);
      queryClient.setQueryData(playerQuery(assignmentId).queryKey, (current) =>
        current && { ...current, completedLessonIds: state.completedLessonIds },
      );
      await queryClient.invalidateQueries({ queryKey: learningQueries.assignments().queryKey });
      await queryClient.invalidateQueries({ queryKey: [...learningQueries.all(), "quiz", assignmentId] });
    },
  });
}
