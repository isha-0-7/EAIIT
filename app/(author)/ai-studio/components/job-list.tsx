"use client";

import { FileText } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge, type Tone } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelative } from "@/lib/utils/format";
import type { AiJob } from "@/lib/validations/ai";

import { useAiJobs } from "../data/queries";

const STATUS: Record<AiJob["status"], { label: string; tone: Tone }> = {
  running: { label: "Generating", tone: "info" },
  succeeded: { label: "Draft ready", tone: "success" },
  failed: { label: "Failed", tone: "critical" },
};
const LIMIT = 6;

export function JobList({ onOpen }: { onOpen: (id: string) => void }) {
  const { data } = useAiJobs();

  return (
    <Panel title="Recent drafts" flush>
      {!data ? (
        <Skeleton className="m-4 h-24" />
      ) : data.length ? (
        <ul className="divide-y border-t">
          {data.slice(0, LIMIT).map((job) => (
            <li key={job.id}>
              <button
                type="button"
                onClick={() => onOpen(job.id)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{job.title}</span>
                  <span className="block truncate text-muted-foreground">
                    {job.createdByName}, {formatRelative(job.createdAt)}
                  </span>
                </span>
                <StatusBadge tone={STATUS[job.status].tone}>{STATUS[job.status].label}</StatusBadge>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={FileText} title="No drafts yet" description="Courses you generate show up here." className="py-8" />
      )}
    </Panel>
  );
}
