import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { SignInForm } from "./components/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthLayout
      title="Sign in"
      description="Use the email address your organization invited."
      footer={
        <Link href="/certificates?verify" className="font-medium text-primary-ink underline underline-offset-4">
          Verify a certificate
        </Link>
      }
    >
      <Suspense>
        <SignInForm />
      </Suspense>
    </AuthLayout>
  );
}
