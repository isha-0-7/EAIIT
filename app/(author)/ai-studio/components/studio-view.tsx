"use client";

import { PageHeader } from "@/components/layouts/page-header";
import { useUrlState } from "@/lib/utils/use-url-state";

import { GenerateForm } from "./generate-form";
import { JobList } from "./job-list";
import { JobView } from "./job-view";
import { UsageCard } from "./usage-card";

/** `?job=` follows one generation. Without it, the start form is shown. */
export function StudioView() {
  const { get, set } = useUrlState();
  const jobId = get("job");
  const openJob = (id: string) => set({ job: id }, { push: true });

  if (jobId) return <JobView key={jobId} id={jobId} />;

  return (
    <>
      <PageHeader title="AI Studio" description="Turn an approved document into a draft course for review." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <GenerateForm onStarted={openJob} />
        <div className="space-y-6">
          <UsageCard />
          <JobList onOpen={openJob} />
        </div>
      </div>
    </>
  );
}
