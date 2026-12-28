import { formatDate } from "@/lib/utils/format";
import type { Certificate } from "@/lib/validations/learning";

import { CERTIFICATE_DESIGNS, PAGE_HEIGHT as HEIGHT, PAGE_WIDTH as WIDTH, type CertificateDesign } from "./designs";

/** A color as the PDF writes it: three numbers from 0 to 1. */
const toPdfColor = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");

interface Line {
  text: string;
  y: number;
  size: number;
  font: "F1" | "F2";
  color: string;
}

/** The PDF standard fonts cover Latin text only. */
function isLatin(text: string): boolean {
  return [...text].every((char) => {
    const code = char.codePointAt(0) ?? 0;
    return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff);
  });
}

const simplify = (text: string) =>
  text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...");

const escape = (text: string) => text.replace(/[\\()]/g, (char) => `\\${char}`);

/** Arial is as wide as Helvetica. Without a canvas this is an estimate. */
function measure(text: string, size: number, isBold: boolean): number {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return text.length * size * (isBold ? 0.58 : 0.53);
  context.font = `${isBold ? "bold " : ""}100px Helvetica, Arial, sans-serif`;

  return (context.measureText(text).width / 100) * size;
}

function toBytes(text: string): Uint8Array {
  return Uint8Array.from(text, (char) => char.charCodeAt(0));
}

/** Draws text in other scripts with the browser's own fonts. */
function drawAsImage({ text, size, font, color, maxWidth, paper }: Line & { maxWidth: number; paper: string }) {
  const scale = 4;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw the certificate.");
  const style = `${font === "F2" ? "bold " : ""}${size * scale}px sans-serif`;
  context.font = style;
  const width = Math.min(context.measureText(text).width, maxWidth * scale);
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(size * scale * 1.5);
  context.fillStyle = paper;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = style;
  context.fillStyle = color;
  context.fillText(text, 0, size * scale * 1.1, width);

  return {
    data: atob(canvas.toDataURL("image/jpeg", 0.95).split(",")[1] ?? ""),
    width: canvas.width,
    height: canvas.height,
    scale,
  };
}

/** The design's paper and shapes. PDFs measure from the bottom of the page. */
function drawArtwork({ paper, shapes }: CertificateDesign): string {
  const polygons = shapes.map(({ fill, points }) => {
    const path = points.map(([x, y], i) => `${x} ${HEIGHT - y} ${i ? "l" : "m"}`).join(" ");
    return `${toPdfColor(fill)} rg ${path} h f`;
  });

  return [`${toPdfColor(paper)} rg 0 0 ${WIDTH} ${HEIGHT} re f`, ...polygons].join("\n");
}

/**
 * Builds a one-page PDF. The format is simple enough here that a PDF library
 * would only add weight to the download.
 */
export function createCertificatePdf(certificate: Certificate, verifyUrl: string): Blob {
  const design = CERTIFICATE_DESIGNS[certificate.template];
  const { left, right, align, ink, muted, heading, paper } = design;
  const maxWidth = right - left;
  const line = (text: string, y: number, size: number, isBold = false, color = ink): Line => {
    const clean = simplify(text);
    // Shrinks long text until it fits on one line.
    const fitted = Math.min(size, maxWidth / (measure(clean, size, isBold) / size));
    return { text: clean, y, size: fitted, font: isBold ? "F2" : "F1", color };
  };
  const startOf = (width: number) => (align === "center" ? left + Math.max(0, maxWidth - width) / 2 : left).toFixed(2);
  const lines = [
    line("Certificate of completion", 500, 17, true, heading),
    line(certificate.learnerName, 424, 44, true),
    line("has completed the course and passed its assessment", 384, 14, false, muted),
    line(certificate.courseTitle, 326, 26, true),
    line(`Score ${certificate.score}%, course version ${certificate.versionNumber}`, 298, 13, false, muted),
    line(`Issued by ${certificate.orgName}`, 204, 14, true),
    line(formatDate(certificate.issuedAt), 184, 13, false, muted),
    line(`Certificate ID: ${certificate.code}`, 96, 11, true),
    line(`Check that it's genuine: ${verifyUrl}`, 78, 10, false, muted),
  ];

  const images: ReturnType<typeof drawAsImage>[] = [];
  const content = [drawArtwork(design)];
  for (const item of lines) {
    if (isLatin(item.text)) {
      content.push(`BT /${item.font} ${item.size.toFixed(2)} Tf ${toPdfColor(item.color)} rg ${startOf(measure(item.text, item.size, item.font === "F2"))} ${item.y} Td (${escape(item.text)}) Tj ET`);
    } else {
      const image = drawAsImage({ ...item, maxWidth, paper });
      images.push(image);
      const width = image.width / image.scale;
      const height = image.height / image.scale;
      content.push(`q ${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${startOf(width)} ${(item.y - item.size * 0.4).toFixed(2)} cm /Im${images.length} Do Q`);
    }
  }

  const stream = content.join("\n");
  const imageRefs = images.map((_, i) => `/Im${i + 1} ${8 + i} 0 R`).join(" ");
  const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const title = isLatin(simplify(certificate.courseTitle)) ? escape(simplify(certificate.courseTitle)) : "Certificate";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /XObject << ${imageRefs} >> >> >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    font("Helvetica"),
    font("Helvetica-Bold"),
    `<< /Title (${title}) /Creator (EAIIT) >>`,
    ...images.map(
      (image) =>
        `<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>\nstream\n${image.data}\nendstream`,
    ),
  ];

  let body = "%PDF-1.4\n";
  const offsets = objects.map((object, i) => {
    const offset = body.length;
    body += `${i + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start = body.length;
  const entries = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${start}\n%%EOF\n`;

  return new Blob([toBytes(body) as BlobPart], { type: "application/pdf" });
}
