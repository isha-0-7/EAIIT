"use client";

import { MessagesSquare, Plus } from "lucide-react";
import { useState } from "react";

import { TextareaField, TextField } from "@/components/data-entry/field";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";

import { EntryDrawer } from "./entry-drawer";
import { ForumTopics } from "./forum-topics";
import type { ActivitySession } from "./types";

const EMPTY = { title: "", text: "" };

export function ForumActivity({ session }: { session: ActivitySession }) {
  const [isOpen, setIsOpen] = useState(false);
  const [topic, setTopic] = useState(EMPTY);

  return (
    <div className="space-y-5">
      <Button disabled={session.isPreview} onClick={() => setIsOpen(true)}>
        <Plus /> Start a topic
      </Button>
      {session.responses.length ? (
        <ForumTopics
          responses={session.responses}
          isSending={session.isSending}
          onReply={(parentId, text, onDone) => session.send({ type: "forum", parentId, title: "", text }, onDone)}
        />
      ) : (
        <EmptyState icon={MessagesSquare} title="No topics yet" description="Start the first one." className="py-8" />
      )}
      <EntryDrawer
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Start a topic"
        description="Everyone who takes this course can read it."
        submitLabel="Post topic"
        session={session}
        onSubmit={() =>
          session.send({ type: "forum", parentId: null, ...topic }, () => {
            setIsOpen(false);
            setTopic(EMPTY);
          })
        }
      >
        <TextField label="Topic title" value={topic.title} onChange={(event) => setTopic({ ...topic, title: event.target.value })} />
        <TextareaField label="Message" rows={6} value={topic.text} onChange={(event) => setTopic({ ...topic, text: event.target.value })} />
      </EntryDrawer>
    </div>
  );
}
