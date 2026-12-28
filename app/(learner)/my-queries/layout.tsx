import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function MyQueriesLayout({
  children,
}: LayoutProps<"/my-queries">) {
  return (
    <RequireRole
      roles={["learner"]}
      skeleton={<TablePageSkeleton filters={2} actions={1} />}
    >
      {children}
    </RequireRole>
  );
}
