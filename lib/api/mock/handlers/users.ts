import { z } from "zod";

import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { inviteUserInput } from "@/lib/validations/user";

import { listRows } from "../list";
import { logEmail, notify } from "../notify";
import { audit, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { UserRow } from "../types";

const MANAGE = ["users:manage"] as const;

function toUser({ db }: Pick<Context, "db">, user: UserRow) {
  const { passwordMark: _mark, inviteToken, ...rest } = user;

  return {
    ...rest,
    managerName: db.users.find((row) => row.id === user.managerId)?.name ?? null,
    inviteLink: inviteToken ? `/set-password?invite=${inviteToken}` : null,
  };
}

function sendInvite(context: Context, user: UserRow) {
  const { db, now } = context;
  user.inviteToken = newId("inv");
  user.invitedAt = now.toISOString();
  const org = db.organizations.find((row) => row.id === user.orgId);
  logEmail(db, now, user, {
    type: "invite",
    subject: "You're invited to EAIIT",
    body: `${context.user.name} invited you to join ${org?.name ?? "EAIIT"}. Accept at /set-password?invite=${user.inviteToken}`,
  });
}

route("GET", "/users", MANAGE, (context) => {
  const { db, orgId, request } = context;
  const role = request.query.get("role");
  const status = request.query.get("status");
  const rows = db.users
    .filter((user) => user.orgId === orgId)
    .filter((user) => !role || user.role === role)
    .filter((user) => !status || user.status === status)
    .map((user) => toUser(context, user));

  return listRows(rows, request.query, ["name", "email"]);
});

route("POST", "/users/invite", MANAGE, (context) => {
  const { db, now, orgId, request } = context;
  const input = inviteUserInput.parse(request.body);

  if (db.users.some((user) => user.email.toLowerCase() === input.email.toLowerCase())) {
    throw new HttpError(409, "Someone with this email address already has an account.");
  }
  if (input.managerId) findOwn(context, db.users, input.managerId, "user");

  const user: UserRow = {
    ...input,
    id: newId("usr"),
    orgId,
    status: "invited",
    createdAt: now.toISOString(),
    lastActiveAt: null,
    invitedAt: null,
    passwordMark: null,
    inviteToken: null,
  };
  db.users.push(user);
  sendInvite(context, user);
  notify(db, now, user.id, {
    type: "invite",
    title: "Welcome to EAIIT",
    body: `${context.user.name} added you as ${ROLE_LABELS[user.role]}.`,
    href: null,
  });
  audit(context, "user.invited", user.name, `Invited as ${ROLE_LABELS[user.role]}`);

  return toUser(context, user);
});

route("POST", "/users/:id/resend-invite", MANAGE, (context) => {
  const user = findOwn(context, context.db.users, context.params.id ?? "", "user");
  if (user.status !== "invited") throw new HttpError(409, "This person has already joined.");
  sendInvite(context, user);

  return toUser(context, user);
});

route("PATCH", "/users/:id", MANAGE, (context) => {
  const { db, params, request } = context;
  const user = findOwn(context, db.users, params.id ?? "", "user");
  const input = z
    .object({
      role: inviteUserInput.shape.role.optional(),
      managerId: z.string().nullable().optional(),
      status: z.enum(["active", "deactivated"]).optional(),
    })
    .parse(request.body);

  if (user.id === context.user.id && (input.role || input.status)) {
    throw new HttpError(409, "You can't change your own role or status. Ask another admin.");
  }
  if (input.managerId) findOwn(context, db.users, input.managerId, "user");
  if (input.managerId === user.id) throw new HttpError(409, "A person can't be their own manager.");

  if (input.role && input.role !== user.role) {
    const before = ROLE_LABELS[user.role];
    user.role = input.role;
    audit(context, "user.role_changed", user.name, `Changed from ${before} to ${ROLE_LABELS[input.role]}`);
  }
  if (input.managerId !== undefined) user.managerId = input.managerId;
  if (input.status && input.status !== user.status) {
    if (user.status === "invited") throw new HttpError(409, "This person hasn't accepted the invitation yet.");
    user.status = input.status;
    audit(
      context,
      input.status === "active" ? "user.activated" : "user.deactivated",
      user.name,
      input.status === "active" ? "Can sign in again" : "Can no longer sign in",
    );
  }

  return toUser(context, user);
});
