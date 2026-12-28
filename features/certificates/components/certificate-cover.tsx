import { CoverGround } from "@/features/courses/components/cover-ground";
import { getCoverChoices, getCoverColors } from "@/features/courses/cover-palette";
import type { CertificateTemplateId } from "@/lib/constants/templates";
import { cn } from "@/lib/utils";
import type { CertificateStyle } from "@/lib/validations/templates";

import { CertificateArt } from "./certificate-art";

interface CertificateCoverProps {
  title: string;
  category: string;
  template: CertificateTemplateId;
  style: CertificateStyle | null;
  className?: string;
}

/** A small certificate with a seal, on the colors of the course's category. */
export function CertificateCover({ title, category, template, style, className }: CertificateCoverProps) {
  const { pattern } = getCoverChoices(title);
  const colors = getCoverColors(category, true);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <CoverGround colors={colors} pattern={pattern}>
        {template === "marker" && !style ? (
          <>
            <rect x={82} y={28} width={156} height={104} rx={7} fill={colors.paper} />
            <rect x={89} y={35} width={142} height={90} rx={4} fill="none" stroke={colors.shape} strokeWidth={3} />
            <rect x={122} y={48} width={76} height={9} rx={4.5} fill={colors.ground} />
            {[92, 70].map((width, i) => <rect key={width} x={160 - width / 2} y={68 + i * 12} width={width} height={5} rx={2.5} fill={colors.ink} opacity={0.25} />)}
            <rect x={104} y={106} width={48} height={4} rx={2} fill={colors.ink} opacity={0.5} />
          </>
        ) : (
          <CertificateArt template={template} style={style} hasLines x={82} y={25} width={156} height={110} />
        )}
        <path d="M194 104 186 144l16-9 16 9-8-40Z" fill={colors.shape} />
        <circle cx={202} cy={102} r={21} fill={colors.pop} />
        <circle cx={202} cy={102} r={14} fill="none" stroke={colors.paper} strokeWidth={3} />
        <path d="M195 102l5 5 9-10" fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      </CoverGround>
    </div>
  );
}
