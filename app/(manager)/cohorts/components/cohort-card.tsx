import { CalendarClock, Users } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { CourseCover } from "@/features/courses/components/course-cover";
import { formatDateTime, isPast, plural } from "@/lib/utils/format";
import type { Cohort } from "@/lib/validations/cohort";

export function CohortCard({ cohort }: { cohort: Cohort }) {
  const next = cohort.sessions.find((session) => !session.isCancelled && !isPast(session.startsAt));

  return (
    <article className="surface relative flex flex-col overflow-hidden card-pop rounded-2xl">
      <CourseCover title={cohort.courseTitle} category={cohort.category} thumbnailAssetId={cohort.thumbnailAssetId} coverTemplate={cohort.coverTemplate} className="aspect-[5/2]" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5 text-sm">
        <div className="flex-1 space-y-1">
          <h2 className="text-[0.9375rem] leading-snug font-semibold">
            <Link href={`/cohorts?cohort=${cohort.id}`} className="outline-none after:absolute after:inset-0">
              {cohort.name}
            </Link>
          </h2>
          <p className="text-muted-foreground">{cohort.courseTitle}</p>
        </div>
        <p className="flex items-start gap-2 text-[0.8125rem]">
          <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-primary-ink" />
          <span className="min-w-0">{next ? <>{next.title}<span className="block text-muted-foreground">{formatDateTime(next.startsAt)}</span></> : "No session planned"}</span>
        </p>
        <p className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
          <span className="flex items-center gap-2">
            <Users aria-hidden className="size-4 text-primary-ink" /> {plural(cohort.members.length, "learner")}
          </span>
          <span className={buttonVariants({ variant: "outline", size: "sm" })}>Open</span>
        </p>
      </div>
    </article>
  );
}
