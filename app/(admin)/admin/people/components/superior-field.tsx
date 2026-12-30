"use client";

import { SelectField } from "@/components/data-entry/field";
import { usePeople } from "@/features/users/queries";
import type { Person } from "@/features/users/types";

const NONE = "none";

export interface Superior {
  managerId: string | null;
  reviewerId: string | null;
}

interface SuperiorFieldProps {
  role: string;
  value: Superior;
  onChange: (value: Superior) => void;
}

/** Learners and reviewers report to a manager, and authors to a reviewer. Nobody else reports to anyone. */
export function SuperiorField({ role, value, onChange }: SuperiorFieldProps) {
  if (role === "author") {
    return (
      <PersonField
        role="reviewer"
        label="Reviewer"
        noneLabel="No reviewer"
        value={value.reviewerId}
        onChange={(reviewerId) => onChange({ managerId: null, reviewerId })}
        getHint={(reviewer) =>
          !reviewer
            ? "Authors can't submit a course without a reviewer"
            : reviewer.managerName
              ? `Reviews this author's courses. Both are in ${reviewer.managerName}'s team`
              : "Reviews this author's courses. This reviewer doesn't have a manager yet"
        }
      />
    );
  }
  if (role !== "learner" && role !== "reviewer") return null;

  return (
    <PersonField
      role="manager"
      label="Manager"
      noneLabel="No manager"
      value={value.managerId}
      onChange={(managerId) => onChange({ managerId, reviewerId: null })}
      getHint={() => (role === "learner" ? "Managers see this person in their dashboard, and answer their queries" : "Managers see this reviewer and their authors in their dashboard")}
    />
  );
}

interface PersonFieldProps {
  role: "manager" | "reviewer";
  label: string;
  noneLabel: string;
  value: string | null;
  onChange: (value: string | null) => void;
  getHint: (selected: Person | undefined) => string;
}

function PersonField({ role, label, noneLabel, value, onChange, getHint }: PersonFieldProps) {
  const { data, isError } = usePeople({ role, status: "active", sort: "name", pageSize: 100 });
  const people = data?.results ?? [];
  const selected = people.find(({ id }) => id === value);

  return (
    <SelectField
      label={label}
      error={isError ? `We couldn't load the list of ${role}s. Close this and try again` : undefined}
      hint={data ? getHint(selected) : undefined}
      options={[{ value: NONE, label: noneLabel }, ...people.map(({ id, name }) => ({ value: id, label: name }))]}
      // Someone who was deactivated isn't in the list any more.
      value={selected ? selected.id : NONE}
      disabled={!data}
      onChange={(next) => onChange(next === NONE || !next ? null : next)}
    />
  );
}
