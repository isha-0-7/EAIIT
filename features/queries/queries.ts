"use client";

import { keepPreviousData, queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { QueryThread } from "@/lib/validations/query";

import { askQuery, getQueries, getQueryStats, getThread, replyToQuery, setQueryStatus, type QueryParams } from "./api";

export const courseQueryQueries = {
  all: () => ["queries"] as const,
  list: (params: QueryParams) =>
    queryOptions({
      queryKey: [...courseQueryQueries.all(), "list", params],
      queryFn: ({ signal }) => getQueries(params, signal),
      placeholderData: keepPreviousData,
      staleTime: 0,
    }),
  stats: () =>
    queryOptions({
      queryKey: [...courseQueryQueries.all(), "stats"],
      queryFn: ({ signal }) => getQueryStats(signal),
      staleTime: 0,
    }),
  thread: (id: string) =>
    queryOptions({
      queryKey: [...courseQueryQueries.all(), "thread", id],
      queryFn: ({ signal }) => getThread(id, signal),
      staleTime: 0,
    }),
};

export const useQueries = (params: QueryParams) => useQuery(courseQueryQueries.list(params));
export const useQueryStats = () => useQuery(courseQueryQueries.stats());
export const useThread = (id: string) => useQuery(courseQueryQueries.thread(id));

/** Shows the changed thread at once, and refreshes the lists and counts. */
function useThreadChanged() {
  const queryClient = useQueryClient();

  return (thread: QueryThread) => {
    queryClient.setQueryData(courseQueryQueries.thread(thread.id).queryKey, thread);
    void queryClient.invalidateQueries({ queryKey: [...courseQueryQueries.all(), "list"] });
    void queryClient.invalidateQueries({ queryKey: courseQueryQueries.stats().queryKey });
  };
}

export const useAskQuery = () => useMutation({ mutationFn: askQuery, onSuccess: useThreadChanged() });
export const useReplyToQuery = () => useMutation({ mutationFn: replyToQuery, onSuccess: useThreadChanged() });
export const useSetQueryStatus = () => useMutation({ mutationFn: setQueryStatus, onSuccess: useThreadChanged() });
