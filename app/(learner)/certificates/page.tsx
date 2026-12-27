import type { Metadata } from "next";
import { Suspense } from "react";

import { CertificatesView } from "./components/certificates-view";

export const metadata: Metadata = { title: "Certificates" };

export default function CertificatesPage() {
  return (
    <Suspense>
      <CertificatesView />
    </Suspense>
  );
}
