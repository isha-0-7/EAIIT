import type { RichDoc } from "@/lib/validations/course";

const text = (value: string): RichDoc => ({ type: "text", text: value });
const paragraph = (value: string): RichDoc => ({
  type: "paragraph",
  content: [text(value)],
});

/**
 * Builds a document from a small Markdown subset: headings, lists, quotes and
 * paragraphs. A line starting with `! ` becomes a callout.
 */
export function docFromText(source: string): RichDoc {
  const content: RichDoc[] = [];
  let list: RichDoc | undefined;

  for (const raw of source.split("\n")) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.+)/.exec(line)?.[1];
    const ordered = /^\d+[.)]\s+(.+)/.exec(line)?.[1];
    const item = bullet ?? ordered;

    if (item) {
      const type = bullet ? "bulletList" : "orderedList";
      if (!list || list.type !== type) {
        list = { type, content: [] };
        content.push(list);
      }
      list.content?.push({ type: "listItem", content: [paragraph(item)] });
      continue;
    }

    list = undefined;
    if (!line) continue;

    const heading = /^(#{1,6})\s+(.+)/.exec(line);
    if (heading?.[2]) {
      const level = Math.min(3, Math.max(2, heading[1]?.length ?? 2));
      content.push({ type: "heading", attrs: { level }, content: [text(heading[2])] });
    } else if (line.startsWith("! ")) {
      content.push({
        type: "callout",
        attrs: { tone: "info" },
        content: [paragraph(line.slice(2))],
      });
    } else if (line.startsWith("> ")) {
      content.push({ type: "blockquote", content: [paragraph(line.slice(2))] });
    } else {
      content.push(paragraph(line));
    }
  }

  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

const MEDIA = new Set(["image", "video", "attachment", "embed"]);

/** True when the document has no text and no media. */
export function isDocEmpty(doc: RichDoc): boolean {
  if (doc.text?.trim() || MEDIA.has(doc.type)) return false;

  return (doc.content ?? []).every(isDocEmpty);
}

export function docToText(doc: RichDoc): string {
  return [doc.text ?? "", ...(doc.content ?? []).map(docToText)]
    .filter(Boolean)
    .join(" ");
}
