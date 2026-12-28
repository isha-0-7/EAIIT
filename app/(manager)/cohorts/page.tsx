import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { CohortsView } from "./components/cohorts-view";

export const metadata: Metadata = { title: "Cohorts" };

export default function CohortsPage() {
  return (
    <PageBody>
      <CohortsView />
    </PageBody>
  );
}
