import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { SettingsView } from "./components/settings-view";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <PageBody>
      <SettingsView />
    </PageBody>
  );
}
