import { RequireRole } from "@/features/users/components/require-role";

export default function ReviewLayout({
  children,
}: LayoutProps<"/review">) {
  return <RequireRole roles={["reviewer"]}>{children}</RequireRole>;
}
