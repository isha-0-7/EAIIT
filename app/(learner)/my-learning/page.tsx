import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { MyLearningView } from "./components/my-learning-view";

export const metadata: Metadata = { title: "My learning" };

export default function MyLearningPage() {
  return (
    <PageBody>
      <MyLearningView />
    </PageBody>
  );
}
