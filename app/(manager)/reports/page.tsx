import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";
import { ReportView } from "@/features/analytics/components/report-view";

export const metadata: Metadata = { title: "Completion report" };

export default function ReportsPage() {
  return (
    <PageBody>
      <ReportView description="How your team is doing against its due dates." />
    </PageBody>
  );
}
