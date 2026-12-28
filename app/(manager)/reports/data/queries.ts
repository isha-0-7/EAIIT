import { queryOptions, useQuery } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { teamReportSchema } from "@/lib/validations/team";

const teamQuery = queryOptions({
  queryKey: ["report", "team"],
  queryFn: ({ signal }) => apiRequest("/team", { schema: teamReportSchema, signal }),
  staleTime: 0,
});

export const useTeam = () => useQuery(teamQuery);
