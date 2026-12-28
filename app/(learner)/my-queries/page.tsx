import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { MyQueriesView } from "./components/my-queries-view";

export const metadata: Metadata = { title: "Queries" };

export default function MyQueriesPage() {
  return (
    <PageBody>
      <MyQueriesView />
    </PageBody>
  );
}
