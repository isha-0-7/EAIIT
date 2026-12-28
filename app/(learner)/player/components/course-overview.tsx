import { Play } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { Button } from "@/components/ui/button";
import { CourseCover } from "@/features/courses/components/course-cover";
import { formatDate, formatMinutes, plural } from "@/lib/utils/format";
import type { PlayerData } from "@/lib/validations/learning";

export function CourseOverview({ data, onStart }: { data: PlayerData; onStart: () => void }) {
  const { assignment, description, modules, passMark, questionCount } = data;
  const isStarted = assignment.completedLessons > 0;

  return (
    <Panel flush className="lg:min-h-(--player-height) [&>div]:pt-0">
      <div className="space-y-6 p-5 sm:p-8 xl:px-10">
        <div className="flex flex-col gap-6 md:flex-row-reverse md:items-center">
          <CourseCover title={assignment.courseTitle} category={assignment.category} thumbnailAssetId={assignment.thumbnailAssetId} coverTemplate={assignment.coverTemplate} className="aspect-[2/1] shrink-0 rounded-xl md:w-80" />
          <div className="min-w-0 flex-1 space-y-6">
            <p className="text-lg leading-relaxed">{description}</p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm xl:grid-cols-4">
              <Fact label="Length" value={formatMinutes(assignment.minutes)} />
              <Fact label="Activities" value={String(assignment.totalLessons)} />
              <Fact label="Quiz" value={`${plural(questionCount, "question")}, ${passMark}% to pass`} />
              <Fact label="Due" value={formatDate(assignment.dueDate)} />
            </dl>
          </div>
        </div>
        <section>
          <h2 className="mb-3 text-lg font-semibold">What you&apos;ll cover</h2>
          <ol className="grid gap-3 xl:grid-cols-2">
            {modules.map((module) => (
              <li key={module.id} className="rounded-xl bg-muted p-4 text-sm">
                <p className="font-semibold">{module.title}</p>
                <p className="mt-1 text-muted-foreground">{module.lessons.map((lesson) => lesson.title).join(", ")}</p>
              </li>
            ))}
          </ol>
        </section>
        <Button size="lg" onClick={onStart}>
          <Play /> {isStarted ? "Continue learning" : "Start the course"}
        </Button>
      </div>
    </Panel>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
