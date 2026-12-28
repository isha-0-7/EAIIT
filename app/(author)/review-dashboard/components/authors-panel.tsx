import { PenLine } from "lucide-react";

import { UserCell } from "@/components/data-display/user-avatar";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import type { ReviewDashboard } from "@/lib/validations/team";

const COLUMNS = [
  { key: "submitted", label: "Submitted" },
  { key: "waiting", label: "Waiting" },
  { key: "approved", label: "Approved" },
  { key: "sentBack", label: "Sent back" },
] as const;

export function AuthorsPanel({ authors }: { authors: ReviewDashboard["authors"] }) {
  return (
    <Panel flush title="Your authors" description="The people whose courses you review">
      {authors.length ? (
        <ul className="divide-y border-t">
          {authors.map((author) => (
            <li key={author.id} className="space-y-3 px-4 py-3.5 text-sm sm:px-5">
              <UserCell name={author.name} />
              <dl className="grid grid-cols-4 gap-2">
                {COLUMNS.map(({ key, label }) => (
                  <div key={key} className="flex flex-col-reverse justify-end">
                    <dt className="text-xs text-muted-foreground">{label}</dt>
                    <dd className="text-lg font-semibold tabular-nums">{author[key]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={PenLine} title="No authors yet" description="An administrator assigns authors to you." className="py-8" />
      )}
    </Panel>
  );
}
