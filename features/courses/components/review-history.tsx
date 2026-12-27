import { MessageSquare } from "lucide-react";

import { UserAvatar } from "@/components/data-display/user-avatar";
import { StatusBadge, type Tone } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { formatRelative } from "@/lib/utils/format";
import type { ReviewEvent } from "@/lib/validations/course";

const TYPES: Record<ReviewEvent["type"], { label: string; tone: Tone }> = {
  submitted: { label: "Submitted for review", tone: "info" },
  comment: { label: "Commented", tone: "neutral" },
  approved: { label: "Approved", tone: "success" },
  sent_back: { label: "Sent back", tone: "warning" },
  published: { label: "Published", tone: "primary" },
};

export function ReviewHistory({ events }: { events: readonly ReviewEvent[] }) {
  if (!events.length) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No review activity yet"
        description="Decisions and comments show up here once the course is submitted."
        className="py-8"
      />
    );
  }

  return (
    <ol className="space-y-5">
      {events.map((event) => (
        <li key={event.id} className="flex gap-3 text-sm">
          <UserAvatar name={event.actorName} className="size-8" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p>
              <span className="font-semibold">{event.actorName}</span>{" "}
              <span className="text-muted-foreground">{formatRelative(event.at)}</span>
            </p>
            <p className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={TYPES[event.type].tone}>{TYPES[event.type].label}</StatusBadge>
              <span className="text-muted-foreground">Version {event.versionNumber}</span>
            </p>
            {event.comment ? <p className="rounded-xl bg-muted px-3 py-2 whitespace-pre-line">{event.comment}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
