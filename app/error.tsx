"use client";

import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { ErrorState } from "@/components/feedback/error-state";
import { PageBody } from "@/components/layouts/page-body";
import { buttonVariants } from "@/components/ui/button";

/** Shown when a page stops working, instead of a blank screen. */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <PageBody>
      <Panel>
        <ErrorState error={error} onRetry={retry} action={<Link href="/" className={buttonVariants()}>Go to your home page</Link>} />
      </Panel>
    </PageBody>
  );
}
