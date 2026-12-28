import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { getNotifications, markNotifications } from "./api";

const REFRESH_MS = 60_000;

export const notificationQueries = {
  all: () => ["notifications"] as const,
  list: () =>
    queryOptions({
      queryKey: notificationQueries.all(),
      queryFn: ({ signal }) => getNotifications(signal),
      refetchInterval: REFRESH_MS,
    }),
};

export function useNotifications() {
  return useQuery(notificationQueries.list());
}

export function useMarkNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotifications,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationQueries.all() }),
  });
}
