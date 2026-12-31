"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Link2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { SelectField, TextField, type Option } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import type { Person } from "@/features/users/types";
import { getErrorMessage } from "@/lib/api/types";
import { IS_DEMO } from "@/lib/constants/demo";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { inviteUserInput, type InviteUserInput } from "@/lib/validations/user";

import { useInviteUser } from "../data/mutations";
import { copyInviteLink } from "./copy-invite-link";
import { JoinCode } from "./join-code";
import { SuperiorField } from "./superior-field";

interface InviteDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: readonly Option[];
}

export function InviteDrawer({ open, onOpenChange, roles }: InviteDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
            <InviteForm roles={roles} onDone={() => onOpenChange(false)} />
    </Drawer>
  );
}

function InviteForm({ roles, onDone }: { roles: readonly Option[]; onDone: () => void }) {
  const invite = useInviteUser();
  const { register, control, setValue, handleSubmit, reset, formState } = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserInput),
    defaultValues: { name: "", email: "", role: "learner", managerId: null, reviewerId: null },
  });
  const { errors } = formState;
  const [role, managerId, reviewerId] = useWatch({ control, name: ["role", "managerId", "reviewerId"] });

  if (invite.data) {
    const inviteAnother = () => {
      reset();
      invite.reset();
    };
    return <Invited person={invite.data} onDone={onDone} onAnother={inviteAnother} />;
  }

  return (
    <>
      <DrawerHeader title="Invite a person" description="They set their own password and verify their identity before they start." />
      <DrawerForm onSubmit={handleSubmit((values) => invite.mutate(values))}>
        <DrawerBody>
          {invite.isError ? <Notice tone="critical">{getErrorMessage(invite.error)}</Notice> : null}
          <TextField label="Full name" isRequired maxLength={TEXT_LIMITS.name} autoComplete="off" error={errors.name?.message} {...register("name")} />
          <TextField label="Work email" isRequired type="email" autoComplete="off" error={errors.email?.message} {...register("email")} />
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <SelectField label="Role" isRequired options={roles} value={field.value} onChange={field.onChange} error={errors.role?.message} />
            )}
          />
          <SuperiorField
            role={role}
            value={{ managerId, reviewerId }}
            onChange={(value) => {
              setValue("managerId", value.managerId);
              setValue("reviewerId", value.reviewerId);
            }}
          />
          <JoinCode />
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={invite.isPending}>
            {invite.isPending ? "Inviting…" : "Invite person"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}

interface InvitedProps {
  person: Person;
  onDone: () => void;
  onAnother: () => void;
}

function Invited({ person, onDone, onAnother }: InvitedProps) {
  const { inviteLink } = person;

  return (
    <>
      <DrawerHeader
        title={`${person.name} is invited`}
        description={
          IS_DEMO
            ? "This demo doesn't send email. Copy the link to try the invitation yourself."
            : `We sent an invitation to ${person.email}.`
        }
      />
      <DrawerBody>
        {inviteLink ? (
          <div className="space-y-2">
            <code className="block rounded-lg bg-muted p-3 text-xs break-all">{inviteLink}</code>
            <Button variant="outline" onClick={() => void copyInviteLink(inviteLink)}>
              <Link2 /> Copy invitation link
            </Button>
          </div>
        ) : null}
      </DrawerBody>
      <DrawerFooter>
        <Button variant="outline" onClick={onAnother}>Invite another</Button>
        <Button onClick={onDone}>Done</Button>
      </DrawerFooter>
    </>
  );
}
