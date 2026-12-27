"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { AppShell } from "@/components/layouts/app-shell";
import { CommandMenu } from "@/components/navigation/command-menu";
import type { NavItem } from "@/components/navigation/nav-types";
import { ThemeSwitcher } from "@/components/navigation/theme-switcher";
import { NotificationCenter } from "@/features/notifications/components/notification-center";
import { ROLE_HOME } from "@/lib/auth/role-guards";

import { ROLE_NAVIGATION } from "../navigation";
import { useSession } from "../queries";
import { DemoTools } from "./demo-tools";
import { UserMenu } from "./user-menu";

const PATHS_WITHOUT_SHELL = ["/", "/sign-in", "/set-password", "/mfa"];
const NO_ITEMS: readonly NavItem[] = [];

/** Wraps every signed-in page in the shell, with navigation for the role. */
export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isVerifying = useSearchParams().has("verify") && pathname === "/certificates";
  const { data: session } = useSession();

  if (PATHS_WITHOUT_SHELL.includes(pathname) || isVerifying) return children;

  const role = session?.roles[0];
  const items = role ? ROLE_NAVIGATION[role] : NO_ITEMS;

  return (
    <AppShell
      items={items}
      homeHref={role ? ROLE_HOME[role] : "/"}
      brandDetail={session ? (session.orgName ?? "Platform administration") : undefined}
      footer={session ? <UserMenu session={session} placement="sidebar" /> : null}
      headerEnd={
        session ? (
          <>
            <CommandMenu items={items} />
            <DemoTools />
            <ThemeSwitcher />
            <NotificationCenter />
            <UserMenu session={session} placement="header" />
          </>
        ) : (
          <ThemeSwitcher />
        )
      }
    >
      {children}
    </AppShell>
  );
}
