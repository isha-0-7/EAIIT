import type { ThemeName } from "@/lib/constants/themes";
import { cn } from "@/lib/utils";

/** A small picture of the app in one theme. `data-theme` gives it that theme's colors. */
export function ThemePreview({ theme, className }: { theme: ThemeName; className?: string }) {
  return (
    <span
      aria-hidden
      data-theme={theme}
      className={cn("flex h-14 w-full overflow-hidden rounded-lg bg-frame p-0.75", className)}
    >
      <span className="on-frame flex w-1/3 flex-col gap-1 p-1">
        <span className="size-1.5 rounded-xs bg-highlight" />
        <span className="mt-0.5 h-0.75 w-3/4 rounded-full bg-sidebar-muted" />
        <span className="h-1.5 w-full rounded-xs bg-sidebar-active" />
        <span className="h-0.75 w-2/3 rounded-full bg-sidebar-muted" />
      </span>
      <span className="flex flex-1 flex-col gap-1 rounded-md border border-(--page-edge) bg-background p-1">
        <span className="h-0.75 w-1/2 rounded-full bg-foreground" />
        <span className="flex flex-1 items-end gap-0.75 rounded-sm border bg-card px-1 pt-1">
          <span className="h-1/2 flex-1 rounded-t-xs bg-chart-1" />
          <span className="h-full flex-1 rounded-t-xs bg-chart-1" />
          <span className="h-3/4 flex-1 rounded-t-xs bg-chart-2" />
        </span>
        <span className="h-1.5 w-1/2 self-end rounded-xs bg-button" />
      </span>
    </span>
  );
}
