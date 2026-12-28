"use client";

import { useSearchParams } from "next/navigation";

import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { PageBody } from "@/components/layouts/page-body";
import { RequireRole } from "@/features/users/components/require-role";

import { CertificateDetails } from "./certificate-details";
import { CertificateList } from "./certificate-list";
import { CertificateSkeleton } from "./certificate-skeleton";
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
    <RequireRole roles={["learner"]} skeleton={id ? <CertificateSkeleton /> : <CardGridSkeleton count={4} />}>
      <PageBody>{id ? <CertificateDetails id={id} /> : <CertificateList />}</PageBody>
    </RequireRole>
  );
}
