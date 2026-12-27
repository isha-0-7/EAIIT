import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { getEmails, getNotifications, markNotifications, type EmailParams } from "./api";

const REFRESH_MS = 60_000;

export const notificationQueries = {
  all: () => ["notifications"] as const,
  list: () =>
    queryOptions({
      queryKey: notificationQueries.all(),
      queryFn: ({ signal }) => getNotifications(signal),
      refetchInterval: REFRESH_MS,
    }),
  emails: (params: EmailParams) =>
    queryOptions({
      queryKey: ["emails", params],
      queryFn: ({ signal }) => getEmails(params, signal),
      placeholderData: keepPreviousData,
    }),
};

export function useNotifications() {
  return useQuery(notificationQueries.list());
}

export function useEmails(params: EmailParams) {
  return useQuery(notificationQueries.emails(params));
}

export function useMarkNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotifications,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationQueries.all() }),
  });
}
