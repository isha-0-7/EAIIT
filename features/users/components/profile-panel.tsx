"use client";

import { DetailList, type DetailItem } from "@/components/data-display/detail-list";
import { Panel } from "@/components/design-system/panel";
import { ROLE_LABELS, type Role } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";

import { useSession } from "../queries";
import { ProfilePicture } from "./profile-picture";

const NONE = "Not assigned yet";

/** The people above someone. Managers and administrators report to nobody. */
function getSuperiors(role: Role | undefined, { managerName, reviewerName }: Session): DetailItem[] {
  const manager = { label: "Manager", value: managerName ?? NONE };
  if (role === "author") return [{ label: "Reviewer", value: reviewerName ?? NONE }, manager];

  return role === "learner" || role === "reviewer" ? [manager] : [];
}

/** The person's picture and details. `hasOrganization` adds the organization's name. */
export function ProfilePanel({ hasOrganization }: { hasOrganization: boolean }) {
  const { data: session } = useSession();
  if (!session) return null;
  const [role] = session.roles;

  return (
    <Panel title="Your details" description="You can change your picture here. An administrator manages the rest.">
      <div className="space-y-6">
        <ProfilePicture name={session.name} src={session.avatarUrl} />
        <DetailList
          items={[
            { label: "Name", value: session.name },
            { label: "Email", value: session.email },
            { label: "Role", value: role ? ROLE_LABELS[role] : "None" },
            ...(hasOrganization && session.orgName ? [{ label: "Organization", value: session.orgName }] : []),
            ...getSuperiors(role, session),
          ]}
        />
      </div>
    </Panel>
  );
}
