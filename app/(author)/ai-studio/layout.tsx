import { RequireRole } from "@/features/users/components/require-role";

export default function AiStudioLayout({
  children,
}: LayoutProps<"/ai-studio">) {
  return <RequireRole roles={["author"]}>{children}</RequireRole>;
}
