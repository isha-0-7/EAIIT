import { Check, LoaderCircle } from "lucide-react";

import { LessonTrack } from "@/components/design-system/lesson-track";
import { Panel } from "@/components/design-system/panel";
import { cn } from "@/lib/utils";
import { AI_STAGES, type AiJob } from "@/lib/validations/ai";

const STAGE_LABELS: Record<(typeof AI_STAGES)[number], string> = {
  reading: "Reading the document",
  outline: "Planning the outline",
  lessons: "Writing the lessons",
  quiz: "Writing the quiz",
};

export function GenerationProgress({ job }: { job: AiJob }) {
  const current = AI_STAGES.indexOf(job.stage);
  const { moduleCount, lessonsPerModule } = job.options;
  const written = Math.round((job.progress / 100) * moduleCount * lessonsPerModule);

  return (
    <Panel title="Writing your draft" description="You can leave this page. The draft will be waiting in your courses.">
      <LessonTrack modules={Array.from({ length: moduleCount }, () => lessonsPerModule)} completed={written} size="md" label={`${job.progress}% done`} />
      <ol className="mt-6 space-y-4">
        {AI_STAGES.map((stage, i) => (
          <li key={stage} aria-current={i === current ? "step" : undefined} className={cn("flex items-center gap-3 text-sm", i > current && "text-muted-foreground")}>
            <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", i <= current ? "bg-primary-soft text-primary-ink" : "bg-muted")}>
              {i < current ? <Check aria-hidden className="size-4" /> : i === current ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            </span>
            <span className={cn(i === current && "font-semibold")}>{STAGE_LABELS[stage]}</span>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">{STAGE_LABELS[job.stage]}</p>
    </Panel>
  );
}
