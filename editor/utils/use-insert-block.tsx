"use client";

import type { Editor } from "@tiptap/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { getErrorMessage } from "@/lib/api/types";
import type { Asset } from "@/lib/validations/course";

import { LinkDrawer } from "../menus/link-drawer";
import { checkUpload, UPLOAD_RULES, type BlockId, type UploadKind } from "./block-options";
import { toEmbedUrl } from "./embed-url";

export type UploadFile = (file: File) => Promise<Asset>;

/** Inserts any block type, including the ones that first need a file or link. */
export function useInsertBlock(editor: Editor | null, onUpload: UploadFile) {
  const input = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<UploadKind>("image");
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const insertNode = (type: string, attrs: Record<string, unknown>) =>
    editor?.chain().focus().insertContent([{ type, attrs }, { type: "paragraph" }]).run();

  const pickFile = (next: UploadKind) => {
    setKind(next);
    if (!input.current) return;
    // Set directly, because the picker opens before the next render.
    input.current.accept = UPLOAD_RULES[next].accept.join(",");
    input.current.click();
  };

  const upload = async (file: File, type: UploadKind) => {
    const problem = checkUpload(type, file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setIsUploading(true);
    try {
      const { id, name, size } = await onUpload(file);
      insertNode(type, type === "attachment" ? { assetId: id, name, size } : { assetId: id });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  };

  const insert = (id: BlockId) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (id === "text") chain.setParagraph().run();
    else if (id === "heading") chain.setHeading({ level: 2 }).run();
    else if (id === "subheading") chain.setHeading({ level: 3 }).run();
    else if (id === "bullets") chain.toggleBulletList().run();
    else if (id === "numbers") chain.toggleOrderedList().run();
    else if (id === "quote") chain.toggleBlockquote().run();
    else if (id === "divider") chain.setHorizontalRule().run();
    else if (id === "callout") chain.toggleWrap("callout", { tone: "info" }).run();
    else if (id === "embed") setIsEmbedding(true);
    else pickFile(id);
  };

  const elements = (
    <>
      <input
        ref={input}
        type="file"
        hidden
        data-testid="editor-file"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void upload(file, kind);
        }}
      />
      {isEmbedding ? (
        <LinkDrawer
          title="Embed a video"
          label="Video link"
          hint="YouTube and Vimeo links work"
          submitLabel="Embed video"
          onClose={() => setIsEmbedding(false)}
          onSubmit={(value) => {
            if (!toEmbedUrl(value)) return "Enter a link to a YouTube or Vimeo video";
            insertNode("embed", { src: value });
            return null;
          }}
        />
      ) : null}
    </>
  );

  return { insert, elements, isUploading };
}
