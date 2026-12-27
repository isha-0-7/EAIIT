import { useQuery } from "@tanstack/react-query";

import { getAssetUrl } from "./client";

/** Resolves an uploaded file to a URL. Files never change once uploaded. */
export function useAssetUrl(id: string | null) {
  return useQuery({
    queryKey: ["asset", id],
    queryFn: () => getAssetUrl(id ?? ""),
    enabled: Boolean(id),
    staleTime: Infinity,
    retry: false,
  });
}
