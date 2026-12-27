import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { StudioView } from "./components/studio-view";

export const metadata: Metadata = { title: "AI Studio" };

export default function AiStudioPage() {
  return (
    <PageBody>
      <StudioView />
    </PageBody>
  );
}
