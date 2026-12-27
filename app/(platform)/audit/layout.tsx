import { RequireRole } from "@/features/users/components/require-role";

export default function AuditLayout({
  children,
}: LayoutProps<"/audit">) {
  return <RequireRole roles={["platform_admin", "tenant_admin"]}>{children}</RequireRole>;
}
