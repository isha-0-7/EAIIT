import { Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageBody } from "@/components/layouts/page-body";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageBody>
      <Panel>
        <EmptyState
          icon={Compass}
          title="This page doesn't exist"
          description="Check the address for typing errors, or start again from your home page."
          action={<Link href="/" className={buttonVariants()}>Go to your home page</Link>}
        />
      </Panel>
    </PageBody>
  );
}
