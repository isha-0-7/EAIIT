"use client";

import { Ellipsis, Link2, Pencil, Send, UserRoundCheck, UserRoundX } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Person } from "@/features/users/types";
import { getErrorMessage } from "@/lib/api/types";

import { useResendInvite, useUpdateUser } from "../data/mutations";
import { copyInviteLink } from "./copy-invite-link";

interface UserActionsProps {
  person: Person;
  isSelf: boolean;
  onEdit: () => void;
}

export function UserActions({ person, isSelf, onEdit }: UserActionsProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const resend = useResendInvite();
  const update = useUpdateUser();
  const { inviteLink } = person;

  if (isSelf) return <span className="pr-2 text-xs text-muted-foreground">You</span>;

  const onError = (error: Error) => toast.error(getErrorMessage(error));
  const setStatus = (status: "active" | "deactivated") =>
    update.mutate(
      { id: person.id, status },
      {
        onSuccess: () => toast.success(`${person.name} ${status === "active" ? "activated" : "deactivated"}`),
        onError,
        onSettled: () => setIsConfirming(false),
      },
    );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${person.name}`} />}>
          <Ellipsis />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem className="py-2" onClick={onEdit}>
            <Pencil /> Edit role and manager
          </DropdownMenuItem>
          {person.status === "invited" ? (
            <DropdownMenuItem
              className="py-2"
              onClick={() =>
                resend.mutate(person.id, { onSuccess: () => toast.success("New invitation created"), onError })
              }
            >
              <Send /> Resend invitation
            </DropdownMenuItem>
          ) : null}
          {inviteLink ? (
            <DropdownMenuItem className="py-2" onClick={() => void copyInviteLink(inviteLink)}>
              <Link2 /> Copy invitation link
            </DropdownMenuItem>
          ) : null}
          {person.status === "active" ? (
            <DropdownMenuItem variant="destructive" className="py-2" onClick={() => setIsConfirming(true)}>
              <UserRoundX /> Deactivate
            </DropdownMenuItem>
          ) : null}
          {person.status === "deactivated" ? (
            <DropdownMenuItem className="py-2" onClick={() => setStatus("active")}>
              <UserRoundCheck /> Activate
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title={`Deactivate ${person.name}?`}
        description="They can't sign in until you activate them again. Their results and certificates are kept."
        confirmLabel="Deactivate"
        isDestructive
        isPending={update.isPending}
        onConfirm={() => setStatus("deactivated")}
      />
    </>
  );
}
