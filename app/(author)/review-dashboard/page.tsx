import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { DashboardView } from "./components/dashboard-view";

export const metadata: Metadata = { title: "Dashboard" };

export default function ReviewDashboardPage() {
  return (
    <PageBody>
      <DashboardView />
    </PageBody>
  );
}
