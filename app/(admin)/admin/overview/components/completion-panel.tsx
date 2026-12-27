import { CompletionBar, CompletionLegend } from "@/components/data-display/completion-bar";
import { Panel } from "@/components/design-system/panel";
import { cn } from "@/lib/utils";
import { formatNumber, percent } from "@/lib/utils/format";
import type { CompletionTotals } from "@/lib/validations/reporting";

interface CompletionPanelProps {
  totals: CompletionTotals;
  isPlatform: boolean;
  action?: React.ReactNode;
}

/** The number the pilot is judged on: assigned training that gets completed. */
export function CompletionPanel({ totals, isPlatform, action }: CompletionPanelProps) {
  return (
    <Panel
      title="Training completion"
      description={isPlatform ? "Assignments in all organizations" : "All assignments in your organization"}
      action={action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
      // Fills the height it shares with the panel next to it.
      className="flex flex-col [&>div]:flex [&>div]:flex-1 [&>div]:flex-col [&>div]:justify-center"
    >
      <div className="mb-6 flex flex-wrap items-end gap-x-10 gap-y-4">
        <p className="font-heading text-6xl leading-none font-bold tracking-tighter sm:text-7xl">
          {percent(totals.completed, totals.assigned)}
          <span className="ml-1 text-2xl tracking-normal text-muted-foreground">%</span>
        </p>
        <dl className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <Figure label="Assignments" value={formatNumber(totals.assigned)} />
          <Figure label="Completed on time" value={`${percent(totals.onTime, totals.completed)}%`} />
          <Figure label="Overdue" value={formatNumber(totals.overdue)} isAlert={totals.overdue > 0} />
        </dl>
      </div>
      <CompletionBar counts={totals} className="mt-2 mb-4 h-4" />
      <CompletionLegend counts={totals} />
    </Panel>
  );
}

function Figure({ label, value, isAlert = false }: { label: string; value: string; isAlert?: boolean }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn("font-heading text-xl font-bold", isAlert && "text-critical")}>{value}</dd>
    </div>
  );
}
