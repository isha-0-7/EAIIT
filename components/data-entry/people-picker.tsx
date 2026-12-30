"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { RowsSkeleton } from "@/components/feedback/skeletons";
import { plural } from "@/lib/utils/format";

import { TextInput } from "./text-input";

export interface PickerPerson {
  id: string;
  name: string;
  email: string;
  /** A short remark at the end of the row, such as “Invited”. */
  note?: string | undefined;
}

interface PeoplePickerProps {
  /** Undefined while they load. */
  people: readonly PickerPerson[] | undefined;
  value: readonly string[];
  onChange: (ids: string[]) => void;
  error?: string | undefined;
  /** Shown when there is nobody to choose from. */
  emptyText?: string;
}

/** Learners to tick, with a search and “select all”. The list takes the height that is left in a `flex-col` parent. */
export function PeoplePicker({ people, value, onChange, error, emptyText = "No learners match" }: PeoplePickerProps) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const visible = (people ?? []).filter((person) => `${person.name} ${person.email}`.toLowerCase().includes(term));
  const selected = new Set(value);
  const isAllSelected = visible.length > 0 && visible.every((person) => selected.has(person.id));

  const toggle = (ids: readonly string[], isOn: boolean) => {
    const next = new Set(value);
    for (const id of ids) {
      if (isOn) next.add(id);
      else next.delete(id);
    }
    onChange([...next]);
  };

  return (
    <fieldset className="flex min-h-80 min-w-0 flex-1 flex-col">
      <legend className="mb-1.5 text-sm font-semibold">Learners <span aria-hidden className="text-critical">*</span></legend>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-input">
        <TextInput type="search" aria-label="Search learners" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} className="shrink-0 rounded-none border-0 border-b" />
        {people ? (
          <>
            <label className="flex shrink-0 cursor-pointer items-center gap-3 border-b bg-muted px-3 py-2.5 text-sm font-semibold">
              <Checkbox checked={isAllSelected} disabled={!visible.length} onCheckedChange={(isOn) => toggle(visible.map((person) => person.id), isOn)} />
              Select all {term ? "results" : "learners"}
              <span className="ml-auto font-normal text-muted-foreground" aria-live="polite">{value.length} selected</span>
            </label>
            <ul className="min-h-0 flex-1 overflow-y-auto" aria-label={plural(visible.length, "learner")}>
              {visible.map((person) => (
                <li key={person.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm hover:bg-accent">
                    <Checkbox checked={selected.has(person.id)} onCheckedChange={(isOn) => toggle([person.id], isOn)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{person.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{person.email}</span>
                    </span>
                    {person.note ? <span className="text-xs text-muted-foreground">{person.note}</span> : null}
                  </label>
                </li>
              ))}
              {visible.length ? null : <li className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</li>}
            </ul>
          </>
        ) : (
          <div className="p-3"><RowsSkeleton rows={6} mediaClassName="size-4 rounded-sm" /></div>
        )}
      </div>
      {error ? <p role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-critical">{error}</p> : null}
    </fieldset>
  );
}
