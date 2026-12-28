"use client";

import { PeoplePicker } from "@/components/data-entry/people-picker";

import { useAssignableLearners } from "../queries";

interface LearnerPickerProps {
  value: readonly string[];
  onChange: (ids: string[]) => void;
  error?: string | undefined;
}

/** Every learner in the organization who can still sign in. */
export function LearnerPicker(props: LearnerPickerProps) {
  const { data } = useAssignableLearners();
  const people = data?.map(({ isInvited, ...person }) => ({ ...person, note: isInvited ? "Invited" : undefined }));

  return <PeoplePicker people={people} {...props} />;
}
