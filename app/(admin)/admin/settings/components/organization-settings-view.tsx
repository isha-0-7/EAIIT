"use client";

import { DetailList } from "@/components/data-display/detail-list";
import { Panel } from "@/components/design-system/panel";
import { FormPanelSkeleton, SplitSkeleton } from "@/components/feedback/page-skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { UsagePanel } from "@/features/organizations/components/usage-panel";
import { useOwnOrganization } from "@/features/organizations/queries";
import { SettingsTabs } from "@/features/users/components/settings-tabs";
import { formatDate } from "@/lib/utils/format";

import { AlertThreshold } from "./alert-threshold";

export function OrganizationSettingsView() {
  const query = useOwnOrganization();

  return (
    <SettingsTabs
      description="Your details, AI limits and themes."
      organization={
        <QueryView query={query} skeleton={<FormPanelSkeleton />}>
          {(org) => (
            <Panel title="Organization" description="Contact the platform team to change these details.">
              <DetailList
                items={[
                  { label: "Name", value: org.name },
                  { label: "Industry", value: org.industry },
                  { label: "Contact", value: `${org.contactName}, ${org.contactEmail}` },
                  { label: "Users", value: org.userCount },
                  { label: "Customer since", value: formatDate(org.createdAt) },
                ]}
              />
            </Panel>
          )}
        </QueryView>
      }
      limits={
        <QueryView query={query} skeleton={<SplitSkeleton className="lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" />}>
          {(org) => (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <Panel title="AI usage and cost" description="Limits are set by the platform team.">
                <UsagePanel usage={org.usage} />
              </Panel>
              <AlertThreshold key={org.alertPercent} organization={org} />
            </div>
          )}
        </QueryView>
      }
    />
  );
}
