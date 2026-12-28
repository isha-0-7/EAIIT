import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function QueriesLayout({
  children,
}: LayoutProps<"/queries">) {
  return (
    <RequireRole
      roles={["manager"]}
      skeleton={<TablePageSkeleton filters={2} />}
    >
      {children}
    </RequireRole>
  );
}
