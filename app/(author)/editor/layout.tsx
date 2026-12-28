import { RequireRole } from "@/features/users/components/require-role";

import { EditorSkeleton } from "./components/editor-skeleton";

export default function EditorLayout({
  children,
}: LayoutProps<"/editor">) {
  return (
    <RequireRole
      roles={["author"]}
      skeleton={<EditorSkeleton />}
    >
      {children}
    </RequireRole>
  );
}
