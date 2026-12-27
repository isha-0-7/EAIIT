import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { PeopleView } from "./components/people-view";

export const metadata: Metadata = { title: "People" };

export default function AdminPeoplePage() {
  return (
    <PageBody>
      <PeopleView />
    </PageBody>
  );
}
