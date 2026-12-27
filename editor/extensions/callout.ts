import { mergeAttributes, Node, ReactNodeViewRenderer } from "@tiptap/react";

import { CalloutNodeView } from "../blocks/node-views";

export const Callout = Node.create({
  name: "callout",
  group: "block",
  content: "paragraph+",
  defining: true,

  addAttributes: () => ({
    tone: {
      default: "info",
      parseHTML: (element: HTMLElement) => element.getAttribute("data-tone") ?? "info",
      renderHTML: (attrs: Record<string, unknown>) => ({ "data-tone": attrs.tone }),
    },
  }),
  parseHTML: () => [{ tag: 'div[data-block="callout"]' }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-block": "callout" }), 0],
  addNodeView: () =>
    ReactNodeViewRenderer(CalloutNodeView, {
      stopEvent: ({ event }) => event.target instanceof HTMLSelectElement,
    }),
  addKeyboardShortcuts() {
    return {
      // Enter on an empty last line leaves the callout.
      Enter: () => {
        const { $from, empty } = this.editor.state.selection;
        const isLastLine = $from.depth >= 2 && $from.node(-1).type.name === this.name && $from.indexAfter(-1) === $from.node(-1).childCount;
        if (!empty || !isLastLine || $from.parent.content.size || $from.node(-1).childCount < 2) return false;

        return this.editor.chain().lift("callout").run();
      },
    };
  },
});
