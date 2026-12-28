"use client";

import { GraduationCap } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { buttonVariants } from "@/components/ui/button";
import { useUrlState } from "@/lib/utils/use-url-state";

import { usePlayer } from "../data/queries";
import { Player } from "./player";
import { PlayerSkeleton } from "./player-skeleton";

export function PlayerView() {
  const id = useUrlState().get("assignment");

  return id ? <LoadedPlayer key={id} id={id} /> : <NoCourse />;
}

function LoadedPlayer({ id }: { id: string }) {
  return <QueryView query={usePlayer(id)} skeleton={<PlayerSkeleton />}>{(data) => <Player data={data} />}</QueryView>;
}

function NoCourse() {
  return (
    <Panel>
      <EmptyState
        icon={GraduationCap}
        title="Choose a course to open"
        action={<Link href="/my-learning" className={buttonVariants()}>Go to my learning</Link>}
      />
    </Panel>
  );
}
