import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "./types";

const STALE_TIME_MS = 60_000;
const MAX_RETRIES = 2;

/** 4xx responses will not succeed on retry; network and 5xx errors might. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status < 500) {
    return false;
  }

  return failureCount < MAX_RETRIES;
}

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Above zero so data prefetched on the server is not refetched on mount.
        staleTime: STALE_TIME_MS,
        retry: shouldRetry,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a new client per call, so data never leaks between requests.
 * Browser: one client, so the cache survives React suspending during hydration.
 */
export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }

  browserQueryClient ??= makeQueryClient();

  return browserQueryClient;
}
