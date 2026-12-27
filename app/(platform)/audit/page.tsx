import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { AuditView } from "./components/audit-view";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditPage() {
  return (
    <PageBody>
      <AuditView />
    </PageBody>
  );
}
