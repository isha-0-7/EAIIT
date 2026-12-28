"use client";

import { ChevronsUpDown, LogOut } from "lucide-react";

import { UserAvatar } from "@/components/data-display/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";

import { useSignOut } from "../mutations";

interface UserMenuProps {
  session: Session;
  /** The sidebar has the menu on large screens, and the header on small ones. */
  placement: "header" | "sidebar";
}

export function UserMenu({ session, placement }: UserMenuProps) {
  const signOut = useSignOut();
  const role = session.roles[0];

  return (
    <DropdownMenu>
      {placement === "header" ? (
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Your account" className="lg:hidden" />}>
          <UserAvatar name={session.name} src={session.avatarUrl} />
        </DropdownMenuTrigger>
      ) : (
        <DropdownMenuTrigger
          aria-label="Your account"
          className="flex w-full items-center gap-2.5 rounded-lg border border-transparent bg-sidebar-accent p-2 pr-3 text-left text-sidebar-foreground outline-none transition-colors group-data-collapsed/sidebar:justify-center group-data-collapsed/sidebar:p-1 hover:border-highlight focus-visible:ring-2 focus-visible:ring-sidebar-primary aria-expanded:border-highlight"
        >
          <UserAvatar name={session.name} src={session.avatarUrl} className="size-8" />
          <span className="min-w-0 flex-1 leading-tight group-data-collapsed/sidebar:hidden">
            <span className="block truncate text-base font-semibold">{session.name}</span>
            <span className="block truncate text-sm">{role ? ROLE_LABELS[role] : null}</span>
          </span>
          <ChevronsUpDown aria-hidden className="size-4 shrink-0 group-data-collapsed/sidebar:hidden" />
        </DropdownMenuTrigger>
      )}
      <DropdownMenuContent side={placement === "header" ? "bottom" : "top"} align={placement === "header" ? "end" : "start"} className={placement === "header" ? "w-56" : "w-(--anchor-width) min-w-52"}>
        <div className="px-2.5 py-2">
          <p className="font-semibold">{session.name}</p>
          <p className="truncate text-xs text-muted-foreground">{session.email}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {role ? ROLE_LABELS[role] : null}
            {session.orgName ? ` at ${session.orgName}` : null}
          </p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="h-10 justify-center bg-button font-semibold text-button-foreground focus:bg-button-hover focus:text-button-foreground not-data-[variant=destructive]:focus:**:text-button-foreground"
          onClick={() => signOut.mutate()}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
