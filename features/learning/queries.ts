import { queryOptions, useQuery } from "@tanstack/react-query";

import { getCatalog, getMyAssignments } from "./api";

export const learningQueries = {
  /** Every query that changes with a learner's progress. */
  all: () => ["learning"] as const,
  assignments: () =>
    queryOptions({
      queryKey: [...learningQueries.all(), "assignments"],
      queryFn: ({ signal }) => getMyAssignments(signal),
      staleTime: 0,
    }),
};

export const useMyAssignments = () => useQuery(learningQueries.assignments());

export const useCatalog = () =>
  useQuery({ queryKey: ["catalog"], queryFn: ({ signal }) => getCatalog(signal), staleTime: 0 });
