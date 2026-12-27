import { queryOptions, useQuery } from "@tanstack/react-query";

import { getOwnOrganization } from "./api";

export const ownOrganizationQuery = queryOptions({
  queryKey: ["organization"],
  queryFn: ({ signal }) => getOwnOrganization(signal),
  // Usage changes whenever an author runs a generation.
  staleTime: 0,
});

export function useOwnOrganization() {
  return useQuery(ownOrganizationQuery);
}
