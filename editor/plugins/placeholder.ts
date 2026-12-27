import { Extension } from "@tiptap/react";
import { Plugin } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/** Shows a hint while the document is empty. */
export const Placeholder = Extension.create<{ text: string }>({
  name: "placeholder",
  addOptions: () => ({ text: "" }),
  addProseMirrorPlugins() {
    const { text } = this.options;

    return [
      new Plugin({
        props: {
          decorations: ({ doc }) => {
            const first = doc.firstChild;
            if (doc.childCount !== 1 || !first?.isTextblock || first.content.size) return null;

            return DecorationSet.create(doc, [
              Decoration.node(0, first.nodeSize, { class: "is-editor-empty", "data-placeholder": text }),
            ]);
          },
        },
      }),
    ];
  },
});
