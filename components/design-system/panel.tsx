import { cn } from "@/lib/utils";

interface PanelProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  /** Removes the inner padding, for tables and lists that reach the edges. */
  flush?: boolean;
}

/** The standard raised surface. Every theme restyles it through tokens. */
export function Panel({
  title,
  description,
  action,
  flush = false,
  className,
  children,
  ...props
}: PanelProps) {
  return (
    <section
      data-slot="panel"
      className={cn("surface min-w-0 rounded-xl", className)}
      {...props}
    >
      {title || action ? (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 sm:px-5 sm:pt-4">
          <div className="min-w-0 space-y-1">
            {title ? (
              <h2 className="text-base leading-snug font-semibold">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className={flush ? "pt-3" : "p-4 sm:px-5"}>{children}</div>
    </section>
  );
}
