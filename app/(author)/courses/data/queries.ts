"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { coursePath } from "@/features/courses/api";
import { apiRequest } from "@/lib/api/client";
import { activityResponseSchema, type GradeInput } from "@/lib/validations/activity-responses";

const responsesKey = (courseId: string) => ["courses", "responses", courseId] as const;

/** Everything learners sent in the activities of a course. */
export function useResponses(courseId: string) {
  return useQuery({
    queryKey: responsesKey(courseId),
    queryFn: ({ signal }) => apiRequest(`${coursePath(courseId)}/responses`, { schema: z.array(activityResponseSchema), signal }),
    staleTime: 0,
  });
}

export function useGrade(courseId: string, responseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: GradeInput) =>
      apiRequest(`${coursePath(courseId)}/responses/${encodeURIComponent(responseId)}/grade`, { method: "POST", body, schema: activityResponseSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: responsesKey(courseId) }),
  });
}

interface ReplyInput {
  topicId: string;
  text: string;
  idempotencyKey: string;
}

export function useReply(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ topicId, text, idempotencyKey }: ReplyInput) =>
      apiRequest(`${coursePath(courseId)}/topics/${encodeURIComponent(topicId)}/replies`, {
        method: "POST",
        body: { idempotencyKey, response: { type: "forum", parentId: topicId, title: "", text } },
        schema: activityResponseSchema,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: responsesKey(courseId) }),
  });
}
