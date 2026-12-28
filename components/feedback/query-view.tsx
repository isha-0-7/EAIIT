"use client";

import type { UseQueryResult } from "@tanstack/react-query";

import { Panel } from "@/components/design-system/panel";
import { CARD_GRID } from "@/components/layouts/card-grid";
import { Skeleton } from "@/components/ui/skeleton";

import { ErrorState } from "./error-state";

interface QueryViewProps<T> {
  query: UseQueryResult<T>;
  skeleton?: React.ReactNode;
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
      {skeleton ?? <CardGridSkeleton />}
    </div>
  );
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={CARD_GRID}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-44 rounded-2xl" />
      ))}
    </div>
  );
}
