import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getLimitDefaults,
  getOrganization,
  getOrganizations,
  saveOrganization,
  setOrganizationActive,
  type OrganizationParams,
} from "./api";

const organizationQueries = {
  all: () => ["organizations"] as const,
  list: (params: OrganizationParams) =>
    queryOptions({
      queryKey: [...organizationQueries.all(), "list", params],
      queryFn: ({ signal }) => getOrganizations(params, signal),
      placeholderData: keepPreviousData,
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...organizationQueries.all(), "detail", id],
      queryFn: ({ signal }) => getOrganization(id, signal),
    }),
};

export const useOrganizations = (params: OrganizationParams) =>
  useQuery(organizationQueries.list(params));

export const useOrganization = (id: string) => useQuery(organizationQueries.detail(id));

export const useLimitDefaults = () =>
  useQuery({
    queryKey: ["platform-settings"],
    queryFn: ({ signal }) => getLimitDefaults(signal),
  });

function useRefresh() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all(
      [organizationQueries.all(), ["dashboard"], ["audit"], ["emails"]].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
}

export function useSaveOrganization() {
  return useMutation({ mutationFn: saveOrganization, onSuccess: useRefresh() });
}

export function useSetOrganizationActive() {
  return useMutation({ mutationFn: setOrganizationActive, onSuccess: useRefresh() });
}
