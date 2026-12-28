export type PdfFont = "F1" | "F2";

export interface PdfImage {
  data: string;
  width: number;
  height: number;
  scale: number;
}

export interface PdfPage {
  /** Drawing commands. Images are `/Im1`, `/Im2` and so on, in the order of `images`. */
  content: string;
  images: readonly PdfImage[];
}

/** A color as the PDF writes it: three numbers from 0 to 1. */
export const toPdfColor = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");

/** The PDF standard fonts cover Latin text only. */
export function isLatin(text: string): boolean {
  return [...text].every((char) => {
    const code = char.codePointAt(0) ?? 0;
    return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff);
  });
}

export const simplifyText = (text: string) =>
  text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/…/g, "...");

const escape = (text: string) => text.replace(/[\\()]/g, (char) => `\\${char}`);

let measuring: CanvasRenderingContext2D | null | undefined;

/** Arial is as wide as Helvetica. Without a canvas this is an estimate. */
export function measureText(text: string, size: number, isBold: boolean): number {
  if (measuring === undefined) measuring = document.createElement("canvas").getContext("2d");
  if (!measuring) return text.length * size * (isBold ? 0.58 : 0.53);
  measuring.font = `${isBold ? "bold " : ""}100px Helvetica, Arial, sans-serif`;

  return (measuring.measureText(text).width / 100) * size;
}

interface TextOptions {
  text: string;
  x: number;
  y: number;
  size: number;
  font: PdfFont;
  color: string;
}

/** Text in a standard font. Only for text that `isLatin` accepts. */
export const drawText = ({ text, x, y, size, font, color }: TextOptions) =>
  `BT /${font} ${size.toFixed(2)} Tf ${toPdfColor(color)} rg ${x.toFixed(2)} ${y} Td (${escape(text)}) Tj ET`;

interface ImageOptions extends Pick<TextOptions, "text" | "size" | "font" | "color"> {
  maxWidth: number;
  paper: string;
}

/** Draws text in other scripts with the browser's own fonts. */
export function toImage({ text, size, font, color, maxWidth, paper }: ImageOptions): PdfImage {
  const scale = 4;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't draw the text.");
  const style = `${font === "F2" ? "bold " : ""}${size * scale}px sans-serif`;
  context.font = style;
  const width = Math.min(context.measureText(text).width, maxWidth * scale);
  canvas.width = Math.max(1, Math.ceil(width));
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

/** Places image number `index` of a page, so that its text sits on the line at `y`. */
export function drawImage(image: PdfImage, index: number, x: number, y: number, size: number): string {
  const width = image.width / image.scale;
  const height = image.height / image.scale;

  return `q ${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${x.toFixed(2)} ${(y - size * 0.4).toFixed(2)} cm /Im${index} Do Q`;
}

interface PdfOptions {
  title: string;
  /** Used when the title isn't in Latin script. */
  fallbackTitle: string;
  width: number;
  height: number;
  pages: readonly PdfPage[];
}

/**
 * Builds a PDF. The format is simple enough here that a PDF library would only
 * add weight to the download.
 */
export function createPdf({ title, fallbackTitle, width, height, pages }: PdfOptions): Blob {
  const cleanTitle = simplifyText(title);
  const font = (name: string) => `<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`;
  const objects = ["", "", font("Helvetica"), font("Helvetica-Bold"), `<< /Title (${isLatin(cleanTitle) ? escape(cleanTitle) : fallbackTitle}) /Creator (EAIIT) >>`];
  /** Adds an object and returns its number. */
  const add = (object: string) => objects.push(object);

  const pageIds = pages.map(({ content, images }) => {
    const contentId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const refs = images.map((image, i) => {
      const id = add(`<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>\nstream\n${image.data}\nendstream`);
      return `/Im${i + 1} ${id} 0 R`;
    });
    return add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Contents ${contentId} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${refs.join(" ")} >> >> >>`);
  });
  objects[0] = "<< /Type /Catalog /Pages 2 0 R /Lang (en) /ViewerPreferences << /DisplayDocTitle true >> >>";
  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;

  const parts = ["%PDF-1.4\n"];
  let length = 9;
  const offsets = objects.map((object, i) => {
    const offset = length;
    const part = `${i + 1} 0 obj\n${object}\nendobj\n`;
    parts.push(part);
    length += part.length;
    return offset;
  });
  const entries = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  parts.push(
    `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}`,
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${length}\n%%EOF\n`,
  );

  return new Blob([Uint8Array.from(parts.join(""), (char) => char.charCodeAt(0)) as BlobPart], { type: "application/pdf" });
}
