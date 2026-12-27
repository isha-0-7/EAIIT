import { RequireRole } from "@/features/users/components/require-role";

export default function TeamLayout({
  children,
}: LayoutProps<"/team">) {
  return <RequireRole roles={["manager"]}>{children}</RequireRole>;
}
