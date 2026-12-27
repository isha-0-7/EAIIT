import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { EditorView } from "./components/editor-view";

export const metadata: Metadata = { title: "Course editor" };

export default function EditorPage() {
  return (
    <PageBody>
      <EditorView />
    </PageBody>
  );
}
