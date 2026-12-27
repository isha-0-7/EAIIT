import { RequireRole } from "@/features/users/components/require-role";

export default function AdminAnalyticsLayout({
  children,
}: LayoutProps<"/admin/analytics">) {
  return <RequireRole roles={["tenant_admin"]}>{children}</RequireRole>;
}
