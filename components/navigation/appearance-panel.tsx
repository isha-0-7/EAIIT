"use client";

import { Check } from "lucide-react";
import { useId } from "react";

import { Panel } from "@/components/design-system/panel";
import { THEMES } from "@/lib/constants/themes";
import { cn } from "@/lib/utils";

import { THEME_MODES } from "./theme-modes";
import { ThemePreview } from "./theme-preview";
import { useAppearance } from "./use-appearance";

const SHADES = [
  { shade: "light", label: "Light themes" },
  { shade: "dark", label: "Dark themes" },
] as const;

const FOCUS = "has-focus-visible:ring-3 has-focus-visible:ring-ring/50";

/** Every theme, and whether to follow the device. This browser remembers the choice. */
export function AppearancePanel() {
  const { theme, mode, setMode, pickTheme } = useAppearance();
  const id = useId();

  return (
    <div className="space-y-6">
      <Panel title="Mode" description="System follows your device. This applies to you in this browser only.">
        <div role="radiogroup" aria-label="Mode" className="grid gap-3 sm:grid-cols-3">
          {THEME_MODES.map(({ value, label, icon: Icon }) => (
            <label key={value} className={cn("flex h-12 cursor-pointer items-center gap-2.5 rounded-xl border-2 px-4 font-semibold hover:bg-accent/50", FOCUS, mode === value && "border-primary-strong bg-primary-soft text-primary-ink")}>
              <input type="radio" name={`${id}-mode`} value={value} checked={mode === value} onChange={() => setMode(value)} className="sr-only" />
              <Icon aria-hidden className="size-4" /> {label}
            </label>
          ))}
        </div>
      </Panel>
      <Panel title="Themes" description="Light, Dark and System use the theme you picked last for that mode.">
        <div role="radiogroup" aria-label="Theme" className="space-y-6">
          {SHADES.map(({ shade, label: heading }) => (
            <div key={shade} className="space-y-3">
              <h3 className="text-sm font-semibold">{heading}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {THEMES.filter((item) => item.mode === shade).map(({ name, label }) => (
                  <label key={name} className={cn("relative flex cursor-pointer flex-col gap-2 rounded-xl border-2 border-transparent p-2 text-center text-sm hover:bg-accent/50", FOCUS, theme === name && "border-primary-strong bg-primary-soft font-semibold text-primary-ink")}>
                    <input type="radio" name={`${id}-theme`} value={name} checked={theme === name} onChange={() => pickTheme(name)} className="sr-only" />
                    <ThemePreview theme={name} className="h-20 ring-1 ring-foreground/15" />
                    {theme === name ? (
                      <span aria-hidden className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-primary-strong ring-2 ring-card">
                        <Check className="size-3 stroke-popover" strokeWidth={3.5} />
                      </span>
                    ) : null}
                    {label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
