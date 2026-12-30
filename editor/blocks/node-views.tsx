"use client";

import { NodeViewContent, NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { GripVertical, Trash2 } from "lucide-react";

import { MultilineInput, TextInput } from "@/components/data-entry/text-input";
import { Button } from "@/components/ui/button";

import { textAttr } from "../utils/attrs";
import { Callout, CALLOUT_TONES, toCalloutTone } from "./callout";
import { Media, type MediaType } from "./media";

interface MediaField {
  key: string;
  label: string;
  isLong?: boolean;
}

const FIELDS: Record<MediaType, readonly MediaField[]> = {
  image: [
    { key: "alt", label: "Describe the image for people who can't see it" },
    { key: "caption", label: "Caption (optional)" },
  ],
  video: [
    { key: "title", label: "Video title" },
    { key: "transcript", label: "Transcript, for people who can't hear it", isLong: true },
  ],
  embed: [{ key: "title", label: "Video title" }],
  attachment: [{ key: "name", label: "File name" }],
};

/** About three hours of speech. */
const TRANSCRIPT_LIMIT = 150_000;

const LABELS: Record<MediaType, string> = {
  image: "image",
  video: "video",
  embed: "embedded video",
  attachment: "file",
};

export function MediaNodeView({ node, updateAttributes, deleteNode }: NodeViewProps) {
  const type = node.type.name as MediaType;

  return (
    <NodeViewWrapper className="my-4">
      <div className="space-y-3 rounded-2xl border bg-card p-3" contentEditable={false}>
        <Media type={type} attrs={node.attrs} />
        <div className="flex items-start gap-2">
          <span data-drag-handle className="grid h-10 w-6 shrink-0 cursor-grab place-items-center text-muted-foreground" title="Drag to move">
            <GripVertical aria-hidden className="size-4" />
          </span>
          <div className="grid min-w-0 flex-1 gap-2">
            {FIELDS[type].map(({ key, label, isLong }) => {
              const props = {
                "aria-label": label,
                placeholder: label,
                value: textAttr(node.attrs, key),
                onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  updateAttributes({ [key]: event.target.value }),
              };
              return isLong ? <MultilineInput key={key} rows={2} maxLength={TRANSCRIPT_LIMIT} {...props} /> : <TextInput key={key} {...props} />;
            })}
          </div>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${LABELS[type]}`} onClick={deleteNode}>
            <Trash2 />
          </Button>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

export function CalloutNodeView({ node, updateAttributes }: NodeViewProps) {
  const tone = toCalloutTone(node.attrs.tone);

  return (
    <NodeViewWrapper className="my-4">
      <Callout tone={tone}>
        <select
          contentEditable={false}
          aria-label="Callout type"
          value={tone}
          onChange={(event) => updateAttributes({ tone: toCalloutTone(event.target.value) })}
          className="h-8 rounded-md bg-transparent text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {Object.entries(CALLOUT_TONES).map(([value, { label }]) => (
            <option key={value} value={value} className="bg-popover text-popover-foreground">
              {label}
            </option>
          ))}
        </select>
        <NodeViewContent />
      </Callout>
    </NodeViewWrapper>
  );
}
