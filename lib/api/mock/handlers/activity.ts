import { z } from "zod";

import { toDay } from "@/lib/utils/format";

import { listRows } from "../list";
import { route } from "../router";

route("GET", "/notifications", [], ({ db, user }) =>
  db.notifications
    .filter((item) => item.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
);

route("POST", "/notifications/read", [], ({ db, now, request, user }) => {
  const { ids, read } = z
    .object({ ids: z.array(z.string()).nullable(), read: z.boolean() })
    .parse(request.body);

  for (const item of db.notifications) {
    if (item.userId !== user.id || (ids && !ids.includes(item.id))) continue;
    item.readAt = read ? (item.readAt ?? now.toISOString()) : null;
  }
});

route("GET", "/emails", ["organization:read", "organizations:manage"], ({ db, request, user }) => {
  const type = request.query.get("type");
  const rows = db.emails
    .filter((email) => user.role === "platform_admin" || email.orgId === user.orgId)
    // Platform admins manage customers, so they see invitations and nothing else.
    .filter((email) => user.role !== "platform_admin" || email.type === "invite")
    .filter((email) => !type || email.type === type);

  return listRows(rows, request.query, ["to", "subject"]);
});

route("GET", "/audit", ["audit:read"], ({ db, request, user }) => {
  const { query } = request;
  const action = query.get("action");
  const outcome = query.get("outcome");
  const from = query.get("from");
  const to = query.get("to");
  const rows = db.audit
    .filter((event) => user.role === "platform_admin" || event.orgId === user.orgId)
    .filter((event) => !action || event.action.startsWith(action))
    .filter((event) => !outcome || event.outcome === outcome)
    .filter((event) => {
      const day = toDay(new Date(event.at));
      return (!from || day >= from) && (!to || day <= to);
    });

  return listRows(rows, query, ["actorName", "target", "detail", "orgName"]);
});
