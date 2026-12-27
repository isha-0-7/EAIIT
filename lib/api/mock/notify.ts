import type { EmailLog, Notification } from "@/lib/validations/activity";

import { newId } from "./store";
import type { Db, UserRow } from "./types";

export function notify(
  db: Db,
  now: Date,
  userId: string,
  message: Pick<Notification, "type" | "title" | "body" | "href">,
) {
  db.notifications.unshift({
    ...message,
    id: newId("ntf"),
    userId,
    readAt: null,
    createdAt: now.toISOString(),
  });
}

/** Records what the backend would send. The demo never sends real email. */
export function logEmail(
  db: Db,
  now: Date,
  user: Pick<UserRow, "email" | "orgId">,
  message: Pick<EmailLog, "type" | "subject" | "body">,
) {
  db.emails.unshift({
    ...message,
    id: newId("eml"),
    orgId: user.orgId,
    to: user.email,
    at: now.toISOString(),
  });
}
