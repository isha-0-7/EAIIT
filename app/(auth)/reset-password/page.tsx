import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { ResetPasswordForm } from "./components/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Choose a new password" description="Your old password stops working as soon as you save.">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
