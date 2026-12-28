import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { formatDateTime, plural } from "@/lib/utils/format";
import { createPdf, drawImage, drawText, isLatin, measureText, simplifyText, toImage, toPdfColor, type PdfFont, type PdfImage, type PdfPage } from "@/lib/utils/pdf";
import { createXlsx } from "@/lib/utils/xlsx";
import type { AuditEvent } from "@/lib/validations/activity";

import { ACTION_LABELS } from "./labels";

const OUTCOMES: Record<AuditEvent["outcome"], string> = { success: "Successful", denied: "Denied", failed: "Failed" };

interface Column {
  header: string;
  /** Characters in Excel, and a share of the page in the PDF. */
  width: number;
  text: (event: AuditEvent) => string;
}

/** Only the platform sees more than one organization. */
function getColumns(hasOrganization: boolean): Column[] {
  return [
    { header: "When", width: 18, text: ({ at }) => formatDateTime(at) },
    { header: "Person", width: 22, text: ({ actorName }) => actorName },
    { header: "Role", width: 15, text: ({ actorRole }) => ROLE_LABELS[actorRole] },
    { header: "Action", width: 26, text: ({ action }) => ACTION_LABELS[action] },
    { header: "Subject", width: 32, text: ({ target }) => target },
    { header: "Details", width: 42, text: ({ detail }) => detail },
    ...(hasOrganization ? [{ header: "Organization", width: 24, text: ({ orgName }: AuditEvent) => orgName ?? "Platform" }] : []),
    { header: "Outcome", width: 12, text: ({ outcome }) => OUTCOMES[outcome] },
  ];
}

export function getAuditWorkbook(events: readonly AuditEvent[], hasOrganization: boolean): Blob {
  const columns = getColumns(hasOrganization);

  return createXlsx({
    sheetName: "Audit log",
    columns,
    // The time is a real date, so Excel can sort and filter by it.
    rows: events.map((event) => columns.map(({ header, text }) => (header === "When" ? new Date(event.at) : text(event)))),
  });
}

/** A4 landscape, in points. */
const WIDTH = 842;
const HEIGHT = 595;
const MARGIN = 36;
const TOP = HEIGHT - 84;
const BOTTOM = 44;
const SIZE = 8;
const LEADING = 10.5;
const GAP = 8;
const INK = "#1d1d22";
const MUTED = "#5b5b66";
const PAPER = "#ffffff";

/** Breaks text into lines that fit. Words that are too long break anywhere. */
function wrap(text: string, width: number, isBold: boolean): string[] {
  const fits = (value: string) => measureText(value, SIZE, isBold) <= width;
  const lines: string[] = [];
  let line = "";
  for (const word of simplifyText(text).split(/\s+/).filter(Boolean)) {
    if (fits(line ? `${line} ${word}` : word)) {
      line = line ? `${line} ${word}` : word;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const char of word) {
      if (line && !fits(line + char)) {
        lines.push(line);
        line = "";
      }
      line += char;
    }
  }

  return line ? [...lines, line] : lines.length ? lines : [""];
}

export function getAuditPdf(events: readonly AuditEvent[], hasOrganization: boolean, now: Date): Blob {
  const total = getColumns(hasOrganization).reduce((sum, { width }) => sum + width, 0);
  let left = MARGIN;
  const columns = getColumns(hasOrganization).map((column) => {
    const space = (column.width / total) * (WIDTH - MARGIN * 2);
    const placed = { ...column, x: left, space: space - GAP };
    left += space;
    return placed;
  });

  const pages: { content: string[]; images: PdfImage[] }[] = [];
  const write = (page: (typeof pages)[number], text: string, x: number, y: number, size: number, font: PdfFont, color: string, maxWidth = WIDTH - MARGIN * 2) => {
    if (isLatin(text)) {
      page.content.push(drawText({ text, x, y, size, font, color }));
      return;
    }
    const image = toImage({ text, size, font, color, maxWidth, paper: PAPER });
    page.images.push(image);
    page.content.push(drawImage(image, page.images.length, x, y, size));
  };
  const rule = (y: number, color: string) => `${toPdfColor(color)} RG 0.5 w ${MARGIN} ${y.toFixed(2)} m ${WIDTH - MARGIN} ${y.toFixed(2)} l S`;

  let y = 0;
  const startPage = () => {
    const page = { content: [], images: [] } as (typeof pages)[number];
    pages.push(page);
    write(page, "Audit log", MARGIN, HEIGHT - 46, 15, "F2", INK);
    write(page, `${plural(events.length, "record")}, exported ${formatDateTime(now.toISOString())}`, MARGIN, HEIGHT - 60, 8.5, "F1", MUTED);
    for (const { header, x } of columns) write(page, header, x, TOP, SIZE, "F2", INK);
    page.content.push(rule(TOP - 5, INK));
    y = TOP - 18;
    return page;
  };

  let page = startPage();
  if (!events.length) write(page, "No records match the filters.", MARGIN, y, SIZE, "F1", INK);
  for (const event of events) {
    const cells = columns.map((column) => ({ ...column, lines: wrap(column.text(event), column.space, false) }));
    const lineCount = Math.max(...cells.map(({ lines }) => lines.length));
    // A record that is taller than a page continues on the next one.
    if (y - (lineCount - 1) * LEADING < BOTTOM && y < TOP - 18) page = startPage();
    for (let i = 0; i < lineCount; i += 1) {
      if (y < BOTTOM) page = startPage();
      for (const { lines, x, space } of cells) {
        const line = lines[i];
        if (line) write(page, line, x, y, SIZE, "F1", INK, space);
      }
      y -= LEADING;
    }
    page.content.push(rule(y + LEADING - 4, "#d8d8de"));
    y -= 4;
  }

  const finished = pages.map((item, i): PdfPage => {
    const label = `Page ${i + 1} of ${pages.length}`;
    write(item, label, WIDTH - MARGIN - measureText(label, SIZE, false), 24, SIZE, "F1", MUTED);
    return { content: item.content.join("\n"), images: item.images };
  });

  return createPdf({ title: "Audit log", fallbackTitle: "Audit log", width: WIDTH, height: HEIGHT, pages: finished });
}
