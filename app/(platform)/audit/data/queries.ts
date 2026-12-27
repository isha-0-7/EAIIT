import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { auditEventSchema } from "@/lib/validations/activity";
import { paginated } from "@/lib/validations/common";

export function useAuditEvents(params: Record<string, string | number>) {
  return useQuery({
    queryKey: ["audit", params],
    queryFn: ({ signal }) =>
      apiRequest("/audit", { schema: paginated(auditEventSchema), query: params, signal }),
    placeholderData: keepPreviousData,
    // An audit log should never be out of date when it opens.
    staleTime: 0,
  });
}
