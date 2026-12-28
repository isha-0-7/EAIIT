"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { THEME_MODES } from "./theme-modes";
import { useAppearance } from "./use-appearance";

/** Light, dark, or whatever the device uses. The single themes are in the settings. */
export function ThemeSwitcher() {
  const { mode, setMode } = useAppearance();
  const Icon = THEME_MODES.find(({ value }) => value === mode)?.icon ?? THEME_MODES[0].icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Change theme" />}>
        <Icon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuRadioGroup aria-label="Theme" value={mode}>
          {THEME_MODES.map(({ value, label, icon: ItemIcon }) => (
            <DropdownMenuRadioItem key={value} value={value} closeOnClick className="h-10 gap-2.5 px-2.5" onClick={() => setMode(value)}>
              <ItemIcon /> {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
