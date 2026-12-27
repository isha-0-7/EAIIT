"use client";

import { SelectField } from "@/components/data-entry/field";
import { usePeople } from "@/features/users/queries";

const NONE = "none";

interface ManagerFieldProps {
  value: string | null;
  onChange: (value: string | null) => void;
}

export function ManagerField({ value, onChange }: ManagerFieldProps) {
  const { data } = usePeople({ role: "manager", status: "active", sort: "name", pageSize: 100 });
  const options = [
    { value: NONE, label: "No manager" },
    ...(data?.results ?? []).map((person) => ({ value: person.id, label: person.name })),
  ];

  return (
    <SelectField
      label="Manager"
      hint="Managers see this person in their completion report"
      options={options}
      value={value ?? NONE}
      disabled={!data}
      onChange={(next) => onChange(next === NONE || !next ? null : next)}
    />
  );
}
