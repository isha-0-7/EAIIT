"use client";

import { useSearchParams } from "next/navigation";

import { PageBody } from "@/components/layouts/page-body";
import { RequireRole } from "@/features/users/components/require-role";

import { CertificateDetails } from "./certificate-details";
import { CertificateList } from "./certificate-list";
import { VerifyCertificate } from "./verify-certificate";

/**
 * `?verify` is the public check, open to anyone. Everything else belongs to
 * the signed-in learner, which is why the guard is here and not in the layout.
 */
export function CertificatesView() {
  const params = useSearchParams();
  const code = params.get("verify");
  if (code !== null) return <VerifyCertificate code={code} />;

  const id = params.get("certificate");

  return (
    <RequireRole roles={["learner"]}>
      <PageBody>{id ? <CertificateDetails id={id} /> : <CertificateList />}</PageBody>
    </RequireRole>
  );
}
