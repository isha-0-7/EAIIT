import { useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { dashboardSchema } from "@/lib/validations/reporting";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: ({ signal }) => apiRequest("/dashboard", { schema: dashboardSchema, signal }),
    staleTime: 0,
  });
}
