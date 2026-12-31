"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { SelectField, type Option } from "@/components/data-entry/field";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { approveJoinInput, type ApproveJoinInput, type JoinRequest } from "@/lib/validations/sign-up";

import { useApproveJoin } from "../data/mutations";
import { SuperiorField } from "./superior-field";

interface ApproveDrawerProps {
  request: JoinRequest | null;
  roles: readonly Option[];
  onClose: () => void;
}

export function ApproveDrawer({ request, roles, onClose }: ApproveDrawerProps) {
  return (
    <Drawer open={request !== null} onOpenChange={(open) => !open && onClose()}>
      {request ? <ApproveForm key={request.id} request={request} roles={roles} onDone={onClose} /> : null}
    </Drawer>
  );
}

function ApproveForm({ request, roles, onDone }: { request: JoinRequest; roles: readonly Option[]; onDone: () => void }) {
  const approve = useApproveJoin();
  const { control, setValue, handleSubmit, formState } = useForm<ApproveJoinInput>({
    resolver: zodResolver(approveJoinInput),
    defaultValues: { role: request.role, managerId: null, reviewerId: null },
  });
  const [role, managerId, reviewerId] = useWatch({ control, name: ["role", "managerId", "reviewerId"] });

  const submit = handleSubmit((values) =>
    approve.mutate(
      { id: request.id, ...values },
      {
        onSuccess: () => {
          toast.success(`${request.name} can now sign in`);
          onDone();
        },
      },
    ),
  );

  return (
    <>
      <DrawerHeader title={`Approve ${request.name}`} description={request.email} />
      <DrawerForm onSubmit={submit}>
        <DrawerBody>
          {approve.isError ? <Notice tone="critical">{getErrorMessage(approve.error)}</Notice> : null}
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <SelectField
                label="Role"
                isRequired
                hint="They asked for this role. Change it if it isn't right"
                options={roles}
                value={field.value}
                onChange={field.onChange}
                error={formState.errors.role?.message}
              />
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
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={approve.isPending}>
            {approve.isPending ? "Approving…" : "Approve"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}
