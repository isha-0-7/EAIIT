import Link from "next/link";

import { Meter } from "@/components/data-display/meter";
import { Panel } from "@/components/design-system/panel";
import { formatMoney, percent, plural } from "@/lib/utils/format";
import type { Dashboard } from "@/lib/validations/reporting";

export function OrganizationActivityPanel({ rows }: { rows: Dashboard["organizationActivity"] }) {
  return (
    <Panel title="Organization activity" description="Completion and AI cost for each customer" flush>
      <ul className="divide-y border-t">
        {rows.map((row) => (
          <li key={row.id} className="grid gap-x-8 gap-y-3 px-4 py-4 text-sm sm:px-5 md:grid-cols-[1.2fr_1fr_1fr] md:items-center">
            <div>
              <Link
                href={`/organizations?org=${row.id}`}
                className="rounded font-semibold outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {row.name}
              </Link>
              <p className="text-muted-foreground">
                {plural(row.learners, "learner")}, {plural(row.assigned, "assignment")}
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">Completed</span>
                <span className="font-semibold tabular-nums">{percent(row.completed, row.assigned)}%</span>
              </p>
              <Meter value={row.completed} max={row.assigned || 1} warnAt={101} label={`Completion in ${row.name}`} />
            </div>
            <div className="space-y-1.5">
              <p className="flex justify-between gap-2">
                <span className="text-muted-foreground">AI cost</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney(row.aiCost)} <span className="font-normal text-muted-foreground">of {formatMoney(row.aiCostCap)}</span>
                </span>
              </p>
              <Meter value={row.aiCost} max={row.aiCostCap} warnAt={row.warnAtPercent} label={`AI cost in ${row.name}`} />
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
