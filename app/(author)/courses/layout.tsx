import { RequireRole } from "@/features/users/components/require-role";

import { CourseDetailsSkeleton, CourseListSkeleton } from "./components/courses-skeleton";

export default function CoursesLayout({
  children,
}: LayoutProps<"/courses">) {
  return (
    <RequireRole
      roles={["author", "reviewer"]}
      skeleton={<CourseListSkeleton />}
      detail={{ param: "course", skeleton: <CourseDetailsSkeleton /> }}
    >
      {children}
    </RequireRole>
  );
}
