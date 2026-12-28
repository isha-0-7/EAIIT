import { CardPageSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function CertificateTemplatesLayout({
  children,
}: LayoutProps<"/certificate-templates">) {
  return (
    <RequireRole
      roles={["tenant_admin", "manager"]}
      skeleton={<CardPageSkeleton hasSearch={false} filters={0} actions={1} cards={3} />}
    >
      {children}
    </RequireRole>
  );
}
