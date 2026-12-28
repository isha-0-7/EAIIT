import { beforeEach, describe, expect, it } from "vitest";

import { getAuditPdf, getAuditWorkbook } from "@/features/audit/export";
import { loadDb, saveDb } from "@/lib/api/mock/store";
import type { AuditEvent } from "@/lib/validations/activity";
import type { Paginated } from "@/lib/validations/common";

import { call, signInAs } from "../fixtures/mock-api";

const EVENT: AuditEvent = {
  id: "aud_1", orgId: "org_1", orgName: "Org & Co", actorId: "usr_1", actorName: "Ana <b>", actorRole: "author",
  action: "course.submitted", target: '=HYPERLINK("https://bad.example")', detail: "Line one\u0007", outcome: "success", at: "2026-12-05T10:30:00.000Z",
};

const readBytes = (blob: Blob) =>
  new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsArrayBuffer(blob);
  });
const readText = async (blob: Blob, encoding = "latin1") => new TextDecoder(encoding).decode(await readBytes(blob));

/** Reads a zip through its directory, as spreadsheet apps do. */
async function unzip(blob: Blob) {
  const bytes = await readBytes(blob);
  const view = new DataView(bytes.buffer);
  const end = bytes.length - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  const files = new Map<string, string>();
  let at = view.getUint32(end + 16, true);
  for (let i = 0; i < view.getUint16(end + 10, true); i += 1) {
    expect(view.getUint32(at, true)).toBe(0x02014b50);
    const size = view.getUint32(at + 24, true);
    const nameLength = view.getUint16(at + 28, true);
    const name = new TextDecoder().decode(bytes.slice(at + 46, at + 46 + nameLength));
    const local = view.getUint32(at + 42, true);
    expect(view.getUint32(local, true)).toBe(0x04034b50);
    const start = local + 30 + view.getUint16(local + 26, true);
    files.set(name, new TextDecoder().decode(bytes.slice(start, start + size)));
    at += 46 + nameLength;
  }
  return files;
}

describe("the Excel file", () => {
  it("is a workbook in which every text stays text", async () => {
    const files = await unzip(getAuditWorkbook([EVENT], true));
    expect([...files.keys()]).toEqual(expect.arrayContaining(["[Content_Types].xml", "xl/workbook.xml", "xl/worksheets/sheet1.xml"]));
    for (const xml of files.values()) {
      expect(new DOMParser().parseFromString(xml, "application/xml").querySelector("parsererror")).toBeNull();
    }
    const sheet = files.get("xl/worksheets/sheet1.xml") ?? "";
    expect(sheet).not.toContain("<f>");
    expect(sheet).toContain('t="inlineStr"');
    const doc = new DOMParser().parseFromString(sheet, "application/xml");
    const texts = [...doc.querySelectorAll("t")].map((node) => node.textContent);
    expect(texts).toEqual(expect.arrayContaining(["Organization", "Org & Co", "Ana <b>", EVENT.target, "Line one"]));
    expect(doc.querySelectorAll("sheetData > row")).toHaveLength(2);
  });

  it("leaves out the organization when there is only one", async () => {
    const files = await unzip(getAuditWorkbook([EVENT], false));
    expect(files.get("xl/worksheets/sheet1.xml")).not.toContain("Organization");
  });
});

describe("the PDF", () => {
  it("has every record, on as many pages as it needs", async () => {
    const events = Array.from({ length: 120 }, (_, i) => ({ ...EVENT, id: `aud_${i}`, target: `Subject${i}`, detail: "word ".repeat(40) }));
    const text = await readText(getAuditPdf(events, true, new Date()));
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    const pages = Number(/\/Count (\d+)/.exec(text)?.[1]);
    expect(pages).toBeGreaterThan(3);
    expect(text).toContain(`(Page ${pages} of ${pages})`);
    for (let i = 0; i < 120; i += 1) expect(text).toContain(`(Subject${i})`);

    // Every entry in the table of contents points at its object.
    const start = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    const offsets = [...text.slice(start).matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]));
    offsets.forEach((offset, i) => expect(text.startsWith(`${i + 1} 0 obj`, offset)).toBe(true));
  });

  it("works without records", async () => {
    expect(await readText(getAuditPdf([], false, new Date()))).toContain("(No records match the filters.)");
  });
});

describe("the export", () => {
  beforeEach(() => localStorage.clear());

  it("has every record that matches the filters, not only the first page", async () => {
    await signInAs("tenant_admin");
    const { data: list } = await call<Paginated<AuditEvent>>("GET", "/audit?action=course&pageSize=5&sort=-at");
    expect(list.count).toBeGreaterThan(5);
    const { data: all } = await call<AuditEvent[]>("GET", "/audit/export?action=course&sort=-at");
    expect(all).toHaveLength(list.count);
    expect(all.slice(0, 5)).toEqual(list.results);
    expect(all.every(({ action, orgId }) => action.startsWith("course") && orgId === "org_sahyadri")).toBe(true);
  });

  it("is closed to roles without the audit log", async () => {
    const db = loadDb();
    db.sessionUserId = "usr_manager";
    saveDb(db);
    expect((await call("GET", "/audit/export")).status).toBe(403);
  });
});
