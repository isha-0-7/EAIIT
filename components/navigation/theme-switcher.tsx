"use client";

import { Palette } from "lucide-react";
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
      <DropdownMenuContent align="end" className="w-96 p-2">
        <DropdownMenuRadioGroup aria-label="Theme" value={findTheme(theme).name} onValueChange={(value: string) => setTheme(value)}>
          {MODES.map(({ mode, label: heading }) => (
            <DropdownMenuGroup key={mode}>
              <DropdownMenuLabel>{heading}</DropdownMenuLabel>
              <div className="grid grid-cols-3 gap-1">
                {THEMES.filter((item) => item.mode === mode).map(({ name, label }) => (
                  // The menu stays open, so people can compare themes.
                  <DropdownMenuRadioItem
                    key={name}
                    value={name}
                    closeOnClick={false}
                    className="flex-col justify-start gap-1.5 rounded-xl p-1.5 text-center text-xs leading-tight data-checked:font-semibold [&>[data-slot$=indicator]]:hidden"
                  >
                    <ThemePreview
                      theme={name}
                      className="ring-1 ring-foreground/15 in-data-checked:ring-2 in-data-checked:ring-foreground"
                    />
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
