import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";
import { ReportView } from "@/features/analytics/components/report-view";

export const metadata: Metadata = { title: "Completion report" };

export default function AdminAnalyticsPage() {
  return (
    <PageBody>
      <ReportView description="How courses and learners are doing against their due dates." />
    </PageBody>
  );
}
