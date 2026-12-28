"use client";

import { useUrlState } from "@/lib/utils/use-url-state";

import { CohortDetails } from "./cohort-details";
import { CohortList } from "./cohort-list";

export function CohortsView() {
  const id = useUrlState().get("cohort");

  return id ? <CohortDetails key={id} id={id} /> : <CohortList />;
}
