import { Award } from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/design-system/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { CertificateCover } from "@/features/certificates/components/certificate-cover";
import { formatDate } from "@/lib/utils/format";
import type { EarnedCertificate } from "@/lib/validations/learning";

import { DownloadButton } from "./download-button";

export function CertificateCard({ certificate }: { certificate: EarnedCertificate }) {
  const { id, category, courseTitle, code, issuedAt, score, template, style } = certificate;

  return (
    <article className="surface relative flex flex-col overflow-hidden card-pop rounded-2xl">
      <CertificateCover title={courseTitle} category={category} template={template} style={style} className="aspect-[5/2]" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-[0.8125rem] text-muted-foreground">
          {category}
          <StatusBadge tone="primary" icon={Award}>Scored {score}%</StatusBadge>
        </div>
        <div className="flex-1 space-y-1">
          <h2 className="text-[0.9375rem] leading-snug font-semibold">
            <Link href={`/certificates?certificate=${id}`} className="outline-none after:absolute after:inset-0">
              {courseTitle}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">Issued {formatDate(issuedAt)}</p>
          <p className="text-[0.8125rem] break-all text-muted-foreground">ID {code}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.8125rem]">
          {/* Lies above the link that covers the card. */}
          <div className="relative z-10">
            <DownloadButton certificate={certificate} variant="outline" />
          </div>
          <span className={buttonVariants({ variant: "outline" })}>View</span>
        </div>
      </div>
    </article>
  );
}
