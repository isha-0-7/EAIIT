"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { z } from "zod";

import { courseQueries } from "@/features/courses/queries";
import { apiRequest } from "@/lib/api/client";
import { aiJobSchema, type AiJob, type AiOptions } from "@/lib/validations/ai";
import { aiUsageSchema } from "@/lib/validations/organization";

const POLL_MS = 800;

const aiQueries = {
  all: () => ["ai"] as const,
  usage: () =>
    queryOptions({
      queryKey: [...aiQueries.all(), "usage"],
      queryFn: ({ signal }) => apiRequest("/ai/usage", { schema: aiUsageSchema, signal }),
      staleTime: 0,
    }),
  jobs: () =>
    queryOptions({
      queryKey: [...aiQueries.all(), "jobs"],
      queryFn: ({ signal }) => apiRequest("/ai/jobs", { schema: z.array(aiJobSchema), signal }),
      staleTime: 0,
    }),
  job: (id: string) =>
    queryOptions({
      queryKey: [...aiQueries.all(), "job", id],
      queryFn: ({ signal }) => apiRequest(`/ai/jobs/${encodeURIComponent(id)}`, { schema: aiJobSchema, signal }),
      refetchInterval: (query) => (query.state.data?.status === "running" ? POLL_MS : false),
    }),
};

export const useAiUsage = () => useQuery(aiQueries.usage());
export const useAiJobs = () => useQuery(aiQueries.jobs());

/** Follows one generation until it ends, then refreshes what it changed. */
export function useAiJob(id: string) {
  const queryClient = useQueryClient();
  const query = useQuery(aiQueries.job(id));
  const status = query.data?.status;

  useEffect(() => {
    if (!status || status === "running") return;
    for (const queryKey of [aiQueries.jobs().queryKey, aiQueries.usage().queryKey, courseQueries.lists(), courseQueries.stats().queryKey]) {
      void queryClient.invalidateQueries({ queryKey });
    }
  }, [queryClient, status]);

  return query;
}

export interface GenerateInput {
  file: File;
  options: AiOptions;
  /** Repeating a request with the same key returns the first job. */
  idempotencyKey: string;
}

export function useGenerate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, options, idempotencyKey }: GenerateInput) => {
      const body = new FormData();
      body.set("file", file);
      body.set("options", JSON.stringify(options));
      body.set("idempotencyKey", idempotencyKey);
      body.set("approved", "true");
      return apiRequest("/ai/jobs", { method: "POST", body, schema: aiJobSchema });
    },
    onSuccess: (job: AiJob) => {
      queryClient.setQueryData(aiQueries.job(job.id).queryKey, job);
      return queryClient.invalidateQueries({ queryKey: aiQueries.jobs().queryKey });
    },
  });
}

export function useRetryJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiRequest(`/ai/jobs/${encodeURIComponent(id)}/retry`, { method: "POST", schema: aiJobSchema }),
    onSuccess: (job) => queryClient.setQueryData(aiQueries.job(job.id).queryKey, job),
  });
}
