"use client";

import { Plus, SearchX } from "lucide-react";
import { useState } from "react";

import { TextareaField, TextField } from "@/components/data-entry/field";
import { FilterBar, SearchFilter } from "@/components/data-entry/filters";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { termInput } from "@/lib/validations/activity-responses";
import { getFieldErrors } from "@/lib/validations/text";

import { EntryDrawer } from "./entry-drawer";
import type { ActivityProps } from "./types";

const EMPTY = { term: "", definition: "" };

export function GlossaryActivity({ activity, session }: ActivityProps<"glossary">) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [entry, setEntry] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const change = (values: Partial<typeof EMPTY>) => {
    setEntry({ ...entry, ...values });
    setErrors({});
  };
  const add = () => {
    const problems = getFieldErrors(termInput, entry);
    setErrors(problems);
    if (Object.keys(problems).length) return;
    session.send({ type: "glossary", ...entry }, () => {
      setIsOpen(false);
      setEntry(EMPTY);
    });
  };
  const added = session.responses.flatMap(({ id, userName, data }) => (data.type === "glossary" ? [{ ...data, id, author: userName }] : []));
  const needle = search.trim().toLowerCase();
  const entries = [...activity.entries.map((item) => ({ ...item, author: null })), ...added]
    .filter((item) => `${item.term} ${item.definition}`.toLowerCase().includes(needle))
    .sort((a, b) => a.term.localeCompare(b.term));

  return (
    <div className="space-y-4">
      <FilterBar
        action={
          activity.allowLearnerEntries ? (
            <Button disabled={session.isPreview} onClick={() => setIsOpen(true)}>
              <Plus /> Add a term
            </Button>
          ) : null
        }
      >
        <SearchFilter label="Search terms" value={search} onChange={setSearch} />
      </FilterBar>
      {entries.length ? (
        <dl className="divide-y rounded-xl border">
          {entries.map((item) => (
            <div key={item.id} className="px-4 py-3 text-sm">
              <dt className="font-semibold break-words">{item.term}</dt>
              <dd className="mt-0.5 break-words whitespace-pre-line text-muted-foreground">{item.definition}</dd>
              {item.author ? <dd className="mt-1 text-xs text-muted-foreground">Added by {item.author}</dd> : null}
            </div>
          ))}
        </dl>
      ) : (
        <EmptyState icon={SearchX} title={needle ? "No terms match" : "No terms yet"} className="py-8" />
      )}
      <EntryDrawer
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Add a term"
        description="Everyone who takes this course can see it."
        submitLabel="Add term"
        session={session}
        onSubmit={add}
      >
        <TextField label="Term" isRequired error={errors.term} value={entry.term} onChange={(event) => change({ term: event.target.value })} />
        <TextareaField label="Definition" isRequired rows={4} error={errors.definition} value={entry.definition} onChange={(event) => change({ definition: event.target.value })} />
      </EntryDrawer>
    </div>
  );
}
