"use client";

import { History, Lock } from "lucide-react";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { CoursePreview } from "@/features/courses/components/course-preview";
import { formatDateTime } from "@/lib/utils/format";
import type { CourseDetail } from "@/lib/validations/course";

export function VersionHistory({ course }: { course: CourseDetail }) {
  const [openNumber, setOpenNumber] = useState<number | null>(null);
  const open = course.versions.find((version) => version.number === openNumber);

  if (!course.versions.length) {
    return (
      <Panel>
        <EmptyState icon={History} title="Not published yet" description="Each time this course is published, that version is kept here exactly as it was." className="py-8" />
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      <Panel flush title="Published versions" description="Versions are locked. Learners finish the version they were assigned.">
        <ul className="divide-y border-t">
          {course.versions.map((version, i) => (
            <li key={version.number} className="flex flex-wrap items-center gap-3 px-4 py-4 text-sm sm:px-5">
              <Lock aria-hidden className="size-4 text-muted-foreground" />
              <div className="min-w-48 flex-1">
                <p className="flex items-center gap-2 font-semibold">
                  Version {version.number} {i === 0 ? <StatusBadge tone="success">Current</StatusBadge> : null}
                </p>
                <p className="text-muted-foreground">
                  Published {formatDateTime(version.publishedAt)} by {version.publishedByName}. Approved by {version.approvedByName}.
                </p>
              </div>
              <Button variant="outline" size="sm" aria-expanded={openNumber === version.number} onClick={() => setOpenNumber(openNumber === version.number ? null : version.number)}>
                {openNumber === version.number ? "Hide" : "View"} version {version.number}
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
      {open ? <CoursePreview key={open.number} content={open.content} /> : null}
    </div>
  );
}
