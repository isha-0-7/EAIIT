import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { QueriesView } from "./components/queries-view";

export const metadata: Metadata = { title: "Queries" };

export default function QueriesPage() {
  return (
    <PageBody>
      <QueriesView />
    </PageBody>
  );
}
