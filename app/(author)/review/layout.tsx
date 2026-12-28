import { RequireRole } from "@/features/users/components/require-role";

import { CourseReviewSkeleton, ReviewQueueSkeleton } from "./components/review-skeleton";

export default function ReviewLayout({
  children,
}: LayoutProps<"/review">) {
  return (
    <RequireRole
      roles={["reviewer"]}
      skeleton={<ReviewQueueSkeleton />}
      detail={{ param: "course", skeleton: <CourseReviewSkeleton /> }}
    >
      {children}
    </RequireRole>
  );
}
