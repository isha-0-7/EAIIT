import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { ReviewView } from "./components/review-view";

export const metadata: Metadata = { title: "Review queue" };

export default function ReviewPage() {
  return (
    <PageBody>
      <ReviewView />
    </PageBody>
  );
}
