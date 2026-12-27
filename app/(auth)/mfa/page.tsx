import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { CodeForm } from "./components/code-form";

export const metadata: Metadata = { title: "Verify it's you" };

export default function MfaPage() {
  return (
    <AuthLayout title="Verify it's you" description="Enter the 6-digit code from your authenticator app.">
      <Suspense>
        <CodeForm />
      </Suspense>
    </AuthLayout>
  );
}
