import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getOwnOrganization, setAlertPercent } from "./api";

export const ownOrganizationQuery = queryOptions({
  queryKey: ["organization"],
  queryFn: ({ signal }) => getOwnOrganization(signal),
  // Usage changes whenever an author runs a generation.
  staleTime: 0,
});

export function useOwnOrganization() {
  return useQuery(ownOrganizationQuery);
}

export function useSetAlertPercent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setAlertPercent,
    onSuccess: async (saved) => {
      queryClient.setQueryData(ownOrganizationQuery.queryKey, saved);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
