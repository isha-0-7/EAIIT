import { z } from "zod";

import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { inviteUserInput } from "@/lib/validations/user";

import { managerOf, reportsTo, reviewerOf } from "../hierarchy";
import { listRows } from "../list";
import { logEmail, notify } from "../notify";
import { audit, findOwn, HttpError, route, type Context } from "../router";
import { dropJoinRequests, newId } from "../store";
import type { UserRow } from "../types";

const MANAGE = ["users:manage"] as const;

export function toUser({ db }: Pick<Context, "db">, user: UserRow) {
  const { passwordMark: _mark, activeDays: _days, inviteToken, ...rest } = user;

  return {
    ...rest,
    managerName: managerOf(db, user)?.name ?? null,
    reviewerName: reviewerOf(db, user)?.name ?? null,
    inviteLink: inviteToken ? `/set-password?invite=${inviteToken}` : null,
  };
}

/** Checks the person above someone, and clears links that don't fit the role. */
export function placeInHierarchy(context: Context, user: Pick<UserRow, "id" | "role">, ids: Pick<UserRow, "managerId" | "reviewerId">) {
  const superior = reportsTo(user.role);
  const id = superior === "manager" ? ids.managerId : superior === "reviewer" ? ids.reviewerId : null;
  if (superior && id) {
    const person = findOwn(context, context.db.users, id, "user");
    if (person.id === user.id) throw new HttpError(409, "People can't report to themselves.");
    if (person.role !== superior) throw new HttpError(409, `${person.name} isn't a ${superior}.`);
  }

  return { managerId: superior === "manager" ? id : null, reviewerId: superior === "reviewer" ? id : null };
}

/** A new reviewer hears about the courses that already wait. */
function handOver({ db, now }: Context, author: UserRow) {
  const reviewer = reviewerOf(db, author);
  const waiting = db.courses.filter((course) => course.status === "in_review" && (course.submittedById ?? course.authorId) === author.id).length;
  if (!reviewer || !waiting) return;
  notify(db, now, reviewer.id, {
    type: "review",
    title: "Courses ready for review",
    body: `You now review ${author.name}'s work. ${waiting} ${waiting === 1 ? "course is" : "courses are"} waiting.`,
    href: "/review",
  });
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

/** A stored link, unless the person above has changed roles since. */
function currentLink({ db }: Context, user: UserRow, key: "managerId" | "reviewerId"): string | null {
  const role = key === "managerId" ? "manager" : "reviewer";

  return db.users.find((row) => row.id === user[key] && row.role === role)?.id ?? null;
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
  // An invitation from an admin counts for more than a request, here or at another organization.
  dropJoinRequests(db, input.email);
  const id = newId("usr");

  const user: UserRow = {
    ...input,
    ...placeInHierarchy(context, { id, role: input.role }, input),
    id,
    orgId,
    status: "invited",
    createdAt: now.toISOString(),
    lastActiveAt: null,
    invitedAt: null,
    passwordMark: null,
    inviteToken: null,
    activeDays: [],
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
      reviewerId: z.string().nullable().optional(),
      status: z.enum(["active", "deactivated"]).optional(),
    })
    .parse(request.body);

  if (user.id === context.user.id && (input.role || input.status)) {
    throw new HttpError(409, "You can't change your own role or status. Ask another admin.");
  }
  const place = placeInHierarchy(context, { id: user.id, role: input.role ?? user.role }, {
    managerId: input.managerId === undefined ? currentLink(context, user, "managerId") : input.managerId,
    reviewerId: input.reviewerId === undefined ? currentLink(context, user, "reviewerId") : input.reviewerId,
  });

  if (input.role && input.role !== user.role) {
    const before = ROLE_LABELS[user.role];
    user.role = input.role;
    // Nobody can report to them in the new role.
    for (const row of db.users) {
      if (row.managerId === user.id) row.managerId = null;
      if (row.reviewerId === user.id) row.reviewerId = null;
    }
    audit(context, "user.role_changed", user.name, `Changed from ${before} to ${ROLE_LABELS[input.role]}`);
  }
  const hasNewReviewer = place.reviewerId !== null && place.reviewerId !== user.reviewerId;
  Object.assign(user, place);
  if (hasNewReviewer) handOver(context, user);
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
