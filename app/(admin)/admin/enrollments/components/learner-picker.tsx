"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePeople } from "@/features/users/queries";
import { plural } from "@/lib/utils/format";

const MAX_LEARNERS = 500;

interface LearnerPickerProps {
  value: readonly string[];
  onChange: (ids: string[]) => void;
  error?: string | undefined;
}

export function LearnerPicker({ value, onChange, error }: LearnerPickerProps) {
  const [search, setSearch] = useState("");
  const { data } = usePeople({ role: "learner", sort: "name", pageSize: MAX_LEARNERS });
  const term = search.trim().toLowerCase();
  const learners = (data?.results ?? [])
    .filter((person) => person.status !== "deactivated")
    .filter((person) => `${person.name} ${person.email}`.toLowerCase().includes(term));
  const selected = new Set(value);
  const isAllSelected = learners.length > 0 && learners.every((person) => selected.has(person.id));

  const toggle = (ids: readonly string[], isOn: boolean) => {
    const next = new Set(value);
    for (const id of ids) {
      if (isOn) next.add(id);
      else next.delete(id);
    }
    onChange([...next]);
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm font-semibold">Learners</legend>
      <div className="overflow-hidden rounded-xl border border-input">
        <Input type="search" aria-label="Search learners" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} className="rounded-none border-0 border-b" />
        {data ? (
          <>
            <label className="flex cursor-pointer items-center gap-3 border-b bg-muted px-3 py-2.5 text-sm font-semibold">
              <Checkbox checked={isAllSelected} disabled={!learners.length} onCheckedChange={(isOn) => toggle(learners.map((person) => person.id), isOn)} />
              Select all {term ? "results" : "learners"}
              <span className="ml-auto font-normal text-muted-foreground" aria-live="polite">{value.length} selected</span>
            </label>
            <ul className="max-h-[max(14rem,calc(100dvh-36rem))] overflow-y-auto" aria-label={plural(learners.length, "learner")}>
              {learners.map((person) => (
                <li key={person.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-sm hover:bg-accent">
                    <Checkbox checked={selected.has(person.id)} onCheckedChange={(isOn) => toggle([person.id], isOn)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{person.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{person.email}</span>
                    </span>
                    {person.status === "invited" ? <span className="text-xs text-muted-foreground">Invited</span> : null}
                  </label>
                </li>
              ))}
              {learners.length ? null : <li className="px-3 py-6 text-center text-sm text-muted-foreground">No learners match</li>}
            </ul>
          </>
        ) : (
          <Skeleton className="m-3 h-32" />
        )}
      </div>
      {error ? <p role="alert" className="mt-1.5 text-[0.8125rem] font-medium text-critical">{error}</p> : null}
    </fieldset>
  );
}
