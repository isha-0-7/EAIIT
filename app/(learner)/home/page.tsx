import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { HomeView } from "./components/home-view";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <PageBody>
      <HomeView />
    </PageBody>
  );
}
