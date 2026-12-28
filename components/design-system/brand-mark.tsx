import { cn } from "@/lib/utils";

/**
 * An open book with an AI spark above it. It takes the theme's color.
 * `app/icon.svg` is the same drawing in yellow.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="32" height="32" rx="10" className="fill-highlight" />
      <path d="M15.2 15.6C12.7 13.9 9.7 13.3 6.7 13.4A1.2 1.2 0 0 0 5.5 14.6V23A1.2 1.2 0 0 0 6.7 24.2C9.8 24.1 12.7 24.8 15.2 26.5Z" className="fill-highlight-foreground" />
      <path d="M16.8 15.6C19.3 13.9 22.3 13.3 25.3 13.4A1.2 1.2 0 0 1 26.5 14.6V23A1.2 1.2 0 0 1 25.3 24.2C22.2 24.1 19.3 24.8 16.8 26.5Z" className="fill-highlight-foreground" />
      <path d="M16 3.2C16.6 6.5 17.7 7.6 21 8.2C17.7 8.8 16.6 9.9 16 13.2C15.4 9.9 14.3 8.8 11 8.2C14.3 7.6 15.4 6.5 16 3.2Z" className="fill-highlight-foreground" />
    </svg>
  );
}

interface BrandProps {
  className?: string;
  /** Shown under the name in the sidebar, such as the customer's name. */
  detail?: string | undefined;
}

export function Brand({ className, detail }: BrandProps) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <BrandMark />
      <span className="min-w-0">
        <span className={cn("block font-heading font-bold tracking-tight", detail ? "text-xl leading-6" : "text-xl")}>EAIIT</span>
        {detail ? <span className="block truncate text-sm font-normal text-sidebar-muted">{detail}</span> : null}
      </span>
    </span>
  );
}
