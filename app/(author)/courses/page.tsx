import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { CoursesView } from "./components/courses-view";

export const metadata: Metadata = { title: "Courses" };

export default function CoursesPage() {
  return (
    <PageBody>
      <CoursesView />
    </PageBody>
  );
}
