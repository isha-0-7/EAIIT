"use client";

import { Award } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/utils/format";

import { useCertificates } from "../data/queries";
import { DownloadButton } from "./download-button";

export function CertificateList() {
  return (
    <>
      <PageHeader title="Certificates" description="Courses you've passed. Anyone can check one by its ID." />
      <QueryView query={useCertificates()}>
        {(certificates) =>
          certificates.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {certificates.map((certificate) => (
                <li key={certificate.id} className="surface flex flex-col gap-4 rounded-2xl p-5">
                  <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-success-soft text-success">
                      <Award aria-hidden className="size-6" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="leading-snug font-semibold">{certificate.courseTitle}</h2>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatDate(certificate.issuedAt)}, scored {certificate.score}%
                      </p>
                      <p className="mt-1 text-xs break-all text-muted-foreground">{certificate.code}</p>
                    </div>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Link href={`/certificates?certificate=${certificate.id}`} aria-label={`View certificate for ${certificate.courseTitle}`} className={buttonVariants({ variant: "outline" })}>
                      View
                    </Link>
                    <DownloadButton certificate={certificate} variant="ghost" />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Panel>
              <EmptyState icon={Award} title="No certificates yet" description="Pass a course quiz to earn your first one." action={<Link href="/my-learning" className={buttonVariants()}>Go to my learning</Link>} />
            </Panel>
          )
        }
      </QueryView>
    </>
  );
}
