import { Clock, MapPin, Video } from "lucide-react";

import { formatTimeRange, parseDay } from "@/lib/utils/format";
import type { CohortSession } from "@/lib/validations/cohort";
import { cn } from "@/lib/utils";

type Session = Pick<CohortSession, "title" | "startsAt" | "minutes" | "mode" | "place" | "notes">;

const month = new Intl.DateTimeFormat("en-GB", { month: "short" });

interface SessionSummaryProps {
  session: Session;
  /** Beside the title, such as a badge. */
  meta?: React.ReactNode;
  /** The course or cohort it belongs to. */
  context?: string;
  isQuiet?: boolean;
}

/** The date, time and place of a session. Managers and learners both see it. */
export function SessionSummary({ session, meta, context, isQuiet = false }: SessionSummaryProps) {
  const { title, startsAt, minutes, mode, place, notes } = session;
  const date = parseDay(startsAt);
  const Place = mode === "online" ? Video : MapPin;

  return (
    <div className="flex min-w-0 flex-1 gap-3.5">
      <time
        dateTime={startsAt}
        className={cn("grid h-13 w-12 shrink-0 place-content-center rounded-xl text-center", isQuiet ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary-ink")}
      >
        <span className="font-heading text-lg leading-none font-bold">{date.getDate()}</span>
        <span className="mt-1 text-xs leading-none font-semibold">{month.format(date)}</span>
      </time>
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="flex flex-wrap items-center gap-2 font-semibold">{title} {meta}</p>
        {context ? <p className="text-muted-foreground">{context}</p> : null}
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock aria-hidden className="size-4 shrink-0" /> {formatTimeRange(startsAt, minutes)}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <Place aria-hidden className="size-4 shrink-0" /> <span className="min-w-0 break-words">{mode === "online" ? "Online" : place}</span>
          </span>
        </p>
        {notes ? <p className="break-words whitespace-pre-line">{notes}</p> : null}
      </div>
    </div>
  );
}
