import { CircleCheck, Hourglass, MessageCircleReply } from "lucide-react";

import { StatusBadge, type Tone } from "@/components/design-system/status-badge";
import type { QueryStatus } from "@/lib/validations/query";

const STATUSES = {
  open: { label: "Waiting for a reply", tone: "warning", icon: Hourglass },
  answered: { label: "Answered", tone: "info", icon: MessageCircleReply },
  resolved: { label: "Resolved", tone: "success", icon: CircleCheck },
} as const satisfies Record<QueryStatus, { label: string; tone: Tone; icon: typeof CircleCheck }>;

export const QUERY_STATUS_OPTIONS = Object.entries(STATUSES).map(([value, { label }]) => ({ value, label }));

export function QueryStatusBadge({ status }: { status: QueryStatus }) {
  const { label, tone, icon } = STATUSES[status];

  return <StatusBadge tone={tone} icon={icon}>{label}</StatusBadge>;
}
