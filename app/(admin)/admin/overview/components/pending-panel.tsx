import { ChevronRight, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { toneClasses } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { cn } from "@/lib/utils";
import type { Dashboard } from "@/lib/validations/reporting";

const ICONS = { critical: CircleAlert, warning: TriangleAlert, info: Info };

export function PendingPanel({ items }: { items: Dashboard["pending"] }) {
  return (
    <Panel title="Needs your attention" flush>
      {items.length ? (
        <ul className="divide-y border-t">
          {items.map(({ id, tone, title, detail, href }) => {
            const Icon = ICONS[tone];
            return (
              <li key={id}>
                <Link
                  href={href}
                  className="flex items-center gap-3 px-4 py-3.5 outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5"
                >
                  <span className={cn("glossy grid size-9 shrink-0 place-items-center rounded-lg", toneClasses[tone])}>
                    <Icon aria-hidden className="size-4.5" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-semibold">{title}</span>
                    <span className="block text-muted-foreground">{detail}</span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={CircleCheck}
          title="Nothing needs attention"
          description="Overdue work, invitations and limits show up here."
          className="py-8"
        />
      )}
    </Panel>
  );
}
