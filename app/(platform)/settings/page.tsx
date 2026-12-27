import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { PlatformSettingsView } from "./components/platform-settings-view";

export const metadata: Metadata = { title: "Platform settings" };

export default function SettingsPage() {
  return (
    <PageBody>
      <PlatformSettingsView />
    </PageBody>
  );
}
