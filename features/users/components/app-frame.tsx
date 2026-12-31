"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useState } from "react";

import { AppShell } from "@/components/layouts/app-shell";
import { CommandMenu } from "@/components/navigation/command-menu";
import { ThemeSwitcher } from "@/components/navigation/theme-switcher";
import { NotificationCenter } from "@/features/notifications/components/notification-center";
import { ROLE_HOME } from "@/lib/auth/role-guards";

import { useSession } from "../queries";
import { getSettingsItem } from "../navigation";
import { useNavigation } from "../use-navigation";
import { DemoTools } from "./demo-tools";
import { UserMenu } from "./user-menu";

const PATHS_WITHOUT_SHELL = ["/", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/set-password", "/mfa"];

/** Wraps every signed-in page in the shell, with navigation for the role. */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const [isVerifying, setIsVerifying] = useState(false);

  return (
    <>
      {/* Only this waits for the URL, so the page itself is there from the start. */}
      <Suspense fallback={null}>
        <VerifyWatcher onChange={setIsVerifying} />
      </Suspense>
      <Frame isVerifying={isVerifying}>{children}</Frame>
    </>
  );
}

/** Anyone can check a certificate, so that view has no shell around it. */
function VerifyWatcher({ onChange }: { onChange: (isVerifying: boolean) => void }) {
  const isVerifying = useSearchParams().has("verify");
  useLayoutEffect(() => onChange(isVerifying), [isVerifying, onChange]);

  return null;
}

function Frame({ isVerifying, children }: { isVerifying: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.roles[0];
  const items = useNavigation(role);
  const settings = role && getSettingsItem(role);

  if (PATHS_WITHOUT_SHELL.includes(pathname) || (isVerifying && pathname === "/certificates")) return children;

  return (
    <AppShell
      items={items}
      pinnedItem={settings}
      homeHref={role ? ROLE_HOME[role] : "/"}
      brandDetail={session ? (session.orgName ?? "Platform administration") : undefined}
      footer={session ? <UserMenu session={session} placement="sidebar" /> : null}
      headerEnd={
        session ? (
          <>
            <CommandMenu items={settings ? [...items, settings] : items} />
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
      {/* Views that keep filters in the URL wait here. */}
      <Suspense fallback={null}>{children}</Suspense>
    </AppShell>
  );
}
