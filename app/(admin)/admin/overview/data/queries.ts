import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { dashboardSchema, historySchema } from "@/lib/validations/reporting";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: ({ signal }) => apiRequest("/dashboard", { schema: dashboardSchema, signal }),
    staleTime: 0,
  });
}

/** Empty values let the server decide. */
export function useHistory(query: { from: string; to: string; unit: string }) {
  return useQuery({
    queryKey: ["dashboard", "history", query],
    queryFn: ({ signal }) => apiRequest("/dashboard/history", { schema: historySchema, query, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
