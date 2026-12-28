import { CardPageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function CatalogLayout({
  children,
}: LayoutProps<"/catalog">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<CardPageSkeleton filters={1} />}
    >
      {children}
    </RequireRole>
  );
}
