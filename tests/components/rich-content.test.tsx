import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { RichContent } from "@/editor/blocks/rich-content";

const linked = (text: string, href: string) => ({ type: "text", text, marks: [{ type: "link", attrs: { href } }] });

it("renders text as text, and drops unsafe links", () => {
  const { container } = render(
    <RichContent
      doc={{
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Title" }] },
          {
            type: "paragraph",
            content: [
              { type: "text", text: "<script>bad()</script>" },
              linked("Good", "https://example.com"),
              linked("Bad", "javascript:alert(1)"),
            ],
          },
        ],
      }}
    />,
  );

  expect(screen.getByRole("heading", { level: 2, name: "Title" })).toBeInTheDocument();
  expect(container.querySelector("script")).toBeNull();
  expect(screen.getByRole("link", { name: "Good" })).toHaveAttribute("rel", "noopener noreferrer");
  expect(screen.queryByRole("link", { name: "Bad" })).toBeNull();
  expect(container).toHaveTextContent("Bad");
});
