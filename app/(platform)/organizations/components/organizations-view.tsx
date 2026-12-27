"use client";

import { useUrlState } from "@/lib/utils/use-url-state";

import { OrganizationDetails } from "./organization-details";
import { OrganizationList } from "./organization-list";

/** `?org=` opens one organization. Without it, the list is shown. */
export function OrganizationsView() {
  const id = useUrlState().get("org");

  return id ? <OrganizationDetails key={id} id={id} /> : <OrganizationList />;
}
