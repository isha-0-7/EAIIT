"use client";

import { Meter } from "@/components/data-display/meter";
import { TrendChart } from "@/components/data-display/trend-chart";
import { Notice } from "@/components/feedback/notice";
import { formatCompact, formatMoney, percent } from "@/lib/utils/format";
import type { AiUsage } from "@/lib/validations/organization";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short" });
const formatMonth = (value: string) => monthFormat.format(new Date(`${value}-01T00:00:00`));

/** AI spending this month against the limits, and the past six months. */
export function UsagePanel({ usage }: { usage: AiUsage }) {
  const costUsed = percent(usage.cost, usage.costCap);
  const isAtLimit = usage.cost >= usage.costCap || usage.tokens >= usage.tokenCap;

  return (
    <div className="space-y-5">
      {isAtLimit ? (
        <Notice tone="critical" title="Monthly AI limit reached">
          AI generation is paused until next month or until the limit is raised. Learning isn&apos;t affected.
        </Notice>
      ) : costUsed >= usage.warnAtPercent ? (
        <Notice tone="warning">{costUsed}% of this month&apos;s AI limit is used.</Notice>
      ) : null}
      <dl className="grid gap-5 sm:grid-cols-2">
        <Usage label="Cost this month" used={formatMoney(usage.cost)} cap={formatMoney(usage.costCap)} value={usage.cost} max={usage.costCap} warnAt={usage.warnAtPercent} />
        <Usage label="Tokens this month" used={formatCompact(usage.tokens)} cap={formatCompact(usage.tokenCap)} value={usage.tokens} max={usage.tokenCap} warnAt={usage.warnAtPercent} />
      </dl>
      <div>
        <h3 className="mb-3 text-sm font-semibold">Cost over six months</h3>
        <TrendChart
          kind="bar"
          title="AI cost per month in US dollars"
          data={usage.history}
          xKey="month"
          series={[{ key: "cost", label: "AI cost", color: "chart-1" }]}
          formatX={formatMonth}
          formatY={(value) => `$${Math.round(value)}`}
        />
      </div>
    </div>
  );
}

interface UsageProps {
  label: string;
  used: string;
  cap: string;
  value: number;
  max: number;
  warnAt: number;
}

function Usage({ label, used, cap, value, max, warnAt }: UsageProps) {
  return (
    <div className="space-y-2">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="space-y-2">
        <p>
          <span className="font-heading text-2xl font-bold">{used}</span>{" "}
          <span className="text-sm text-muted-foreground">of {cap}</span>
        </p>
        <Meter value={value} max={max} warnAt={warnAt} label={label} />
      </dd>
    </div>
  );
}
