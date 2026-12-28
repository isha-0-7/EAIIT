import type { ReactNode } from "react";

/** The column layout that every page of cards shares: four in a row on a desktop. */
export const CARD_GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className={CARD_GRID}>{children}</ul>;
}
