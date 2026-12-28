import { Award, BookOpen, CircleCheck, MessageCircleReply, type LucideIcon } from "lucide-react";

import { BrandMark } from "@/components/design-system/brand-mark";
import { cn } from "@/lib/utils";

/** What a learner does here, around the mark. The lines in the picture end behind these cards. */
const STEPS: readonly { icon: LucideIcon; title: string; detail: string; className: string }[] = [
  { icon: BookOpen, title: "Take a lesson", detail: "At your own pace", className: "top-0 left-0" },
  { icon: MessageCircleReply, title: "Ask your manager", detail: "About any course", className: "top-[12%] right-0" },
  { icon: CircleCheck, title: "Pass the quiz", detail: "See your score at once", className: "bottom-[12%] left-0" },
  { icon: Award, title: "Earn a certificate", detail: "Anyone can verify it", className: "right-0 bottom-0" },
];

/** The picture beside the sign-in form: what EAIIT stands for, and what waits behind the form. */
export function InstitutePanel() {
  return (
    <aside
      aria-label="About EAIIT"
      className="on-frame relative hidden flex-col justify-center overflow-hidden bg-frame p-12 lg:my-2.5 lg:mr-2.5 lg:flex lg:rounded-2xl"
    >
      <div className="mx-auto w-full max-w-xl">
        <div aria-hidden className="relative h-80">
          <Network />
          <BrandMark className="absolute top-1/2 left-1/2 size-28 -translate-1/2 drop-shadow-[0_16px_32px_rgb(0_0_0/45%)]" />
          {STEPS.map(({ icon: Icon, title, detail, className }) => (
            <div key={title} className={cn("absolute flex w-56 items-center gap-3 rounded-xl border border-sidebar-border bg-frame-card p-3 shadow-lg", className)}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-highlight text-highlight-foreground">
                <Icon className="size-4.5" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block font-semibold">{title}</span>
                <span className="block text-xs">{detail}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-14 font-heading text-5xl leading-[1.05] font-bold tracking-tight">
          <span className="sr-only">Enterprise AI Institute</span>
          {/* The letters that make up the short name have the theme's color. */}
          <span aria-hidden>
            <Letter>E</Letter>nterprise <Letter>AI</Letter>
            <br />
            <Letter>I</Letter>ns<Letter>t</Letter>itute
          </span>
        </p>
        <p className="mt-4 max-w-md text-lg">Your place to learn at work: short lessons, quick quizzes, and certificates that prove what you know.</p>
      </div>
    </aside>
  );
}

function Letter({ children }: { children: string }) {
  return <span className="text-highlight">{children}</span>;
}

/** A small neural network that joins the mark to the cards. */
function Network() {
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="none" className="absolute inset-0 size-full text-highlight">
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.55">
        <path d="M280 160 190 90 110 36M280 160 372 104 450 72M280 160 188 214 110 248M280 160 368 228 450 284" />
        <path strokeOpacity="0.25" d="M190 90 372 104 368 228 188 214ZM190 90 280 24 372 104M188 214 280 298 368 228M190 90 60 160 188 214M372 104 502 178 368 228" />
      </g>
      <g fill="currentColor">
        {NODES.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
    </svg>
  );
}

const NODES = [
  [190, 90, 5],
  [372, 104, 5],
  [188, 214, 5],
  [368, 228, 5],
  [280, 24, 4],
  [280, 298, 4],
  [60, 160, 4],
  [502, 178, 4],
] as const;
