import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { reportSchema } from "@/lib/validations/reporting";

export interface ReportParams {
  /** Range of due dates. */
  from?: string;
  to?: string;
  courseId?: string;
}

/** Managers get their own team only. The backend decides this by role. */
export function reportQuery(params: ReportParams = {}) {
  // The mock and the backend both treat an empty value as "no filter".
  const query = { ...params };

  return queryOptions({
    queryKey: ["report", query],
    queryFn: ({ signal }) => apiRequest("/reports/completion", { schema: reportSchema, query, signal }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

export const useCompletionReport = (params: ReportParams) => useQuery(reportQuery(params));
