"use client";

import { CircleCheck, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { TextareaField } from "@/components/data-entry/field";
import { ErrorState } from "@/components/feedback/error-state";
import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/users/queries";
import { getErrorMessage } from "@/lib/api/types";
import type { QueryThread } from "@/lib/validations/query";

import { useReplyToQuery, useSetQueryStatus, useThread } from "../queries";
import { QueryMessages } from "./query-messages";
import { QueryStatusBadge } from "./query-status";

/** One query with its replies. Managers and learners both use it. */
export function QueryDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  return (
    <Drawer open={id !== ""} onOpenChange={(open) => !open && onClose()}>
      {id ? <LoadedThread key={id} id={id} onClose={onClose} /> : null}
    </Drawer>
  );
}

function LoadedThread({ id, onClose }: { id: string; onClose: () => void }) {
  const query = useThread(id);
  if (query.data) return <Thread thread={query.data} onClose={onClose} />;

  return (
    <>
      <DrawerHeader title="Query" />
      <DrawerBody>
        {query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Skeleton role="status" aria-label="Loading" className="h-40 rounded-xl" />}
      </DrawerBody>
    </>
  );
}

function Thread({ thread, onClose }: { thread: QueryThread; onClose: () => void }) {
  const { data: session } = useSession();
  const [text, setText] = useState("");
  const reply = useReplyToQuery();
  const setStatus = useSetQueryStatus();
  const { id, subject, status, courseTitle, topic, lessonTitle, learnerName, managerName, messages } = thread;
  const isManager = session?.roles.includes("manager") ?? false;
  const isResolved = status === "resolved";
  const error = reply.error ?? setStatus.error;

  const resolve = () =>
    setStatus.mutate({ id, status: "resolved" }, {
      onSuccess: () => {
        toast.success("Query resolved");
        onClose();
      },
    });

  return (
    <>
      <DrawerHeader title={subject} description={`${courseTitle ?? topic ?? ""}${lessonTitle ? `, ${lessonTitle}` : ""}`} />
      <DrawerForm
        onSubmit={(event) => {
          event.preventDefault();
          if (text.trim()) reply.mutate({ id, text }, { onSuccess: () => setText("") });
        }}
      >
        <DrawerBody>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <QueryStatusBadge status={status} />
            {isManager ? `From ${learnerName}` : managerName ? `With ${managerName}` : "You don't have a manager at the moment"}
          </div>
          <QueryMessages messages={messages} readerId={session?.userId} />
          {error ? <Notice tone="critical">{getErrorMessage(error)}</Notice> : null}
          <TextareaField
            label={isManager ? "Your reply" : "Your message"}
            hint={isResolved && !isManager ? "Sending a message opens this query again" : undefined}
            rows={3}
            maxLength={2000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </DrawerBody>
        <DrawerFooter>
          {isResolved ? null : (
            <Button type="button" variant="outline" disabled={setStatus.isPending} onClick={resolve}>
              <CircleCheck /> Mark as resolved
            </Button>
          )}
          <Button type="submit" disabled={!text.trim() || reply.isPending}>
            <Send /> {reply.isPending ? "Sending…" : isManager ? "Send reply" : "Send message"}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </>
  );
}
