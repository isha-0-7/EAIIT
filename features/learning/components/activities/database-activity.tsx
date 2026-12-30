"use client";

import { Database, Plus } from "lucide-react";
import { useState } from "react";

import { TextareaField, TextField } from "@/components/data-entry/field";
import { FilterBar, SearchFilter } from "@/components/data-entry/filters";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { plural } from "@/lib/utils/format";
import type { DatabaseField } from "@/lib/validations/activities";
import { findEntryProblem } from "@/lib/validations/activity-responses";

import { DatabaseEntries } from "./database-entries";
import { EntryDrawer } from "./entry-drawer";
import type { ActivityProps } from "./types";

const INPUT_TYPES = { text: "text", number: "number", date: "date", link: "url" } as const;

export function DatabaseActivity({ activity, session }: ActivityProps<"database">) {
  const { fields, minEntries } = activity;
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const add = () => {
    const problems = Object.fromEntries(fields.map((field) => [field.id, findEntryProblem(field, values[field.id])]));
    setErrors(problems);
    if (Object.values(problems).some(Boolean)) return;
    session.send({ type: "database", values }, () => {
      setIsOpen(false);
      setValues({});
    });
  };
  const missing = minEntries - session.responses.filter((response) => response.isMine).length;
  const needle = search.trim().toLowerCase();
  const matches = session.responses.filter(({ data }) => data.type === "database" && Object.values(data.values).join(" ").toLowerCase().includes(needle));

  return (
    <div className="space-y-4">
      <FilterBar
        action={
          <Button disabled={session.isPreview} onClick={() => setIsOpen(true)}>
            <Plus /> Add an entry
          </Button>
        }
      >
        <SearchFilter label="Search entries" value={search} onChange={setSearch} />
      </FilterBar>
      {missing > 0 ? <p className="text-sm text-muted-foreground">Add {plural(missing, minEntries === missing ? "entry" : "more entry", minEntries === missing ? "entries" : "more entries")} to complete this activity.</p> : null}
      {matches.length ? (
        <DatabaseEntries fields={fields} responses={matches} />
      ) : (
        <EmptyState icon={Database} title={needle ? "No entries match" : "No entries yet"} className="py-8" />
      )}
      <EntryDrawer
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Add an entry"
        description="Everyone who takes this course can see it."
        submitLabel="Add entry"
        session={session}
        onSubmit={add}
      >
        {fields.map((field) => (
          <EntryField
            key={field.id}
            field={field}
            error={errors[field.id]}
            value={values[field.id] ?? ""}
            onChange={(value) => {
              setValues((current) => ({ ...current, [field.id]: value }));
              setErrors((current) => ({ ...current, [field.id]: undefined }));
            }}
          />
        ))}
      </EntryDrawer>
    </div>
  );
}

interface EntryFieldProps {
  field: DatabaseField;
  error: string | undefined;
  value: string;
  onChange: (value: string) => void;
}

function EntryField({ field, error, value, onChange }: EntryFieldProps) {
  const { label, isRequired } = field;
  if (field.kind === "long") return <TextareaField label={label} isRequired={isRequired} error={error} rows={4} value={value} onChange={(event) => onChange(event.target.value)} />;

  return <TextField label={label} isRequired={isRequired} error={error} type={INPUT_TYPES[field.kind]} value={value} onChange={(event) => onChange(event.target.value)} />;
}
