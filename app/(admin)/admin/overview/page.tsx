import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { OverviewView } from "./components/overview-view";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  return (
    <PageBody>
      <OverviewView />
    </PageBody>
  );
}
