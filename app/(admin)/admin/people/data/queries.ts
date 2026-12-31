import { queryOptions, useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { joinRequestSchema } from "@/lib/validations/sign-up";

export const joinRequestsQuery = queryOptions({
  queryKey: ["join-requests"],
  queryFn: ({ signal }) => apiRequest("/join-requests", { schema: z.array(joinRequestSchema), signal }),
  // Someone may have asked to join a moment ago.
  staleTime: 0,
});

export function useJoinRequests() {
  return useQuery(joinRequestsQuery);
}
