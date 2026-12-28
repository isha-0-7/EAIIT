"use client";

import { SettingsTabs } from "@/features/users/components/settings-tabs";
import { useCan } from "@/features/users/queries";

import { PlatformSettingsView } from "./platform-settings-view";

/** Platform admins also set the platform's defaults here. Everyone else has their profile and themes. */
export function SettingsView() {
  const isPlatform = useCan("platform:configure");

  return isPlatform ? <PlatformSettingsView /> : <SettingsTabs description="Your details and themes." />;
}
