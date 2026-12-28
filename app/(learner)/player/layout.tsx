import { RequireRole } from "@/features/users/components/require-role";

import { PlayerSkeleton } from "./components/player-skeleton";

export default function PlayerLayout({
  children,
}: LayoutProps<"/player">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<PlayerSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
