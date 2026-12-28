import { BrandMark } from "@/components/design-system/brand-mark";
import type { CertificateTemplateId } from "@/lib/constants/templates";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils/format";
import type { Certificate } from "@/lib/validations/learning";

import { CERTIFICATE_DESIGNS } from "../designs";
import { CertificateArt } from "./certificate-art";

/** Keeps the text clear of each design's shapes. */
const INSETS: Record<CertificateTemplateId, string> = {
  marker: "pl-[22%] pr-5 @2xl:pl-[34.7%] @2xl:pr-12",
  classic: "px-[13%] py-[11%]! @2xl:py-[9%]!",
  banner: "px-[8%] [&>div:nth-child(2)]:mt-5 @2xl:[&>div:nth-child(2)]:mt-0",
  corners: "pl-[8.5%] pr-[14%]",
  night: "pl-[8.5%] pr-[16%]",
  simple: "pl-[9.5%] pr-[7%]",
};

/** The certificate on screen. It looks like the PDF, in every theme. */
export function CertificateDocument({ certificate }: { certificate: Certificate }) {
  const { template } = certificate;
  const { paper, ink, muted, heading, align } = CERTIFICATE_DESIGNS[template];
  const isMarker = template === "marker";
  const isCentered = align === "center";

  return (
    <article
      aria-label={`Certificate for ${certificate.courseTitle}`}
      className="@container relative overflow-hidden rounded-2xl border shadow-xl [--highlight:#ffcf3d] [--highlight-foreground:#35215f]"
      style={{ backgroundColor: paper, color: ink }}
    >
      {isMarker ? <MarkerArt /> : <CertificateArt template={template} preserveAspectRatio="none" className="absolute inset-0 size-full" />}
      <div className={cn("relative flex min-h-80 flex-col justify-between gap-8 py-5 @2xl:aspect-[842/595] @2xl:py-12", INSETS[template], isCentered && "text-center")}>
        <div className={cn("flex min-h-8 items-center gap-3", isCentered ? "justify-center" : "justify-between")}>
          <p
            className={cn("font-heading text-sm font-bold @2xl:text-lg", isMarker && "bg-[linear-gradient(transparent_55%,#ffcf3d_55%)] px-1")}
            style={{ color: heading }}
          >
            Certificate of completion
          </p>
          {isMarker ? <BrandMark className="size-8 @2xl:size-10" /> : null}
        </div>
        <div>
          <p className="font-heading text-2xl leading-tight font-bold tracking-tight text-balance @2xl:text-5xl">{certificate.learnerName}</p>
          <p className="mt-2 text-xs @2xl:text-base" style={{ color: muted }}>has completed the course and passed its assessment</p>
          <p className="mt-4 font-heading text-lg leading-snug font-semibold text-balance @2xl:text-2xl">{certificate.courseTitle}</p>
          <p className="mt-1 text-xs @2xl:text-sm" style={{ color: muted }}>
            Score {certificate.score}%, course version {certificate.versionNumber}
          </p>
        </div>
        <div className="text-xs @2xl:text-sm">
          <p className="font-semibold">Issued by {certificate.orgName}</p>
          <p style={{ color: muted }}>{formatDate(certificate.issuedAt)}</p>
          <p className="mt-3 font-semibold break-all">Certificate ID: {certificate.code}</p>
        </div>
      </div>
    </article>
  );
}

/** The marked-up page beside the text. It gets narrower on phones, which the shared shapes can't. */
function MarkerArt() {
  return (
    <div aria-hidden className="absolute inset-y-0 left-0 flex w-[18%] flex-col justify-end gap-[2.4%] bg-[#ffcf3d] p-[4%] @2xl:w-[28%]">
      {[62, 100, 84, 94, 48, 90, 100, 72].map((width, i) => (
        <span key={i} className="h-[1.6%] rounded-full bg-[#35215f]" style={{ width: `${width}%` }} />
      ))}
    </div>
  );
}
