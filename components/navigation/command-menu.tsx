"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { NavItem } from "./nav-types";
import { THEME_MODES } from "./theme-modes";
import { useAppearance } from "./use-appearance";

/** Quick navigation, opened with Ctrl K or Command K. */
export function CommandMenu({ items }: { items: readonly NavItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const { setMode } = useAppearance();
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      // Inside the lesson editor, the same keys add a link.
      if (event.target instanceof Element && event.target.closest(".ProseMirror")) return;
      event.preventDefault();
      setIsOpen((open) => !open);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const run = (action: () => void) => {
    setIsOpen(false);
    action();
  };

  return (
    <>
      <Button
        variant="outline"
        aria-label="Go to a page"
        onClick={() => setIsOpen(true)}
        className="size-10 bg-field p-0 text-muted-foreground xl:w-56 xl:justify-start xl:px-3"
      >
        <Search />
        <span className="hidden xl:inline">Go to…</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 text-xs xl:inline">Ctrl K</kbd>
      </Button>
      <CommandDialog open={isOpen} onOpenChange={setIsOpen} title="Go to" description="Search pages and themes">
        <Command>
          <CommandInput placeholder="Search pages and themes" />
          <CommandList>
            <CommandEmpty>Nothing matches your search.</CommandEmpty>
            <CommandGroup heading="Pages">
              {items.map(({ label, href, icon: Icon }) => (
                <CommandItem key={href} onSelect={() => run(() => router.push(href))}>
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Theme">
              {THEME_MODES.map(({ value, label, icon: Icon }) => (
                <CommandItem key={value} value={`${label} theme`} onSelect={() => run(() => setMode(value))}>
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
