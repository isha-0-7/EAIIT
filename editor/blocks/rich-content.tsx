import { createElement, Fragment } from "react";

import type { RichDoc } from "@/lib/validations/course";

import { numberAttr } from "../utils/attrs";
import { toSafeHref } from "../utils/embed-url";
import { Callout, toCalloutTone } from "./callout";
import { Media } from "./media";

const MARK_TAGS: Record<string, string> = {
  bold: "strong",
  italic: "em",
  underline: "u",
  strike: "s",
  code: "code",
};

const BLOCK_TAGS: Record<string, string> = {
  paragraph: "p",
  bulletList: "ul",
  orderedList: "ol",
  listItem: "li",
  blockquote: "blockquote",
};

/**
 * Renders a lesson without loading the editor. It builds React elements, not
 * HTML strings, so lesson content can't inject markup.
 */
export function RichContent({ doc }: { doc: RichDoc }) {
  return <div className="prose-lesson">{renderChildren(doc)}</div>;
}

function renderChildren(node: RichDoc): React.ReactNode {
  return node.content?.map((child, i) => <Fragment key={i}>{renderNode(child)}</Fragment>);
}

function renderNode(node: RichDoc): React.ReactNode {
  const { type, attrs } = node;

  switch (type) {
    case "text":
      return renderText(node);
    case "hardBreak":
      return <br />;
    case "horizontalRule":
      return <hr />;
    case "heading":
      return createElement(numberAttr(attrs, "level") === 3 ? "h3" : "h2", null, renderChildren(node));
    case "callout":
      return <Callout tone={toCalloutTone(attrs?.tone)}>{renderChildren(node)}</Callout>;
    case "codeBlock":
      return (
        <pre className="overflow-x-auto rounded-xl bg-muted p-4 text-sm">
          <code>{renderChildren(node)}</code>
        </pre>
      );
    case "image":
    case "video":
    case "attachment":
    case "embed":
      return <Media type={type} attrs={attrs} />;
    default: {
      const tag = BLOCK_TAGS[type];
      return tag ? createElement(tag, null, renderChildren(node)) : renderChildren(node);
    }
  }
}

function renderText({ text, marks = [] }: RichDoc): React.ReactNode {
  return marks.reduce<React.ReactNode>((content, mark) => {
    if (mark.type === "link") {
      const href = toSafeHref(mark.attrs?.href);
      return href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        content
      );
    }
    const tag = MARK_TAGS[mark.type];
    return tag ? createElement(tag, null, content) : content;
  }, text);
}
