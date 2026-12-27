import { CircleCheck, CircleX, ShieldX } from "lucide-react";

import { DetailList } from "@/components/data-display/detail-list";
import { StatusBadge } from "@/components/design-system/status-badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ACTION_LABELS } from "@/features/audit/labels";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { formatDateTime } from "@/lib/utils/format";
import type { AuditEvent } from "@/lib/validations/activity";

export function OutcomeBadge({ outcome }: { outcome: AuditEvent["outcome"] }) {
  if (outcome === "denied") return <StatusBadge tone="critical" icon={ShieldX}>Denied</StatusBadge>;
  if (outcome === "failed") return <StatusBadge tone="warning" icon={CircleX}>Failed</StatusBadge>;

  return <StatusBadge tone="success" icon={CircleCheck}>Successful</StatusBadge>;
}

export function AuditDetails({ event, onClose }: { event: AuditEvent | null; onClose: () => void }) {
  return (
    <Sheet open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="gap-0 overflow-y-auto data-[side=right]:w-full sm:data-[side=right]:w-3/4">
        {event ? (
          <>
            <SheetHeader className="gap-1 border-b p-5 pr-14">
              <SheetTitle className="text-lg font-semibold">{ACTION_LABELS[event.action]}</SheetTitle>
              <SheetDescription>{formatDateTime(event.at)}</SheetDescription>
            </SheetHeader>
            <div className="p-5">
              <DetailList
                items={[
                  { label: "Outcome", value: <OutcomeBadge outcome={event.outcome} /> },
                  { label: "Person", value: `${event.actorName}, ${ROLE_LABELS[event.actorRole].toLowerCase()}` },
                  { label: "Subject", value: event.target },
                  { label: "Details", value: event.detail },
                  { label: "Organization", value: event.orgName ?? "Platform" },
                  { label: "Record ID", value: <code className="text-xs">{event.id}</code> },
                ]}
              />
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
