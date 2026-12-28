"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { PanelSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import type { AiJob } from "@/lib/validations/ai";

import { useAiJob, useRetryJob } from "../data/queries";
import { GenerationProgress } from "./generation-progress";
import { GenerationResult } from "./generation-result";

export function JobView({ id }: { id: string }) {
  return <QueryView query={useAiJob(id)} skeleton={<PanelSkeleton />}>{(job) => <Job job={job} />}</QueryView>;
}

function Job({ job }: { job: AiJob }) {
  return (
    <div className="space-y-6">
      <PageHeader title={job.title} crumbs={[{ label: "AI Studio", href: "/ai-studio" }]} description={`From ${job.documentName}`} />
      {job.usedDocumentText ? null : (
        <Notice title="This demo can't read PDF or DOCX files">
          The draft uses sample text. Upload a TXT or MD file to see your own content.
        </Notice>
      )}
      {job.status === "running" ? <GenerationProgress job={job} /> : null}
      {job.status === "failed" ? <Failed job={job} /> : null}
      {job.status === "succeeded" && job.courseId ? <GenerationResult job={job} courseId={job.courseId} /> : null}
    </div>
  );
}

function Failed({ job }: { job: AiJob }) {
  const retry = useRetryJob();

  return (
    <Panel>
      <Notice tone="critical" title="The draft wasn't generated">
        {retry.isError ? getErrorMessage(retry.error) : job.error}
      </Notice>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button disabled={retry.isPending} onClick={() => retry.mutate(job.id)}>
          <RotateCw /> {retry.isPending ? "Starting…" : "Try again"}
        </Button>
        <Link href="/courses" className={buttonVariants({ variant: "outline" })}>
          Write a course by hand
        </Link>
      </div>
    </Panel>
  );
}
