---
name: shadcn-tailwind
description: Use when styling UI, adding a shadcn/ui component, or changing theme tokens in this project.
---

# shadcn/ui and Tailwind CSS

## Purpose

Keep the interface visually consistent and built on one set of primitives.

## Rules

1. Check `components/ui/` first, then the shadcn/ui registry, before building a primitive.
2. Add primitives with the CLI, from the project root: `npx shadcn@latest add dialog`. Do not write them by hand.
3. `components/ui/` holds only shadcn/ui primitives. Put compositions in another category.
4. Use theme tokens such as `bg-background` and `text-muted-foreground`. No raw colors such as `bg-blue-500` or `#fff`.
5. This project uses Tailwind CSS v4. Tokens are CSS variables in `app/globals.css`; there is no `tailwind.config`.
6. Merge class names with `cn` from `@/lib/utils`, and accept `className` in reusable components.
7. Never build class names from strings, such as `` `text-${color}` ``. Tailwind cannot detect them. Map values to full class names.
8. Icons come from `lucide-react`.
9. Avoid inline styles and arbitrary values such as `w-[437px]` when a scale value works.

## Project-specific setup

- `components.json` configures the CLI. The primitives are built on Base UI, not Radix, so examples written for Radix may not apply. In particular, Base UI uses the `render` prop where Radix uses `asChild`.
- `cn` is exported from `lib/utils/index.ts`. Generated primitives import it straight from the `cn` package, which is the same function. If the CLI creates `lib/utils.ts`, delete it; it conflicts with the directory.
- The CLI writes hooks to `lib/utils/`.
- After adding a component, review the changes to `app/globals.css` and `package.json`.

## Pattern: variants

```tsx
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const noticeVariants = cva("rounded-md border p-4 text-sm", {
  variants: {
    tone: {
      neutral: "bg-muted text-muted-foreground",
      critical: "border-destructive text-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
});

type NoticeProps = React.ComponentProps<"div"> &
  VariantProps<typeof noticeVariants>;

export function Notice({ className, tone, ...props }: NoticeProps) {
  return (
    <div className={cn(noticeVariants({ tone }), className)} {...props} />
  );
}
```

## Checklist

- [ ] No existing primitive was reimplemented.
- [ ] Only theme tokens are used for color.
- [ ] It works on small screens and in dark mode.
- [ ] Focus is visible, and icon-only buttons have an accessible name.
