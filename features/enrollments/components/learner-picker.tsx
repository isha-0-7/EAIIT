"use client";

import { PeoplePicker } from "@/components/data-entry/people-picker";
import { ErrorState } from "@/components/feedback/error-state";

import { useAssignableLearners } from "../queries";

interface LearnerPickerProps {
  value: readonly string[];
  onChange: (ids: string[]) => void;
  error?: string | undefined;
}

/** Every learner in the organization who can still sign in. */
export function LearnerPicker(props: LearnerPickerProps) {
  const { data, isError, error, refetch } = useAssignableLearners();
  if (isError && !data) return <ErrorState error={error} onRetry={() => void refetch()} />;
  const people = data?.map(({ isInvited, ...person }) => ({ ...person, note: isInvited ? "Invited" : undefined }));

  return <PeoplePicker people={people} {...props} />;
}
