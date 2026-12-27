import { RequireRole } from "@/features/users/components/require-role";

export default function CatalogLayout({
  children,
}: LayoutProps<"/catalog">) {
  return <RequireRole roles={["learner"]}>{children}</RequireRole>;
}
