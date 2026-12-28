import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { courseQueries } from "@/features/courses/queries";
import { apiRequest } from "@/lib/api/client";
import { reviewDashboardSchema, reviewHistorySchema } from "@/lib/validations/team";

export function useReviewDashboard() {
  return useQuery({
    queryKey: [...courseQueries.reviews(), "dashboard"],
    queryFn: ({ signal }) => apiRequest("/reviews/dashboard", { schema: reviewDashboardSchema, signal }),
    staleTime: 0,
  });
}

/** Empty values let the server decide. */
export function useReviewHistory(query: { from: string; to: string; unit: string }) {
  return useQuery({
    queryKey: [...courseQueries.reviews(), "history", query],
    queryFn: ({ signal }) => apiRequest("/reviews/history", { schema: reviewHistorySchema, query, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
