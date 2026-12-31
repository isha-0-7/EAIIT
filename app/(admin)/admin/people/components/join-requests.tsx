"use client";

import { useState } from "react";
import { toast } from "sonner";

import { UserCell } from "@/components/data-display/user-avatar";
import type { Option } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Notice } from "@/components/feedback/notice";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { formatRelative } from "@/lib/utils/format";
import type { JoinRequest } from "@/lib/validations/sign-up";

import { useDeclineJoin } from "../data/mutations";
import { useJoinRequests } from "../data/queries";
import { ApproveDrawer } from "./approve-drawer";

/** People who signed up with the join code. Nothing shows when nobody waits. */
export function JoinRequests({ roles }: { roles: readonly Option[] }) {
  const [approving, setApproving] = useState<JoinRequest | null>(null);
  const [declining, setDeclining] = useState<JoinRequest | null>(null);
  const { data = [], isError, error, refetch } = useJoinRequests();
  const decline = useDeclineJoin();

  const confirmDecline = () => {
    if (!declining) return;
    decline.mutate(declining.id, {
      onSuccess: () => toast.success(`${declining.name}'s request declined`),
      onError: (failure) => toast.error(getErrorMessage(failure)),
      onSettled: () => setDeclining(null),
    });
  };

  return (
    <>
      {isError ? (
        <Notice
          tone="critical"
          title="We couldn't load the requests to join"
          action={<Button size="sm" variant="outline" onClick={() => void refetch()}>Try again</Button>}
        >
          {getErrorMessage(error)}
        </Notice>
      ) : null}
      {data.length ? (
        <Panel title="Requests to join" description="They can sign in once you approve them.">
          <ul aria-label="Requests to join" className="divide-y">
            {data.map((request) => (
              <li key={request.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3 first:pt-0 last:pb-0">
                <UserCell name={request.name} detail={request.email} />
                <p className="text-sm text-muted-foreground sm:ml-auto">
                  {ROLE_LABELS[request.role]}, asked {formatRelative(request.createdAt)}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" aria-label={`Decline ${request.name}`} onClick={() => setDeclining(request)}>Decline</Button>
                  <Button aria-label={`Approve ${request.name}`} onClick={() => setApproving(request)}>Approve</Button>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <ApproveDrawer request={approving} roles={roles} onClose={() => setApproving(null)} />
      <ConfirmDialog
        open={declining !== null}
        onOpenChange={(open) => !open && setDeclining(null)}
        title={`Decline ${declining?.name ?? "this request"}?`}
        description="Their request is removed and they can't sign in. They can ask again later."
        confirmLabel="Decline"
        isDestructive
        isPending={decline.isPending}
        onConfirm={confirmDecline}
      />
    </>
  );
}
