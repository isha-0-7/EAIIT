import { RequireRole } from "@/features/users/components/require-role";

import { HomeSkeleton } from "./components/home-skeleton";

export default function HomeLayout({
  children,
}: LayoutProps<"/home">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<HomeSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
