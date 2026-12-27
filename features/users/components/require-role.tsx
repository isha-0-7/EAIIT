"use client";

import { ShieldX } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { CardGridSkeleton } from "@/components/feedback/query-view";
import { PageBody } from "@/components/layouts/page-body";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { hasAnyRole, ROLE_HOME, type Role } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";

import { reportDeniedPage } from "../api";
import { useSession } from "../queries";

interface RequireRoleProps {
  roles: readonly Role[];
  children: React.ReactNode;
}

/**
 * Shows a page only to the roles that may open it. This keeps the interface
 * tidy; the backend still checks every request.
 */
export function RequireRole({ roles, children }: RequireRoleProps) {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isSignedOut = session.data === null;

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
  if (!session.data) return <PageSkeleton />;
  if (!hasAnyRole(session.data, roles)) return <NoAccess session={session.data} path={pathname} />;

  return <Suspense fallback={<PageSkeleton />}>{children}</Suspense>;
}

function PageSkeleton() {
  return (
    <PageBody>
      <div role="status" aria-label="Loading page" className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-5 w-80 max-w-full" />
        </div>
        <CardGridSkeleton />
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
