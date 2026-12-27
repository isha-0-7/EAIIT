"use client";

import { Notice } from "@/components/feedback/notice";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";

import type { ActivitySession } from "./types";

interface EntryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  submitLabel: string;
  session: Pick<ActivitySession, "isSending" | "error">;
  onSubmit: () => void;
  children: React.ReactNode;
}

/** For adding a topic, a term or a record to a shared activity. */
export function EntryDrawer({ open, onOpenChange, title, description, submitLabel, session, onSubmit, children }: EntryDrawerProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerHeader title={title} description={description} />
      <DrawerForm
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <DrawerBody>
          {session.error ? <Notice tone="critical">{session.error}</Notice> : null}
          {children}
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel />
          <Button type="submit" disabled={session.isSending}>
            {session.isSending ? "Saving…" : submitLabel}
          </Button>
        </DrawerFooter>
      </DrawerForm>
    </Drawer>
  );
}
