import { RequireRole } from "@/features/users/components/require-role";

export default function AdminOverviewLayout({
  children,
}: LayoutProps<"/admin/overview">) {
  return <RequireRole roles={["platform_admin", "tenant_admin"]}>{children}</RequireRole>;
}
