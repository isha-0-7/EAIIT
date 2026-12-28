"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { isActiveItem, type NavItem } from "./nav-types";

const MAX_TABS = 5;

interface TabBarProps {
  items: readonly NavItem[];
  onOpenMenu: () => void;
}

/** Bottom navigation for phones, within reach of the thumb. */
export function TabBar({ items, onOpenMenu }: TabBarProps) {
  const pathname = usePathname();
  const hasMore = items.length > MAX_TABS;
  const tabs = hasMore ? items.slice(0, MAX_TABS - 1) : items;
  const tabClass =
    "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.6875rem] font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex gap-1 border-t bg-(--header) px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
    >
      {tabs.map((item) => {
        const { label, shortLabel, href, icon: Icon } = item;
        const isActive = isActiveItem(pathname, item);

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(tabClass, isActive && "font-semibold text-foreground")}
          >
            <span className={cn("grid h-7 w-12 place-items-center rounded-full", isActive && "bg-highlight text-highlight-foreground")}>
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="max-w-full truncate px-0.5">{shortLabel ?? label}</span>
          </Link>
        );
      })}
      {hasMore ? (
        <button type="button" onClick={onOpenMenu} className={tabClass}>
          <span className="grid h-7 w-12 place-items-center">
            <Menu aria-hidden className="size-5" />
          </span>
          More
        </button>
      ) : null}
    </nav>
  );
}
