"use client";

import { Gauge, Palette, UserRound } from "lucide-react";

import { PageHeader } from "@/components/layouts/page-header";
import { AppearancePanel } from "@/components/navigation/appearance-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useUrlState } from "@/lib/utils/use-url-state";

import { ProfilePanel } from "./profile-panel";

const TABS = [
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "limits", label: "Default limits", icon: Gauge },
  { value: "appearance", label: "Appearance", icon: Palette },
] as const;

interface SettingsTabsProps {
  description: string;
  /** Shown next to the person's own details. */
  organization?: React.ReactNode;
  /** Only administrators have limits. */
  limits?: React.ReactNode;
}

/** The settings of every role. `?tab=` opens one of the tabs. */
export function SettingsTabs({ description, organization, limits }: SettingsTabsProps) {
  const { get, set } = useUrlState();
  const tabs = TABS.filter(({ value }) => value !== "limits" || limits);
  const tab = tabs.find(({ value }) => value === get("tab"))?.value ?? "profile";

  return (
    <>
      <PageHeader title="Settings" description={description} />
      <Tabs value={tab} onValueChange={(value) => set({ tab: value === "profile" ? "" : String(value) })} className="gap-6">
        <TabsList>
          {tabs.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="flex-none"><Icon aria-hidden /> {label}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="profile" className={cn("grid gap-6", organization ? "lg:grid-cols-2" : "max-w-3xl")}>
          <ProfilePanel hasOrganization={!organization} />
          {organization}
        </TabsContent>
        {limits ? <TabsContent value="limits" className="space-y-6">{limits}</TabsContent> : null}
        <TabsContent value="appearance"><AppearancePanel /></TabsContent>
      </Tabs>
    </>
  );
}
