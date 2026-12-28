"use client";

import { DetailList } from "@/components/data-display/detail-list";
import { Panel } from "@/components/design-system/panel";
import { SplitSkeleton } from "@/components/feedback/page-skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { EmailLogTable } from "@/features/notifications/components/email-log-table";
import { UsagePanel } from "@/features/organizations/components/usage-panel";
import { useOwnOrganization } from "@/features/organizations/queries";
import { formatDate } from "@/lib/utils/format";

export function OrganizationSettingsView() {
  const query = useOwnOrganization();

  return (
    <>
      <PageHeader title="Settings" description="Your organization's AI usage and email activity." />
      <QueryView query={query} skeleton={<SplitSkeleton className="lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" />}>
        {(org) => (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <Panel title="AI usage and cost" description="Limits are set by the platform team.">
              <UsagePanel usage={org.usage} />
            </Panel>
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
          </div>
        )}
      </QueryView>
      <EmailLogTable />
    </>
  );
}
