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
    <nav aria-label="Main" className="scrollbar-none min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-3">
      {groupItems(items).map(({ name, items: members }, i) => (
        <div key={name ?? i} className={cn(isCollapsed && i > 0 && "border-t border-sidebar-border pt-5")}>
          {name ? (
            <p id={`${id}-${i}`} className={cn("px-3 pb-1.5 text-sm font-medium text-sidebar-muted", isCollapsed && "sr-only")}>
              {name}
            </p>
          ) : null}
          <ul aria-labelledby={name ? `${id}-${i}` : undefined} className="space-y-1.5">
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
  const { label, href, icon: Icon, waiting } = item;
  const isActive = isActiveItem(usePathname(), item);
  const link = (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-11 items-center gap-3 rounded-lg px-3 text-base font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-primary",
        isActive
          ? "glass-active font-semibold text-sidebar-active-foreground"
          : "border border-transparent text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground",
        isCollapsed && "justify-center px-0",
      )}
    >
      <span className="relative shrink-0">
        <Icon aria-hidden className="size-5" />
        {isCollapsed && waiting ? (
          <span aria-hidden className={cn("absolute -top-1 -right-1.5 size-2 rounded-full", isActive ? "bg-sidebar-active-foreground" : "bg-highlight")} />
        ) : null}
      </span>
      <span className={isCollapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{label}</span>
      {waiting ? (
        <span
          className={cn(
            "min-w-6 rounded-full px-1.5 py-0.5 text-center text-xs font-semibold tabular-nums",
            isActive ? "bg-sidebar-active-foreground text-sidebar-active" : "bg-sidebar-border text-sidebar-foreground",
            isCollapsed && "sr-only",
          )}
        >
          {waiting.count}
          <span className="sr-only"> {waiting.label}</span>
        </span>
      ) : null}
    </Link>
  );

  if (!isCollapsed) return link;

  return (
    <Tooltip>
      <TooltipTrigger render={link} />
      <TooltipContent side="right">
        {label}
        {waiting ? `, ${waiting.count} ${waiting.label}` : null}
      </TooltipContent>
    </Tooltip>
  );
}
