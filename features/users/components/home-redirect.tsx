"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { BrandMark } from "@/components/design-system/brand-mark";
import { ErrorState } from "@/components/feedback/error-state";
import { ROLE_HOME } from "@/lib/auth/role-guards";

import { useSession } from "../queries";

/** Sends people from `/` to the page they work in. */
export function HomeRedirect() {
  const { data, error, refetch } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (data === undefined) return;
    const role = data?.roles[0];
    router.replace(role ? ROLE_HOME[role] : "/sign-in");
  }, [data, router]);

  return (
    <main className="grid min-h-dvh place-items-center">
      <h1 className="sr-only">EAIIT</h1>
      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : <BrandMark className="size-28 animate-pulse sm:size-36" />}
    </main>
  );
}
