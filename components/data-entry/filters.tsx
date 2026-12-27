"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Option } from "./field";

const SEARCH_DELAY_MS = 250;
const ALL = "all";

interface FilterBarProps {
  children: React.ReactNode;
  /** Main actions for the list, at the end of the row. */
  action?: React.ReactNode;
}

/** Sits above the list or table it filters, outside its panel. */
export function FilterBar({ children, action }: FilterBarProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
      {children}
      {action ? <div className="col-span-2 flex gap-2 *:flex-1 sm:ml-auto sm:*:flex-none">{action}</div> : null}
    </div>
  );
}

interface SearchFilterProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Search box that waits for a pause in typing before it reports a change. */
export function SearchFilter({ label, value, onChange }: SearchFilterProps) {
  const [text, setText] = useState(value);
  const [applied, setApplied] = useState(value);

  // Follows changes from outside, such as "Clear filters".
  if (value !== applied) {
    setApplied(value);
    setText(value);
  }

  useEffect(() => {
    if (text === applied) return;
    const timer = setTimeout(() => {
      setApplied(text);
      onChange(text);
    }, SEARCH_DELAY_MS);

    return () => clearTimeout(timer);
  }, [text, applied, onChange]);

  return (
    <div className="relative col-span-2 min-w-48 sm:flex-1 sm:max-w-72">
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="pl-9 [&::-webkit-search-cancel-button]:hidden"
      />
    </div>
  );
}

interface SelectFilterProps {
  label: string;
  /** Label of the choice that turns the filter off. */
  allLabel: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}

export function SelectFilter({ label, allLabel, options, value, onChange }: SelectFilterProps) {
  const items = [{ value: ALL, label: allLabel }, ...options];

  return (
    <Select items={items} value={value || ALL} onValueChange={(next) => onChange(!next || next === ALL ? "" : next)}>
      <SelectTrigger aria-label={label} className="w-full min-w-0 sm:w-auto sm:max-w-56 sm:min-w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface DateFilterProps {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}

/** Uses the native picker, which works best with touch and screen readers. */
export function DateFilter({ label, value, min, max, onChange }: DateFilterProps) {
  return (
    <label className="col-span-2 flex h-10 min-w-0 items-center gap-2 rounded-lg border border-input bg-field pl-3 text-sm focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <input
        type="date"
        value={value}
        min={min || undefined}
        max={max || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent pr-2 outline-none"
      />
    </label>
  );
}

export function ClearFilters({ isVisible, onClear }: { isVisible: boolean; onClear: () => void }) {
  if (!isVisible) return null;

  return (
    <Button variant="ghost" onClick={onClear} className="col-span-2">
      <X /> Clear filters
    </Button>
  );
}
