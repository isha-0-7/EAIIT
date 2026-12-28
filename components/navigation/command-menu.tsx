"use client";

import { Search } from "lucide-react";
import { useTheme } from "next-themes";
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
import { THEMES } from "@/lib/constants/themes";

import type { NavItem } from "./nav-types";

/** Quick navigation, opened with Ctrl K or Command K. */
export function CommandMenu({ items }: { items: readonly NavItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const { setTheme } = useTheme();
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
              {THEMES.map(({ name, label }) => (
                <CommandItem key={name} value={`${label} theme`} onSelect={() => run(() => setTheme(name))}>
                  <span aria-hidden data-theme={name} className="flex size-5 overflow-hidden rounded-full border">
                    <span className="w-1/2 bg-sidebar" />
                    <span className="w-1/2 bg-primary" />
                  </span>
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
