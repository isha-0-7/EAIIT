"use client";

import { Meter } from "@/components/data-display/meter";
import { Panel } from "@/components/design-system/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/utils/format";

import { useAiUsage } from "../data/queries";

export function UsageCard() {
  const { data } = useAiUsage();

  return (
    <Panel title="AI limit this month">
      {data ? (
        <div className="space-y-2.5 text-sm">
          <p>
            <span className="font-heading text-2xl font-bold">{formatMoney(data.cost)}</span>{" "}
            <span className="text-muted-foreground">of {formatMoney(data.costCap)} used by your organization</span>
          </p>
          <Meter value={data.cost} max={data.costCap} label="AI cost this month" />
        </div>
      ) : (
        <Skeleton className="h-12" />
      )}
    </Panel>
  );
}
