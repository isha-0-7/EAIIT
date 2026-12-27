import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { PlayerView } from "./components/player-view";

export const metadata: Metadata = { title: "Course player" };

export default function PlayerPage() {
  return (
    <PageBody>
      <PlayerView />
    </PageBody>
  );
}
