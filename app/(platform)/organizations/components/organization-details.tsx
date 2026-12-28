"use client";

import { Ban, Pencil, Play, UserCheck, UserRound, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DetailList } from "@/components/data-display/detail-list";
import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Notice } from "@/components/feedback/notice";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { OrganizationStatus } from "@/features/organizations/components/organization-status";
import { UsagePanel } from "@/features/organizations/components/usage-panel";
import { getErrorMessage } from "@/lib/api/types";
import { formatDate, formatNumber, plural } from "@/lib/utils/format";
import type { OrganizationDetail } from "@/lib/validations/organization";

import { useOrganization, useSetOrganizationActive } from "../data/queries";
import { OrganizationForm } from "./organization-form";
import { OrganizationSkeleton } from "./organization-skeleton";

export function OrganizationDetails({ id }: { id: string }) {
  return <QueryView query={useOrganization(id)} skeleton={<OrganizationSkeleton />}>{(org) => <Details org={org} />}</QueryView>;
}

function Details({ org }: { org: OrganizationDetail }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const setActive = useSetOrganizationActive();
  const isActive = org.status === "active";

  const confirm = () =>
    setActive.mutate(
      { id: org.id, isActive: !isActive },
      {
        onSuccess: () => toast.success(`${org.name} ${isActive ? "suspended" : "reactivated"}`),
        onError: (error) => toast.error(getErrorMessage(error)),
        onSettled: () => setIsConfirming(false),
      },
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title={org.name}
        crumbs={[{ label: "Organizations", href: "/organizations" }]}
        meta={<OrganizationStatus status={org.status} />}
        actions={
          <>
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              <Pencil /> Edit
            </Button>
            <Button variant={isActive ? "destructive" : "default"} onClick={() => setIsConfirming(true)}>
              {isActive ? <Ban /> : <Play />}
              {isActive ? "Suspend" : "Reactivate"}
            </Button>
          </>
        }
      />
      {isActive ? null : (
        <Notice tone="warning" title="This organization is suspended">
          Its users can&apos;t sign in. Courses, results and certificates are kept, and public certificate checks still work.
        </Notice>
      )}
      <StatStrip className="grid-cols-1 sm:grid-cols-3">
        <StatCard label="Users" value={formatNumber(org.userCount)} icon={Users} trend={{ points: org.trends.users, better: "up" }} />
        <StatCard label="Active users" value={formatNumber(org.activeUserCount)} icon={UserCheck} trend={{ points: org.trends.activeUsers, better: "up" }} />
        <StatCard label="Learners" value={formatNumber(org.learnerCount)} icon={UserRound} trend={{ points: org.trends.learners, better: "up" }} />
      </StatStrip>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel title="AI usage and cost">
          <UsagePanel usage={org.usage} />
        </Panel>
        <Panel title="Details">
          <DetailList
            items={[
              { label: "Industry", value: org.industry },
              { label: "Contact", value: `${org.contactName}, ${org.contactEmail}` },
              { label: "Tenant admins", value: org.adminNames.join(", ") || "None yet" },
              { label: "AI drafts this month", value: plural(org.usage.jobs, "generation") },
              { label: "Created", value: formatDate(org.createdAt) },
            ]}
          />
        </Panel>
      </div>
      <OrganizationForm open={isEditing} onOpenChange={setIsEditing} organization={org} />
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={isActive ? `Suspend ${org.name}?` : `Reactivate ${org.name}?`}
        description={
          isActive
            ? `${plural(org.activeUserCount, "active user")} will lose access straight away. Nothing is deleted, and you can reactivate at any time.`
            : "Its users can sign in again, with the roles and courses they had before."
        }
        confirmLabel={isActive ? "Suspend organization" : "Reactivate organization"}
        isDestructive={isActive}
        isPending={setActive.isPending}
        onConfirm={confirm}
      />
    </div>
  );
}
