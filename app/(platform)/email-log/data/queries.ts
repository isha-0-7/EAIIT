import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { emailLogSchema } from "@/lib/validations/activity";
import { paginated } from "@/lib/validations/common";

export function useEmails(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["emails", params],
    queryFn: ({ signal }) => apiRequest("/emails", { schema: paginated(emailLogSchema), query: params, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}
