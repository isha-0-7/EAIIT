import { RequireRole } from "@/features/users/components/require-role";

export default function CoursesLayout({
  children,
}: LayoutProps<"/courses">) {
  return <RequireRole roles={["author", "reviewer"]}>{children}</RequireRole>;
}
