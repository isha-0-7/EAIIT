"use client";

import { useState } from "react";
import { toast } from "sonner";

import { SelectField, type Option } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import type { Person } from "@/features/users/types";
import { getErrorMessage } from "@/lib/api/types";
import { inviteUserInput } from "@/lib/validations/user";

import { useUpdateUser } from "../data/mutations";
import { ManagerField } from "./manager-field";

interface EditUserDrawerProps {
  person: Person | null;
  onClose: () => void;
  roles: readonly Option[];
}

export function EditUserDrawer({ person, onClose, roles }: EditUserDrawerProps) {
  return (
    <Drawer open={person !== null} onOpenChange={(open) => !open && onClose()}>
            {person ? <EditForm key={person.id} person={person} roles={roles} onDone={onClose} /> : null}
    </Drawer>
  );
}

function EditForm({ person, roles, onDone }: { person: Person; roles: readonly Option[]; onDone: () => void }) {
  const [role, setRole] = useState<string>(person.role);
  const [managerId, setManagerId] = useState(person.managerId);
  const update = useUpdateUser();
  const isChanged = role !== person.role || managerId !== person.managerId;

  const save = () => {
    const parsed = inviteUserInput.shape.role.safeParse(role);
    if (!parsed.success) return;
    update.mutate(
      { id: person.id, role: parsed.data, managerId },
      {
        onSuccess: () => {
          toast.success(`${person.name} updated`);
          onDone();
        },
      },
    );
  };

  return (
    <>
      <DrawerHeader title={`Edit ${person.name}`} description={person.email} />
      <DrawerForm
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <DrawerBody>
          {update.isError ? <Notice tone="critical">{getErrorMessage(update.error)}</Notice> : null}
          <SelectField label="Role" hint="Role changes are recorded in the audit log" options={roles} value={role} onChange={setRole} />
          <ManagerField value={managerId} onChange={setManagerId} />
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={!isChanged || update.isPending}>
            {update.isPending ? "Saving…" : "Save changes"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}
