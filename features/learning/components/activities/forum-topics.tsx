"use client";

import { Reply } from "lucide-react";
import { useState } from "react";

import { UserAvatar } from "@/components/data-display/user-avatar";
import { TextareaField } from "@/components/data-entry/field";
import { StatusBadge } from "@/components/design-system/status-badge";
import { Button } from "@/components/ui/button";
import { formatRelative } from "@/lib/utils/format";
import type { ActivityResponse } from "@/lib/validations/activity-responses";

type OnReply = (topicId: string, text: string, onDone: () => void) => void;

interface ForumTopicsProps {
  responses: readonly ActivityResponse[];
  isSending: boolean;
  onReply: OnReply;
}

/** Topics with their replies. Learners and the course team both use it. */
export function ForumTopics({ responses, isSending, onReply }: ForumTopicsProps) {
  const topics = responses.filter(({ data }) => data.type === "forum" && data.parentId === null);

  return (
    <ul className="space-y-4">
      {topics.toReversed().map((topic) => (
        <li key={topic.id} className="space-y-4 rounded-xl border p-4">
          <Post response={topic} />
          <ul className="space-y-4 border-l-2 pl-4 empty:hidden">
            {responses
              .filter(({ data }) => data.type === "forum" && data.parentId === topic.id)
              .map((reply) => (
                <li key={reply.id}>
                  <Post response={reply} />
                </li>
              ))}
          </ul>
          <ReplyForm isSending={isSending} onReply={(text, onDone) => onReply(topic.id, text, onDone)} />
        </li>
      ))}
    </ul>
  );
}

function Post({ response }: { response: ActivityResponse }) {
  const { userName, isStaff, at, data } = response;
  if (data.type !== "forum") return null;

  return (
    <article className="flex gap-3 text-sm">
      <UserAvatar name={userName} className="size-8" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold">{userName}</span>
          {isStaff ? <StatusBadge tone="primary">Course team</StatusBadge> : null}
          <span className="text-xs text-muted-foreground">{formatRelative(at)}</span>
        </p>
        {data.title ? <h3 className="text-base font-semibold break-words">{data.title}</h3> : null}
        <p className="break-words whitespace-pre-line">{data.text}</p>
      </div>
    </article>
  );
}

function ReplyForm({ isSending, onReply }: { isSending: boolean; onReply: (text: string, onDone: () => void) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const close = () => {
    setIsOpen(false);
    setText("");
  };

  if (!isOpen) {
    return (
      <Button variant="ghost" size="sm" className="text-primary-ink" onClick={() => setIsOpen(true)}>
        <Reply /> Reply
      </Button>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        onReply(text, close);
      }}
    >
      <TextareaField label="Your reply" rows={3} autoFocus value={text} onChange={(event) => setText(event.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" disabled={isSending || !text.trim()}>Post reply</Button>
        <Button type="button" variant="outline" onClick={close}>Cancel</Button>
      </div>
    </form>
  );
}
