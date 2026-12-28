import { cn } from "@/lib/utils";
import type { CertificateTemplateId } from "@/lib/constants/templates";

import { CERTIFICATE_DESIGNS, PAGE_HEIGHT, PAGE_WIDTH } from "../designs";

interface CertificateArtProps extends Omit<React.ComponentProps<"svg">, "children"> {
  template: CertificateTemplateId;
  /** Adds bars where the text goes, for small previews. */
  hasLines?: boolean;
}

/** The shapes of a design. Text is left out, so it stays readable at any size. */
export function CertificateArt({ template, hasLines = false, className, ...props }: CertificateArtProps) {
  const design = CERTIFICATE_DESIGNS[template];

  return (
    <svg viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`} aria-hidden className={cn("block", className)} {...props}>
      <rect width={PAGE_WIDTH} height={PAGE_HEIGHT} fill={design.paper} />
      {design.shapes.map(({ fill, points }, i) => <polygon key={i} points={points.join(" ")} fill={fill} />)}
      {hasLines ? <Lines template={template} /> : null}
    </svg>
  );
}

function Lines({ template }: { template: CertificateTemplateId }) {
  const { align, left, right, heading, ink, muted } = CERTIFICATE_DESIGNS[template];
  const bars = [
    { y: 74, width: 200, height: 20, fill: heading },
    { y: 190, width: 330, height: 40, fill: ink },
    { y: 270, width: 410, height: 24, fill: ink },
    { y: 420, width: 180, height: 14, fill: muted },
    { y: 450, width: 130, height: 14, fill: muted },
  ];

  return bars.map(({ y, width, height, fill }) => (
    <rect key={y} x={align === "center" ? (left + right - width) / 2 : left} y={y} width={width} height={height} rx={height / 2} fill={fill} />
  ));
}
