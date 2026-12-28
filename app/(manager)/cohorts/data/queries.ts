"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Cohort } from "@/lib/validations/cohort";

import { cancelSession, deleteCohort, getCohortOptions, getCohorts, saveAttendance, saveCohort, saveSession } from "./api";

const cohortsQuery = queryOptions({
  queryKey: ["cohorts", "list"],
  queryFn: ({ signal }) => getCohorts(signal),
  staleTime: 0,
});

export const useCohorts = () => useQuery(cohortsQuery);

export const useCohortOptions = () =>
  useQuery({ queryKey: ["cohorts", "options"], queryFn: ({ signal }) => getCohortOptions(signal), staleTime: 0 });

/** Puts the changed cohort in the list, in order of name. */
function useCohortChanged() {
  const queryClient = useQueryClient();

  return (cohort: Cohort) =>
    queryClient.setQueryData(cohortsQuery.queryKey, (current) =>
      current && [...current.filter(({ id }) => id !== cohort.id), cohort].sort((a, b) => a.name.localeCompare(b.name)),
    );
}

export const useSaveCohort = () => useMutation({ mutationFn: saveCohort, onSuccess: useCohortChanged() });
export const useSaveSession = () => useMutation({ mutationFn: saveSession, onSuccess: useCohortChanged() });
export const useCancelSession = () => useMutation({ mutationFn: cancelSession, onSuccess: useCohortChanged() });
export const useSaveAttendance = () => useMutation({ mutationFn: saveAttendance, onSuccess: useCohortChanged() });

export function useDeleteCohort() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCohort,
    onSuccess: ({ id }) => queryClient.setQueryData(cohortsQuery.queryKey, (current) => current?.filter((cohort) => cohort.id !== id)),
  });
}
