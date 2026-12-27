import { RequireRole } from "@/features/users/components/require-role";

export default function SettingsLayout({
  children,
}: LayoutProps<"/settings">) {
  return <RequireRole roles={["platform_admin"]}>{children}</RequireRole>;
}
