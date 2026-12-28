import { TablePageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

import { OrganizationSkeleton } from "./components/organization-skeleton";

export default function OrganizationsLayout({
  children,
}: LayoutProps<"/organizations">) {
  return (
    <RequireRole
      roles={["platform_admin"]}
      skeleton={<TablePageSkeleton filters={1} actions={1} />}
      detail={{ param: "org", skeleton: <OrganizationSkeleton /> }}
    >
      {children}
    </RequireRole>
  );
}
