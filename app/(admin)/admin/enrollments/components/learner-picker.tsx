"use client";

import { PeoplePicker } from "@/components/data-entry/people-picker";
import { usePeople } from "@/features/users/queries";

const MAX_LEARNERS = 500;

interface LearnerPickerProps {
  value: readonly string[];
  onChange: (ids: string[]) => void;
  error?: string | undefined;
}

/** Every learner in the organization who can still sign in. */
export function LearnerPicker(props: LearnerPickerProps) {
  const { data } = usePeople({ role: "learner", sort: "name", pageSize: MAX_LEARNERS });
  const people = data?.results
    .filter((person) => person.status !== "deactivated")
    .map(({ id, name, email, status }) => ({ id, name, email, note: status === "invited" ? "Invited" : undefined }));

  return <PeoplePicker people={people} {...props} />;
}
