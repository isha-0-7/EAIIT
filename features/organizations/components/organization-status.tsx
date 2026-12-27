import { StatusBadge } from "@/components/design-system/status-badge";
import type { Organization } from "@/lib/validations/organization";

export function OrganizationStatus({ status }: { status: Organization["status"] }) {
  return status === "active" ? (
    <StatusBadge tone="success">Active</StatusBadge>
  ) : (
    <StatusBadge tone="critical">Suspended</StatusBadge>
  );
}
