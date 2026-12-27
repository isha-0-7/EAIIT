import { mergeAttributes, Node, ReactNodeViewRenderer } from "@tiptap/react";

import type { MediaType } from "../blocks/media";
import { MediaNodeView } from "../blocks/node-views";

function mediaNode(name: MediaType, defaults: Record<string, string | number | null>) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,

    addAttributes() {
      return Object.fromEntries(
        Object.entries(defaults).map(([key, value]) => [
          key,
          {
            default: value,
            parseHTML: (element: HTMLElement) => element.getAttribute(`data-${key}`) ?? value,
            renderHTML: (attrs: Record<string, unknown>) => ({ [`data-${key}`]: attrs[key] }),
          },
        ]),
      );
    },
    parseHTML: () => [{ tag: `div[data-block="${name}"]` }],
    renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-block": name })],
    addNodeView: () =>
      ReactNodeViewRenderer(MediaNodeView, {
        // Lets people type in the fields without the editor taking the keys.
        stopEvent: ({ event }) =>
          event.target instanceof HTMLElement && event.target.closest("input, textarea, button, a, video") !== null,
      }),
  });
}

export const mediaExtensions = [
  mediaNode("image", { assetId: null, alt: "", caption: "" }),
  mediaNode("video", { assetId: null, title: "", transcript: "" }),
  mediaNode("attachment", { assetId: null, name: "", size: 0 }),
  mediaNode("embed", { src: "", title: "" }),
];
