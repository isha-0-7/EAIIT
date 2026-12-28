import { FileText } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/design-system/brand-mark";
import { LessonTrack } from "@/components/design-system/lesson-track";
import { ThemeSwitcher } from "@/components/navigation/theme-switcher";

interface AuthLayoutProps {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex min-w-0 flex-col px-5 py-5 sm:px-10">
        <header className="flex items-center justify-between">
          <Link href="/sign-in" aria-label="EAIIT sign-in" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <Brand />
          </Link>
          <ThemeSwitcher />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-[0.9375rem] text-muted-foreground">{description}</p>
          {children}
        </main>
        {footer ? <footer className="mx-auto w-full max-w-md text-sm text-muted-foreground">{footer}</footer> : null}
      </div>
      <DocumentToCourse />
    </div>
  );
}

const SOURCE_LINES = [
  { width: "46%", module: 1 },
  { width: "92%", module: 1 },
  { width: "84%", module: 1 },
  { width: "38%", module: 2 },
  { width: "95%", module: 2 },
  { width: "88%", module: 2 },
  { width: "71%", module: 2 },
  { width: "42%", module: 3 },
  { width: "90%", module: 3 },
] as const;

const COURSE = [
  { title: "Why it matters", lessons: 2, tone: "bg-chart-1" },
  { title: "Know your customer", lessons: 3, tone: "bg-chart-2" },
  { title: "Spot it and report it", lessons: 2, tone: "bg-[color-mix(in_oklab,var(--chart-1)_45%,white)]" },
] as const;

/** What the product does, in one picture: a policy becomes a course. */
function DocumentToCourse() {
  return (
    <aside
      aria-hidden
      className="relative hidden items-center justify-center overflow-hidden bg-highlight p-12 text-highlight-foreground lg:my-2.5 lg:mr-2.5 lg:flex lg:rounded-2xl"
    >
      <div className="w-full max-w-lg">
        <div className="grid grid-cols-[1fr_1.15fr] items-center gap-10">
          <div className="-rotate-3 rounded-xl bg-white p-5 shadow-[0_18px_40px_-18px_rgb(53_33_95/45%)]">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#1d1829]">
              <FileText className="size-4 text-[#1d1829]" /> AML policy.pdf
            </p>
            <div className="mt-4 space-y-2">
              {SOURCE_LINES.map(({ width, module }, i) => (
                <span
                  key={i}
                  className={`block h-2.5 rounded-sm ${module === 1 ? "bg-chart-1" : module === 2 ? "bg-chart-2" : "bg-[color-mix(in_oklab,var(--chart-1)_45%,white)]"} ${i > 0 && SOURCE_LINES[i - 1]?.module !== module ? "mt-4!" : ""}`}
                  style={{ width }}
                />
              ))}
            </div>
          </div>
          <ol className="space-y-3">
            {COURSE.map(({ title, lessons, tone }) => (
              <li key={title} className="rounded-xl bg-[#1d1829] p-3.5 text-white">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <span className={`size-2 rounded-full ${tone}`} /> {title}
                </p>
                <div className="mt-2.5 flex gap-1">
                  {Array.from({ length: lessons }, (_, i) => (
                    <span key={i} className="h-6 flex-1 rounded-md bg-white/10" />
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <LessonTrack modules={[2, 3, 2]} completed={5} size="md" className="mt-12 [&_.bg-primary-strong]:bg-highlight-foreground [&_.bg-track]:bg-highlight-foreground/25" />
        <p className="mt-6 font-heading text-4xl leading-tight font-semibold tracking-tight text-balance">
          Your approved documents become courses that people finish.
        </p>
        <p className="mt-3 max-w-md">
          AI writes the first draft. Your reviewers decide what learners see.
        </p>
      </div>
    </aside>
  );
}
