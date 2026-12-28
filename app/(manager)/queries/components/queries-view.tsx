"use client";

import { PageHeader } from "@/components/layouts/page-header";
import { QueryList } from "@/features/queries/components/query-list";

export function QueriesView() {
  return (
    <>
      <PageHeader title="Queries" description="Questions from your team about their courses." />
      <QueryList isManager />
    </>
  );
}
