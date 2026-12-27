import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { OrganizationsView } from "./components/organizations-view";

export const metadata: Metadata = { title: "Organizations" };

export default function OrganizationsPage() {
  return (
    <PageBody>
      <OrganizationsView />
    </PageBody>
  );
}
