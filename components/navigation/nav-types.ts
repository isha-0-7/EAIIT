import type { LucideIcon } from "lucide-react";

export interface NavItem {
  label: string;
  /** Short name for the mobile tab bar. */
  shortLabel?: string;
  href: string;
  icon: LucideIcon;
  /** Heading that this item sits under in the sidebar. */
  group?: string;
  /** Other pages that belong to this item, such as an editor opened from a list. */
  related?: readonly string[];
  /** How many things are waiting there, such as 3 “to grade”. */
  waiting?: { count: number; label: string } | undefined;
}

export function isActiveItem(pathname: string, { href, related = [] }: NavItem): boolean {
  return [href, ...related].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

interface NavGroup {
  name: string | undefined;
  items: NavItem[];
}

/** Puts neighbors with the same `group` together, in their original order. */
export function groupItems(items: readonly NavItem[]): NavGroup[] {
  const groups: NavGroup[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (last && last.name === item.group) last.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }

  return groups;
}
