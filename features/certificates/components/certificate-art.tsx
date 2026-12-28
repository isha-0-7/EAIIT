import { cn } from "@/lib/utils";
import type { CertificateTemplateId } from "@/lib/constants/templates";
import type { CertificateStyle } from "@/lib/validations/templates";

import { getDesign, PAGE_HEIGHT, PAGE_WIDTH, type CertificateDesign } from "../designs";

interface CertificateArtProps extends Omit<React.ComponentProps<"svg">, "children" | "style"> {
  template: CertificateTemplateId;
  /** The changes of an organization's own template. */
  style?: CertificateStyle | null;
  /** Adds bars where the text goes, for small previews. */
  hasLines?: boolean;
}

/** The shapes of a design. Text is left out, so it stays readable at any size. */
export function CertificateArt({ template, style = null, hasLines = false, className, ...props }: CertificateArtProps) {
  const design = getDesign(template, style);

  return (
    <svg viewBox={`0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}`} aria-hidden className={cn("block", className)} {...props}>
      <rect width={PAGE_WIDTH} height={PAGE_HEIGHT} fill={design.paper} />
      {design.shapes.map(({ fill, points }, i) => <polygon key={i} points={points.join(" ")} fill={fill} />)}
      {hasLines ? <Lines design={design} /> : null}
    </svg>
  );
}

function Lines({ design }: { design: CertificateDesign }) {
  const { align, left, right, heading, ink, muted } = design;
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
