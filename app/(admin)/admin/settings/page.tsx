import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { OrganizationSettingsView } from "./components/organization-settings-view";

export const metadata: Metadata = { title: "Organization settings" };

export default function AdminSettingsPage() {
  return (
    <PageBody>
      <OrganizationSettingsView />
    </PageBody>
  );
}
