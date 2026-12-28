import { cn } from "@/lib/utils";

/**
 * An AI spark that wears a graduation cap. The tassel ends in a node, like a
 * line on a circuit. It takes the theme's color. `app/icon.svg` is the same
 * drawing in the default theme's colors.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-9 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-highlight" />
      <path d="M16 10.5C17 17.4 19 19.6 25 20.7C19 21.8 17 24 16 29.4C15 24 13 21.8 7 20.7C13 19.6 15 17.4 16 10.5Z" className="fill-highlight-foreground" />
      {/* The outline in the background color keeps the cap apart from the spark. */}
      <path d="M16 4.8 28.4 10.6 16 16.4 3.6 10.6Z" strokeWidth="3" strokeLinejoin="round" className="fill-highlight stroke-highlight" />
      <path d="M16 4.8 28.4 10.6 16 16.4 3.6 10.6Z" strokeWidth="1" strokeLinejoin="round" className="fill-highlight-foreground stroke-highlight-foreground" />
      <path d="M27.4 11V17" strokeWidth="1.5" strokeLinecap="round" className="fill-none stroke-highlight-foreground" />
      <circle cx="27.4" cy="18.6" r="1.9" className="fill-highlight-foreground" />
    </svg>
  );
}

export const FULL_NAME = "Enterprise AI Institute";

/** Who makes the product. */
export function MadeBy({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs", className)}>
      EAIIT by <span className="font-semibold">DTskill AI</span>
    </p>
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
        {detail ? <span className="block truncate text-sm font-normal">{detail}</span> : null}
      </span>
    </span>
  );
}
