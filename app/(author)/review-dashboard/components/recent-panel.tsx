import { ClipboardCheck } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { formatRelative } from "@/lib/utils/format";
import type { ReviewDashboard } from "@/lib/validations/team";

export function RecentPanel({ decisions }: { decisions: ReviewDashboard["recent"] }) {
  return (
    <Panel flush title="Your latest decisions">
      {decisions.length ? (
        <ul className="divide-y border-t">
          {decisions.map((row) => (
            <li key={row.id} className="flex items-start gap-3 px-4 py-3 text-sm sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{row.courseTitle}</p>
                <p className="text-muted-foreground">Version {row.versionNumber}, {formatRelative(row.at)}</p>
                {row.comment ? <p className="mt-1 line-clamp-2">{row.comment}</p> : null}
              </div>
              <StatusBadge tone={row.type === "approved" ? "success" : "warning"}>{row.type === "approved" ? "Approved" : "Sent back"}</StatusBadge>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={ClipboardCheck} title="No decisions yet" description="Courses you approve or send back show up here." className="py-8" />
      )}
    </Panel>
  );
}
