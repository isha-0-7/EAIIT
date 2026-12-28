"use client";

import { Moon, Sun, type LucideIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { COLORS, THEME_ATTRIBUTES, THEMES, type ColorName, type ThemeName } from "@/lib/constants/themes";
import { useColor } from "@/lib/utils/use-color";

const DETAILS: Record<ThemeName, { label: string; icon: LucideIcon; swatch: string }> = {
  light: { label: "Light", icon: Sun, swatch: "bg-[linear-gradient(135deg,#fbfafd_50%,var(--primary)_50%)]" },
  dark: { label: "Dark", icon: Moon, swatch: "bg-[linear-gradient(135deg,#1b1724_50%,var(--primary)_50%)]" },
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const { color, setColor } = useColor();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Change theme and color" />}>
        {/* CSS picks the icon, so the server doesn't have to know the theme. */}
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuRadioGroup aria-label="Theme" className="grid grid-cols-2 gap-1" value={THEME_ATTRIBUTES[theme ?? ""] ?? theme} onValueChange={(value: string) => setTheme(value)}>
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
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Color</DropdownMenuLabel>
          <DropdownMenuRadioGroup aria-label="Color" className="grid grid-cols-2 gap-1" value={color} onValueChange={(value: ColorName) => setColor(value)}>
            {COLORS.map(({ name, label, swatch }) => (
              <DropdownMenuRadioItem key={name} value={name} closeOnClick={false} className="py-2">
                <span aria-hidden className="size-5 rounded-full border" style={{ background: swatch }} />
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

