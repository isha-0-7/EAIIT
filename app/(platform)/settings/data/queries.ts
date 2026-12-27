import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/lib/api/client";
import { platformSettingsSchema, type PlatformSettings } from "@/lib/validations/organization";

const settingsQuery = queryOptions({
  queryKey: ["platform-settings"],
  queryFn: ({ signal }) =>
    apiRequest("/platform/settings", { schema: platformSettingsSchema, signal }),
});

export const usePlatformSettings = () => useQuery(settingsQuery);

export function useSavePlatformSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PlatformSettings) =>
      apiRequest("/platform/settings", { method: "PUT", body, schema: platformSettingsSchema }),
    onSuccess: async (saved) => {
      queryClient.setQueryData(settingsQuery.queryKey, saved);
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
