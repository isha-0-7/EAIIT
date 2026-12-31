import { queryOptions, useQuery } from "@tanstack/react-query";

import { getReset } from "./api";

export const resetQuery = (token: string) =>
  queryOptions({
    queryKey: ["password-reset", token],
    queryFn: ({ signal }) => getReset(token, signal),
    enabled: Boolean(token),
    // The link stops working once it's used, and checking it again would hide the confirmation.
    staleTime: Infinity,
  });

export const useReset = (token: string) => useQuery(resetQuery(token));
