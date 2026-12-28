import { FormPanelSkeleton, SplitSkeleton } from "@/components/feedback/page-skeletons";
import { RequireRole } from "@/features/users/components/require-role";

export default function AiStudioLayout({
  children,
}: LayoutProps<"/ai-studio">) {
  return (
    <RequireRole
      roles={["author"]}
      skeleton={<SplitSkeleton className="xl:grid-cols-[minmax(0,1fr)_22rem]" main={<FormPanelSkeleton fields={5} />} />}
      detail={{ param: "job", skeleton: <FormPanelSkeleton /> }}
    >
      {children}
    </RequireRole>
  );
}
