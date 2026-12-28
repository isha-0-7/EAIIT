"use client";

import { Check, Palette } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { findTheme, THEMES } from "@/lib/constants/themes";

import { ThemePreview } from "./theme-preview";

const MODES = [
  { mode: "light", label: "Light themes" },
  { mode: "dark", label: "Dark themes" },
] as const;

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Change theme" />}>
        <Palette />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-w-[calc(100vw-1.5rem)] p-2 sm:w-[34rem]">
        <DropdownMenuRadioGroup aria-label="Theme" value={findTheme(theme).name} onValueChange={(value: string) => setTheme(value)}>
          {MODES.map(({ mode, label: heading }) => (
            <DropdownMenuGroup key={mode}>
              <DropdownMenuLabel>{heading}</DropdownMenuLabel>
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                {THEMES.filter((item) => item.mode === mode).map(({ name, label }) => (
                  // The menu stays open, so people can compare themes.
                  <DropdownMenuRadioItem
                    key={name}
                    value={name}
                    closeOnClick={false}
                    className="flex-col justify-start gap-1.5 rounded-xl border-2 border-transparent p-1.5 text-center text-xs leading-tight data-checked:border-primary-strong data-checked:bg-primary-soft data-checked:font-semibold data-checked:text-primary-ink data-checked:focus:bg-primary-soft data-checked:focus:text-primary-ink [&>[data-slot$=indicator]]:hidden"
                  >
                    <ThemePreview
                      theme={name}
                      className="ring-1 ring-foreground/15"
                    />
                    <span aria-hidden className="absolute -top-1.5 -right-1.5 hidden size-5 place-items-center rounded-full bg-primary-strong ring-2 ring-popover in-data-checked:grid">
                      <Check className="size-3 stroke-popover" strokeWidth={3.5} />
                    </span>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </div>
            </DropdownMenuGroup>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
