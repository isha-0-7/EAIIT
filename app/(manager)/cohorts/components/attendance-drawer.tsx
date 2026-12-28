"use client";

import { useState } from "react";
import { toast } from "sonner";

import { UserCell } from "@/components/data-display/user-avatar";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils/format";
import type { Attendance, CohortMember, CohortSession } from "@/lib/validations/cohort";

import { useSaveAttendance } from "../data/queries";

const CHOICES: { value: Attendance; label: string }[] = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
];

interface AttendanceDrawerProps {
  session: CohortSession | undefined;
  members: readonly CohortMember[];
  onClose: () => void;
}

export function AttendanceDrawer({ session, members, onClose }: AttendanceDrawerProps) {
  return (
    <Drawer open={session !== undefined} onOpenChange={(open) => !open && onClose()}>
      {session ? <AttendanceForm key={session.id} session={session} members={members} onDone={onClose} /> : null}
    </Drawer>
  );
}

function AttendanceForm({ session, members, onDone }: { session: CohortSession; members: readonly CohortMember[]; onDone: () => void }) {
  const save = useSaveAttendance();
  const [attendance, setAttendance] = useState(session.attendance);

  return (
    <>
      <DrawerHeader title="Attendance" description={`${session.title}, ${formatDateTime(session.startsAt)}`} />
      <DrawerForm
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ sessionId: session.id, attendance }, {
            onSuccess: () => {
              onDone();
              toast.success("Attendance saved");
            },
          });
        }}
      >
        <DrawerBody className="space-y-4">
          {save.isError ? <Notice tone="critical">{getErrorMessage(save.error)}</Notice> : null}
          <Button type="button" variant="outline" onClick={() => setAttendance({ ...attendance, ...Object.fromEntries(members.map(({ id }) => [id, "present" as const])) })}>
            Mark everyone present
          </Button>
          <ul className="divide-y rounded-xl border border-(--card-border)">
            {members.map(({ id, name }) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <UserCell name={name} />
                <fieldset className="flex gap-1.5">
                  <legend className="sr-only">{name}</legend>
                  {CHOICES.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex h-9 cursor-pointer items-center rounded-lg border border-input px-3 text-sm font-medium transition-colors hover:bg-accent has-checked:border-button has-checked:bg-button has-checked:text-button-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                    >
                      <input type="radio" name={`attendance-${id}`} checked={attendance[id] === value} onChange={() => setAttendance({ ...attendance, [id]: value })} className="sr-only" />
                      {label}
                    </label>
                  ))}
                </fieldset>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save attendance"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}
