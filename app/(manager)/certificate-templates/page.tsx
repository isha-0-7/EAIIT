import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { TemplatesView } from "./components/templates-view";

export const metadata: Metadata = { title: "Certificate templates" };

export default function CertificateTemplatesPage() {
  return (
    <PageBody>
      <TemplatesView />
    </PageBody>
  );
}
