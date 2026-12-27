import { RequireRole } from "@/features/users/components/require-role";

export default function OrganizationsLayout({
  children,
}: LayoutProps<"/organizations">) {
  return <RequireRole roles={["platform_admin"]}>{children}</RequireRole>;
}
