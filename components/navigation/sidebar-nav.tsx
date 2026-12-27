"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { groupItems, isActiveItem, type NavItem } from "./nav-types";

interface SidebarNavProps {
  items: readonly NavItem[];
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNav({ items, isCollapsed = false, onNavigate }: SidebarNavProps) {
  const id = useId();

  return (
    <nav aria-label="Main" className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {groupItems(items).map(({ name, items: members }, i) => (
        <div key={name ?? i} className={cn(isCollapsed && i > 0 && "border-t border-sidebar-border pt-5")}>
          {name ? (
            <p id={`${id}-${i}`} className={cn("px-2 pb-1.5 text-xs font-medium text-sidebar-muted", isCollapsed && "sr-only")}>
              {name}
            </p>
          ) : null}
          <ul aria-labelledby={name ? `${id}-${i}` : undefined} className="space-y-1">
            {members.map((item) => (
              <li key={item.href}>
                <SidebarLink item={item} isCollapsed={isCollapsed} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

interface SidebarLinkProps {
  item: NavItem;
  isCollapsed: boolean;
  onNavigate: (() => void) | undefined;
}

function SidebarLink({ item, isCollapsed, onNavigate }: SidebarLinkProps) {
  const { label, href, icon: Icon } = item;
  const isActive = isActiveItem(usePathname(), item);
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group flex h-10 items-center gap-2.5 rounded-lg px-1.5 text-sm font-medium text-sidebar-muted outline-none transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-primary",
        isActive && "bg-sidebar-accent text-sidebar-foreground",
        isCollapsed && "mx-auto w-10 justify-center px-0",
      )}
    >
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-md transition-colors",
          isActive ? "bg-primary text-primary-foreground inset-shadow-2xs inset-shadow-white/35" : "group-hover:text-sidebar-primary",
        )}
      >
        <Icon aria-hidden className="size-4" />
      </span>
      <span className={isCollapsed ? "sr-only" : "truncate"}>{label}</span>
    </Link>
  );

  if (!isCollapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
