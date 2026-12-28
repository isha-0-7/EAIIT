import { BrandMark } from "@/components/design-system/brand-mark";
import { formatDate } from "@/lib/utils/format";
import type { Certificate } from "@/lib/validations/learning";

/** The certificate on screen. It looks like the PDF, in every theme. */
export function CertificateDocument({ certificate }: { certificate: Certificate }) {
  return (
    <article aria-label={`Certificate for ${certificate.courseTitle}`} className="@container [--highlight:#ffcf3d] [--highlight-foreground:#35215f] overflow-hidden rounded-2xl border bg-white text-[#1d1829] shadow-xl">
      <div className="grid min-h-72 grid-cols-[18%_minmax(0,1fr)] @2xl:aspect-[842/595] @2xl:grid-cols-[28%_minmax(0,1fr)]">
        <div aria-hidden className="flex flex-col justify-end gap-[2.4%] bg-[#ffcf3d] p-[14%]">
          {[62, 100, 84, 94, 48, 90, 100, 72].map((width, i) => (
            <span key={i} className="h-[1.6%] rounded-full bg-[#35215f]" style={{ width: `${width}%` }} />
          ))}
        </div>
        <div className="flex flex-col justify-between gap-8 p-5 @2xl:p-12">
          <div className="flex items-center justify-between gap-3">
            <p className="bg-[linear-gradient(transparent_55%,#ffcf3d_55%)] px-1 font-heading text-sm font-bold text-[#35215f] @2xl:text-lg">Certificate of completion</p>
            <BrandMark className="size-8 @2xl:size-10" />
          </div>
          <div>
            <p className="font-heading text-2xl leading-tight font-bold tracking-tight text-balance @2xl:text-5xl">{certificate.learnerName}</p>
            <p className="mt-2 text-xs text-[#625b73] @2xl:text-base">has completed the course and passed its assessment</p>
            <p className="mt-4 font-heading text-lg leading-snug font-semibold text-balance @2xl:text-2xl">{certificate.courseTitle}</p>
            <p className="mt-1 text-xs text-[#625b73] @2xl:text-sm">
              Score {certificate.score}%, course version {certificate.versionNumber}
            </p>
          </div>
          <div className="text-xs @2xl:text-sm">
            <p className="font-semibold">Issued by {certificate.orgName}</p>
            <p className="text-[#625b73]">{formatDate(certificate.issuedAt)}</p>
            <p className="mt-3 font-semibold break-all">Certificate ID: {certificate.code}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
