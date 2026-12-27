import {
  Heading2,
  Heading3,
  Image,
  Lightbulb,
  List,
  ListOrdered,
  Minus,
  MonitorPlay,
  Paperclip,
  Pilcrow,
  Quote,
  Video,
  type LucideIcon,
} from "lucide-react";

export type BlockId =
  | "text"
  | "heading"
  | "subheading"
  | "bullets"
  | "numbers"
  | "quote"
  | "callout"
  | "divider"
  | "image"
  | "video"
  | "attachment"
  | "embed";

export interface BlockOption {
  id: BlockId;
  label: string;
  hint: string;
  icon: LucideIcon;
}

export const BLOCK_OPTIONS: readonly BlockOption[] = [
  { id: "text", label: "Text", hint: "A plain paragraph", icon: Pilcrow },
  { id: "heading", label: "Heading", hint: "Starts a section", icon: Heading2 },
  { id: "subheading", label: "Subheading", hint: "Divides a section", icon: Heading3 },
  { id: "bullets", label: "Bulleted list", hint: "Points in any order", icon: List },
  { id: "numbers", label: "Numbered list", hint: "Steps in order", icon: ListOrdered },
  { id: "callout", label: "Callout", hint: "Makes a key point stand out", icon: Lightbulb },
  { id: "quote", label: "Quote", hint: "Someone's exact words", icon: Quote },
  { id: "divider", label: "Divider", hint: "A line between sections", icon: Minus },
  { id: "image", label: "Image", hint: "PNG, JPG, WebP or GIF, up to 5 MB", icon: Image },
  { id: "video", label: "Video", hint: "MP4 or WebM, up to 50 MB", icon: Video },
  { id: "attachment", label: "File", hint: "A document to download, up to 20 MB", icon: Paperclip },
  { id: "embed", label: "Embedded video", hint: "From YouTube or Vimeo", icon: MonitorPlay },
];

export const UPLOAD_RULES = {
  image: { accept: ["image/png", "image/jpeg", "image/webp", "image/gif"], maxMb: 5 },
  video: { accept: ["video/mp4", "video/webm"], maxMb: 50 },
  attachment: { accept: [".pdf", ".docx", ".xlsx", ".pptx", ".txt", ".csv"], maxMb: 20 },
} as const;
export type UploadKind = keyof typeof UPLOAD_RULES;

/** Returns what is wrong with a file, or null when it can be uploaded. */
export function checkUpload(kind: UploadKind, file: File): string | null {
  const { accept, maxMb } = UPLOAD_RULES[kind];
  const isAccepted = accept.some((rule) =>
    rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule) : file.type === rule,
  );
  if (!isAccepted) return "This file type isn't supported.";
  if (file.size > maxMb * 1024 * 1024) return `Choose a file smaller than ${maxMb} MB.`;

  return null;
}
