import { redirect } from "next/navigation";

/** A separate manager view is planned for R1.1. R1 has the report only. */
export default function AssignmentsPage() {
  redirect("/reports?view=courses");
}
