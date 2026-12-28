"use client";

import type { UseQueryResult } from "@tanstack/react-query";

import { Panel } from "@/components/design-system/panel";

import { ErrorState } from "./error-state";

interface QueryViewProps<T> {
  query: UseQueryResult<T>;
  /** The layout of the page that is loading, from `skeletons.tsx`. */
  skeleton: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

/** Renders a query's loading and error states, and its data once it arrives. */
export function QueryView<T>({ query, skeleton, children }: QueryViewProps<T>) {
  if (query.data !== undefined) return children(query.data);

  if (query.isError) {
    return (
      <Panel>
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      </Panel>
    );
  }

  return (
    <div role="status" aria-label="Loading">
      {skeleton}
    </div>
  );
}
