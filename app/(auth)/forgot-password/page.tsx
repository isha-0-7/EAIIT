import type { Metadata } from "next";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { ForgotPasswordForm } from "./components/forgot-password-form";

export const metadata: Metadata = { title: "Forgot your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout title="Forgot your password?" description="Enter your work email, and we'll send you a link to choose a new one.">
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
