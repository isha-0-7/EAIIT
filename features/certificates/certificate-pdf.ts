import { CERTIFICATE_TEXT } from "@/lib/constants/templates";
import { formatDate } from "@/lib/utils/format";
import { createPdf, drawImage, drawText, isLatin, measureText, simplifyText, toImage, toPdfColor, type PdfFont, type PdfImage } from "@/lib/utils/pdf";
import type { Certificate } from "@/lib/validations/learning";

import { getDesign, PAGE_HEIGHT as HEIGHT, PAGE_WIDTH as WIDTH, type CertificateDesign } from "./designs";

interface Line {
  text: string;
  y: number;
  size: number;
  font: PdfFont;
  color: string;
}

/** The design's paper and shapes. PDFs measure from the bottom of the page. */
function drawArtwork({ paper, shapes }: CertificateDesign): string {
  const polygons = shapes.map(({ fill, points }) => {
    const path = points.map(([x, y], i) => `${x} ${HEIGHT - y} ${i ? "l" : "m"}`).join(" ");
    return `${toPdfColor(fill)} rg ${path} h f`;
  });

  return [`${toPdfColor(paper)} rg 0 0 ${WIDTH} ${HEIGHT} re f`, ...polygons].join("\n");
}

/** Builds the one-page PDF of a certificate. */
export function createCertificatePdf(certificate: Certificate, verifyUrl: string): Blob {
  const design = getDesign(certificate.template, certificate.style);
  const wording = certificate.style ?? CERTIFICATE_TEXT;
  const { left, right, align, ink, muted, heading, paper } = design;
  const maxWidth = right - left;
  const line = (text: string, y: number, size: number, isBold = false, color = ink): Line => {
    const clean = simplifyText(text);
    // Shrinks long text until it fits on one line.
    const fitted = Math.min(size, maxWidth / (measureText(clean, size, isBold) / size));
    return { text: clean, y, size: fitted, font: isBold ? "F2" : "F1", color };
  };
  const startOf = (width: number) => (align === "center" ? left + Math.max(0, maxWidth - width) / 2 : left);
  const lines = [
    line(wording.heading, 500, 17, true, heading),
    line(certificate.learnerName, 424, 44, true),
    line(wording.statement, 384, 14, false, muted),
    line(certificate.courseTitle, 326, 26, true),
    line(`Score ${certificate.score}%, course version ${certificate.versionNumber}`, 298, 13, false, muted),
    line(`Issued by ${certificate.orgName}`, 204, 14, true),
    line(formatDate(certificate.issuedAt), 184, 13, false, muted),
    line(`Certificate ID: ${certificate.code}`, 96, 11, true),
    line(`Check that it's genuine: ${verifyUrl}`, 78, 10, false, muted),
  ];

  const images: PdfImage[] = [];
  const content = [drawArtwork(design)];
  for (const item of lines) {
    if (isLatin(item.text)) {
      content.push(drawText({ ...item, x: startOf(measureText(item.text, item.size, item.font === "F2")) }));
    } else {
      const image = toImage({ ...item, maxWidth, paper });
      images.push(image);
      content.push(drawImage(image, images.length, startOf(image.width / image.scale), item.y, item.size));
    }
  }

  return createPdf({ title: certificate.courseTitle, fallbackTitle: "Certificate", width: WIDTH, height: HEIGHT, pages: [{ content: content.join("\n"), images }] });
}
