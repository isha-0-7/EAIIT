import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { AssignmentsView } from "./components/assignments-view";

export const metadata: Metadata = { title: "Assign Course" };

export default function AdminEnrollmentsPage() {
  return (
    <PageBody>
      <AssignmentsView />
    </PageBody>
  );
}
