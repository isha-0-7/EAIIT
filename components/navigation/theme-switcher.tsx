"use client";

import { Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { THEME_ATTRIBUTES, THEMES, type ThemeName } from "@/lib/constants/themes";

const DETAILS: Record<ThemeName, { label: string; icon: LucideIcon; swatch: string }> = {
  light: { label: "Light", icon: Sun, swatch: "bg-[linear-gradient(135deg,#fff_50%,#0b7a71_50%)]" },
  dark: { label: "Dark", icon: Moon, swatch: "bg-[linear-gradient(135deg,#10141c_50%,#0d8276_50%)]" },
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Change theme" />}>
        {/* CSS picks the icon, so the server doesn't have to know the theme. */}
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuRadioGroup value={THEME_ATTRIBUTES[theme ?? ""] ?? theme} onValueChange={(value: string) => setTheme(value)}>
          {THEMES.map((name) => {
            const { label, swatch } = DETAILS[name];
            return (
              <DropdownMenuRadioItem key={name} value={name} className="py-2">
                <span aria-hidden className={`size-5 rounded-full border ${swatch}`} />
                {label}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

