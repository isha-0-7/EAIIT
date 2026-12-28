import { describe, expect, it } from "vitest";

import { toEmbedUrl, toSafeHref } from "@/editor/utils/embed-url";
import { createCertificatePdf } from "@/features/certificates/certificate-pdf";
import { CERTIFICATE_TEMPLATE_IDS } from "@/lib/constants/templates";
import type { Certificate } from "@/lib/validations/learning";

describe("toEmbedUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    ["https://vimeo.com/123456", "https://player.vimeo.com/video/123456"],
  ])("accepts %s", (input, expected) => {
    expect(toEmbedUrl(input)).toBe(expected);
  });

  it.each(["https://example.com/video", "http://youtu.be/dQw4w9WgXcQ", "https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ", "text"])(
    "refuses %s",
    (input) => {
      expect(toEmbedUrl(input)).toBeNull();
    },
  );
});

describe("toSafeHref", () => {
  it("allows web and email links only", () => {
    expect(toSafeHref("https://example.com")).toBe("https://example.com");
    expect(toSafeHref("mailto:a@example.com")).toBe("mailto:a@example.com");
    expect(toSafeHref("javascript:alert(1)")).toBeNull();
    expect(toSafeHref("data:text/html,x")).toBeNull();
    expect(toSafeHref(undefined)).toBeNull();
  });
});

describe("createCertificatePdf", () => {
  const certificate: Certificate = {
    id: "c1",
    code: "EAIIT-TEST-0001",
    courseTitle: "Safety (basics)",
    versionNumber: 2,
    learnerName: "José Álvarez",
    orgName: "Example",
    score: 90,
    template: "marker",
    style: null,
    issuedAt: "2026-12-01T10:00:00.000Z",
  };

  it.each(CERTIFICATE_TEMPLATE_IDS)("writes the %s design with every detail", async (template) => {
    const text = new TextDecoder("latin1").decode(await readBytes(createCertificatePdf({ ...certificate, template }, "https://example.com/check")));

    expect(text).not.toMatch(/NaN|undefined/);
    expect(text).toContain("EAIIT-TEST-0001");
  });

  it("writes a valid file with the certificate's details", async () => {
    const pdf = createCertificatePdf(certificate, "https://example.com/check");
    const text = new TextDecoder("latin1").decode(await readBytes(pdf));

    expect(pdf.type).toBe("application/pdf");
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text).toContain("(José Álvarez)");
    expect(text).toContain("(Safety \\(basics\\))");
    expect(text).toContain("EAIIT-TEST-0001");

    // Readers find every object through these byte positions.
    const start = Number(/startxref\n(\d+)/.exec(text)?.[1]);
    expect(text.slice(start, start + 4)).toBe("xref");
    [...text.matchAll(/^(\d{10}) 00000 n/gm)].forEach((match, i) => {
      expect(text.slice(Number(match[1])).startsWith(`${i + 1} 0 obj`)).toBe(true);
    });
  });
});

/** jsdom's Blob has no arrayBuffer(). */
function readBytes(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("Could not read the file"));
    reader.readAsArrayBuffer(blob);
  });
}
