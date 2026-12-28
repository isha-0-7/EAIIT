"use client";

import { ShieldX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useSyncExternalStore } from "react";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageBody } from "@/components/layouts/page-body";
import { buttonVariants } from "@/components/ui/button";
import { hasAnyRole, ROLE_HOME, type Role } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";

import { reportDeniedPage } from "../api";
import { useSession } from "../queries";

interface RequireRoleProps {
  roles: readonly Role[];
  /** The page's layout, shown until the session and the page are ready. */
  skeleton: React.ReactNode;
  /** The layout to show instead when the address has this parameter, such as `?course=`. */
  detail?: { param: string; skeleton: React.ReactNode };
  children: React.ReactNode;
}

/**
 * Shows a page only to the roles that may open it. This keeps the interface
 * tidy; the backend still checks every request.
 */
export function RequireRole({ roles, skeleton, detail, children }: RequireRoleProps) {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isSignedOut = session.data === null;
  const isDetail = useHasParam(detail?.param);
  const loading = <PageSkeleton>{isDetail && detail ? detail.skeleton : skeleton}</PageSkeleton>;

  useEffect(() => {
    if (!isSignedOut) return;
    const next = `${pathname}${window.location.search}`;
    router.replace(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [isSignedOut, pathname, router]);

  if (session.isError) {
    return (
      <PageBody>
        <Panel>
          <ErrorState error={session.error} onRetry={() => void session.refetch()} />
        </Panel>
      </PageBody>
    );
  }
  if (!session.data) return loading;
  if (!hasAnyRole(session.data, roles)) return <NoAccess session={session.data} path={pathname} />;

  return <Suspense fallback={loading}>{children}</Suspense>;
}

const subscribeToNothing = () => () => undefined;

/** Reads the address itself, because `useSearchParams` would suspend the skeleton too. */
function useHasParam(name: string | undefined) {
  return useSyncExternalStore(
    subscribeToNothing,
    () => name !== undefined && new URLSearchParams(window.location.search).has(name),
    () => false,
  );
}

function PageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <PageBody>
      <div role="status" aria-label="Loading page" className="space-y-5">
        {children}
      </div>
    </PageBody>
  );
}

function NoAccess({ session, path }: { session: Session; path: string }) {
  const reported = useRef("");
  const role = session.roles[0];

  useEffect(() => {
    if (reported.current === path) return;
    reported.current = path;
    // The page stays blocked whether or not the report reaches the server.
    reportDeniedPage(path).catch(() => undefined);
  }, [path]);

  return (
    <PageBody>
      <Panel>
        <EmptyState
          icon={ShieldX}
          title="You don't have access to this page"
          description="Your role doesn't include it. If you need it for your work, ask your administrator."
          action={
            role ? (
              <Link href={ROLE_HOME[role]} className={buttonVariants()}>
                Go to your home page
              </Link>
            ) : null
          }
        />
      </Panel>
    </PageBody>
  );
}
