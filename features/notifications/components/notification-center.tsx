"use client";

import { Award, Bell, BookOpen, CalendarClock, CheckCheck, ClipboardCheck, Mail, MailOpen, MessageCircleQuestionMark, type LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { formatRelative } from "@/lib/utils/format";
import type { Notification } from "@/lib/validations/activity";

import { useMarkNotifications, useNotifications } from "../queries";

const ICONS: Record<Notification["type"], LucideIcon> = {
  invite: Mail,
  assignment: BookOpen,
  completion: Award,
  review: ClipboardCheck,
  query: MessageCircleQuestionMark,
  session: CalendarClock,
};

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const query = useNotifications();
  const mark = useMarkNotifications();
  const router = useRouter();
  const unread = query.data?.filter((item) => !item.readAt).length ?? 0;

  const open = (item: Notification) => {
    if (!item.readAt) mark.mutate({ ids: [item.id], read: true });
    if (!item.href) return;
    setIsOpen(false);
    router.push(item.href);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
            className="relative"
          />
        }
      >
        <Bell />
        {unread ? (
          <span aria-hidden className="absolute top-0.5 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] font-bold text-primary-foreground">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </SheetTrigger>
      <SheetContent className="w-full gap-0 data-[side=right]:w-full sm:data-[side=right]:w-3/4">
        <SheetHeader className="gap-1 border-b p-5">
          <SheetTitle className="text-lg font-semibold">Notifications</SheetTitle>
          <SheetDescription>{unread ? `${unread} unread` : "You're up to date"}</SheetDescription>
          <div className="flex items-center justify-between gap-2 pt-3">
            <Tabs value={filter} onValueChange={(value: "all" | "unread") => setFilter(value)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread">Unread</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button
              variant="ghost"
              size="sm"
              disabled={!unread || mark.isPending}
              onClick={() => mark.mutate({ ids: null, read: true })}
            >
              <CheckCheck /> Mark all as read
            </Button>
          </div>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          <QueryView
            query={query}
            skeleton={
              <div className="space-y-4 p-5">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            }
          >
            {(items) => {
              const visible = items.filter((item) => filter === "all" || !item.readAt);
              if (!visible.length) {
                return (
                  <EmptyState
                    icon={Bell}
                    title={filter === "unread" ? "Nothing unread" : "No notifications yet"}
                    description="New assignments, reviews and completions show up here."
                  />
                );
              }

              return (
                <ul className="divide-y">
                  {visible.map((item) => (
                    <NotificationRow
                      key={item.id}
                      item={item}
                      onOpen={() => open(item)}
                      onToggle={() => mark.mutate({ ids: [item.id], read: !item.readAt })}
                    />
                  ))}
                </ul>
              );
            }}
          </QueryView>
        </div>
      </SheetContent>
    </Sheet>
  );
}

interface NotificationRowProps {
  item: Notification;
  onOpen: () => void;
  onToggle: () => void;
}

function NotificationRow({ item, onOpen, onToggle }: NotificationRowProps) {
  const Icon = ICONS[item.type];
  const isUnread = !item.readAt;

  return (
    <li className={cn("flex items-start gap-1 pr-3 transition-colors", isUnread ? "bg-primary-soft/50 hover:bg-primary-soft" : "hover:bg-accent")}>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 gap-3 p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
          <Icon aria-hidden className="size-4.5" />
        </span>
        <span className="min-w-0">
          <span className={cn("block", isUnread ? "font-semibold" : "font-medium")}>
            {item.title}
            {isUnread ? <span className="sr-only"> (unread)</span> : null}
          </span>
          <span className="mt-0.5 block text-muted-foreground">{item.body}</span>
          <span className="mt-1 block text-xs text-muted-foreground">{formatRelative(item.createdAt)}</span>
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="mt-3"
        aria-label={isUnread ? `Mark “${item.title}” as read` : `Mark “${item.title}” as unread`}
        onClick={onToggle}
      >
        {isUnread ? <MailOpen /> : <Mail />}
      </Button>
    </li>
  );
}
