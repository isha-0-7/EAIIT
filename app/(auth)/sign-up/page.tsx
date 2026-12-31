import type { Metadata } from "next";

import { AuthLayout } from "@/components/layouts/auth-layout";

import { SignUpView } from "./components/sign-up-view";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <AuthLayout title="Create an account" description="Start a new organization, or join the one you work for.">
      <SignUpView />
    </AuthLayout>
  );
}
