import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { TeamDashboard } from "./components/team-dashboard";

export const metadata: Metadata = { title: "Team dashboard" };

export default function ReportsPage() {
  return (
    <PageBody>
      <TeamDashboard />
    </PageBody>
  );
}
