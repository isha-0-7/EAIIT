import { RequireRole } from "@/features/users/components/require-role";

export default function EditorLayout({
  children,
}: LayoutProps<"/editor">) {
  return <RequireRole roles={["author"]}>{children}</RequireRole>;
}
