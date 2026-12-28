import { Panel } from "@/components/design-system/panel";
import { formatNumber, percent, plural } from "@/lib/utils/format";
import type { ReviewStats } from "@/lib/validations/team";

export function DecisionsPanel({ stats: { approved, sentBack } }: { stats: ReviewStats }) {
  const total = approved + sentBack;
  const parts = [
    { label: "Approved", count: approved, color: "bg-chart-1" },
    { label: "Sent back", count: sentBack, color: "bg-chart-2" },
  ];

  return (
    <Panel
      title="Approval rate"
      description="All your decisions so far"
      // Fills the height it shares with the panel next to it.
      className="flex flex-col [&>div]:flex [&>div]:flex-1 [&>div]:flex-col [&>div]:justify-center"
    >
      <div className="mb-6 flex flex-wrap items-end gap-x-10 gap-y-4">
        <p className="font-heading text-6xl leading-none font-bold tracking-tighter sm:text-7xl">
          {percent(approved, total)}
          <span className="ml-1 text-2xl tracking-normal text-muted-foreground">%</span>
        </p>
        <p className="pb-1 text-sm text-muted-foreground">
          <span className="block text-xl font-semibold text-foreground">{formatNumber(total)}</span>
          {total === 1 ? "decision" : "decisions"}
        </p>
      </div>
      <div role="img" aria-label={`${plural(total, "decision")}. Approved: ${approved}, sent back: ${sentBack}`} className="mt-2 mb-4 flex h-4 gap-0.5 overflow-hidden rounded-full bg-track">
        {parts.map(({ label, count, color }) => (count ? <span key={label} className={color} style={{ flexGrow: count, flexBasis: 0 }} /> : null))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {parts.map(({ label, count, color }) => (
          <li key={label} className="flex items-center gap-2">
            <span aria-hidden className={`size-2.5 rounded-full ${color}`} />
            <span className="text-muted-foreground">{label}</span>
            <span className="font-semibold tabular-nums">{formatNumber(count)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
