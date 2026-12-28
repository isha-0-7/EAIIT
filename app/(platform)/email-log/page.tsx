import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { EmailLogView } from "./components/email-log-view";

export const metadata: Metadata = { title: "Email log" };

export default function EmailLogPage() {
  return (
    <PageBody>
      <EmailLogView />
    </PageBody>
  );
}
