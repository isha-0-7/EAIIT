import { RequireRole } from "@/features/users/components/require-role";

export default function AdminSettingsLayout({
  children,
}: LayoutProps<"/admin/settings">) {
  return <RequireRole roles={["tenant_admin"]}>{children}</RequireRole>;
}
