import Link from "next/link";

import { UserAvatar } from "@/components/data-display/user-avatar";
import { Panel } from "@/components/design-system/panel";
import { buttonVariants } from "@/components/ui/button";
import { ACTION_LABELS } from "@/features/audit/labels";
import { formatRelative } from "@/lib/utils/format";
import type { Dashboard } from "@/lib/validations/reporting";

const asClause = (label: string) => label.charAt(0).toLowerCase() + label.slice(1);

export function ActivityPanel({ items }: { items: Dashboard["recent"] }) {
  return (
    <Panel
      title="Recent activity"
      action={
        <Link href="/audit" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          Audit log
        </Link>
      }
    >
      <ol className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 text-sm">
            <UserAvatar name={item.actorName} className="size-8" />
            <p className="min-w-0">
              <span className="font-semibold">{item.actorName}</span>{" "}
              <span className="text-muted-foreground">{asClause(ACTION_LABELS[item.action])}</span>
              <span className="block truncate">{item.target}</span>
              <span className="block text-xs text-muted-foreground">{formatRelative(item.at)}</span>
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
