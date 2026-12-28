import { RequireRole } from "@/features/users/components/require-role";

export default function QueriesLayout({
  children,
}: LayoutProps<"/queries">) {
  return <RequireRole roles={["manager"]}>{children}</RequireRole>;
}
