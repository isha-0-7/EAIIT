"use client";

import { Award, Link2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { CertificateDocument } from "@/features/certificates/components/certificate-document";
import { copyText } from "@/lib/utils/copy-text";

import { useCertificates } from "../data/queries";
import { DownloadButton } from "./download-button";
import { getVerifyUrl } from "./verify-url";
import { CertificateSkeleton } from "./certificate-skeleton";

export function CertificateDetails({ id }: { id: string }) {
  return (
    <QueryView query={useCertificates()} skeleton={<CertificateSkeleton />}>
      {(certificates) => {
        const certificate = certificates.find((item) => item.id === id);
        if (!certificate) {
          return (
            <Panel>
              <EmptyState icon={Award} title="This certificate isn't in your list" action={<Link href="/certificates" className={buttonVariants()}>See your certificates</Link>} />
            </Panel>
          );
        }
        const copyLink = async () => {
          const url = getVerifyUrl(certificate.code);
          if (await copyText(url)) toast.success("Link copied");
          else toast.info(url, { duration: 15_000 });
        };

        return (
          <div className="mx-auto max-w-4xl space-y-6">
            <PageHeader
              title={certificate.courseTitle}
              crumbs={[{ label: "Certificates", href: "/certificates" }]}
              actions={
                <>
                  <Button variant="outline" onClick={() => void copyLink()}>
                    <Link2 /> Copy public link
                  </Button>
                  <DownloadButton certificate={certificate} />
                </>
              }
            />
            <CertificateDocument certificate={certificate} />
          </div>
        );
      }}
    </QueryView>
  );
}
