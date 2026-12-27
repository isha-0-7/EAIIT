import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { AcceptInvite } from "./components/accept-invite";

export const metadata: Metadata = { title: "Set your password" };

export default function SetPasswordPage() {
  return (
    <AuthLayout title="Set your password" description="This finishes your invitation. You'll verify it's you next.">
      <Suspense>
        <AcceptInvite />
      </Suspense>
    </AuthLayout>
  );
}
