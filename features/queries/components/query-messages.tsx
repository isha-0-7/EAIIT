import { UserAvatar } from "@/components/data-display/user-avatar";
import { StatusBadge } from "@/components/design-system/status-badge";
import { cn } from "@/lib/utils";
import { formatRelative } from "@/lib/utils/format";
import type { QueryMessage } from "@/lib/validations/query";

/** The conversation, oldest message first. The reader's own messages are on the right. */
export function QueryMessages({ messages, readerId }: { messages: readonly QueryMessage[]; readerId: string | undefined }) {
  return (
    <ol aria-label="Messages" className="space-y-4">
      {messages.map((message) => {
        const isOwn = message.authorId === readerId;

        return (
          <li key={message.id} className={cn("flex gap-2.5", isOwn && "flex-row-reverse")}>
            <UserAvatar name={message.authorName} className="size-8 shrink-0" />
            <div className={cn("max-w-[85%] min-w-0 space-y-1 text-sm", isOwn && "text-right")}>
              <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", isOwn && "justify-end")}>
                <span className="font-semibold">{isOwn ? "You" : message.authorName}</span>
                {message.isManager && !isOwn ? <StatusBadge tone="primary">Manager</StatusBadge> : null}
                <span className="text-xs text-muted-foreground">{formatRelative(message.at)}</span>
              </p>
              <p className={cn("inline-block rounded-xl px-3.5 py-2.5 text-left break-words whitespace-pre-line", isOwn ? "bg-primary-soft" : "border border-(--card-border) bg-card")}>
                {message.text}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
