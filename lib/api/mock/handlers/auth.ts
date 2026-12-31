import { z } from "zod";

import { ROLE_PERMISSIONS } from "@/lib/auth/permissions";
import { ROLES } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";
import { DEMO_CODE, DEMO_PASSWORD, DEMO_USERS } from "@/lib/constants/demo";
import { toDay } from "@/lib/utils/format";
import { avatarInput, passwordSchema, signInInput } from "@/lib/validations/user";

import { managerOf, reviewerOf } from "../hierarchy";
import { audit, HttpError, publicRoute, route, type PublicContext } from "../router";
import { markPassword, resetDb } from "../store";
import type { Db, UserRow } from "../types";
import { findManager } from "./queries";

function toSession(db: Db, user: UserRow): Session {
  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    orgId: user.orgId,
    orgName: db.organizations.find((org) => org.id === user.orgId)?.name ?? null,
    avatarUrl: user.avatarUrl ?? null,
    managerName: (user.role === "learner" ? findManager(db, user.id) : managerOf(db, user))?.name ?? null,
    reviewerName: reviewerOf(db, user)?.name ?? null,
    roles: [user.role],
    permissions: ROLE_PERMISSIONS[user.role],
  };
}

function assertCanSignIn(db: Db, user: UserRow) {
  if (user.status === "deactivated") {
    throw new HttpError(403, "This account is deactivated. Contact your administrator.");
  }
  if (db.organizations.find((org) => org.id === user.orgId)?.status === "suspended") {
    throw new HttpError(403, "Your organization's access is suspended. Contact your administrator.");
  }
}

function markActive(user: UserRow, now: Date) {
  user.lastActiveAt = now.toISOString();
  const day = toDay(now);
  if (!user.activeDays.includes(day)) user.activeDays.push(day);
}

function startSession({ db, now }: PublicContext, user: UserRow): Session {
  assertCanSignIn(db, user);
  db.sessionUserId = user.id;
  db.mfaUserId = null;
  markActive(user, now);

  return toSession(db, user);
}

publicRoute("GET", "/auth/session", ({ db, now }) => {
  const user = db.users.find((row) => row.id === db.sessionUserId);
  const org = db.organizations.find((row) => row.id === user?.orgId);

  if (!user || user.status !== "active" || org?.status === "suspended") {
    db.sessionUserId = null;
    return null;
  }
  // People stay signed in, so opening the app counts too.
  markActive(user, now);

  return toSession(db, user);
});

publicRoute("POST", "/auth/sign-in", ({ db, request }) => {
  const { email, password } = signInInput.parse(request.body);
  const user = db.users.find((row) => row.email.toLowerCase() === email.trim().toLowerCase());
  const mark = markPassword(password);
  if (!user && db.joinRequests.some((row) => row.email.toLowerCase() === email.toLowerCase() && row.passwordMark === mark)) {
    throw new HttpError(403, "Your request to join is still waiting for an administrator's approval.");
  }
  const expected = user?.passwordMark ?? markPassword(DEMO_PASSWORD);

  if (!user || user.status === "invited" || mark !== expected) {
    throw new HttpError(400, "That email and password don't match an account.");
  }
  assertCanSignIn(db, user);
  db.sessionUserId = null;
  db.mfaUserId = user.id;

  return { email: user.email };
});

publicRoute("GET", "/auth/mfa", ({ db }) => ({
  email: db.users.find((row) => row.id === db.mfaUserId)?.email ?? null,
}));

publicRoute("POST", "/auth/mfa", (context) => {
  const { db, now, request } = context;
  const { code } = z.object({ code: z.string() }).parse(request.body);
  const user = db.users.find((row) => row.id === db.mfaUserId);

  if (!user) throw new HttpError(401, "Your sign-in expired. Start again.");
  if (code !== DEMO_CODE) {
    throw new HttpError(400, "That code isn't right. Check your authenticator app and try again.");
  }
  const session = startSession(context, user);
  audit({ db, now, user }, "user.signed_in", user.email, "Password and verification code");

  return session;
});

publicRoute("POST", "/auth/sign-out", ({ db }) => {
  db.sessionUserId = null;
  db.mfaUserId = null;
});

/** Everyone may change their own picture, and nobody else's. */
route("PUT", "/auth/avatar", [], ({ db, request, user }) => {
  user.avatarUrl = avatarInput.parse(request.body).image;

  return toSession(db, user);
});

function findInvite(db: Db, token: string | undefined): UserRow {
  const user = db.users.find((row) => row.inviteToken === token && row.status === "invited");
  if (!token || !user) {
    throw new HttpError(404, "This invitation is no longer valid. Ask your administrator to send a new one.");
  }

  return user;
}

publicRoute("GET", "/auth/invites/:token", ({ db, params }) => {
  const user = findInvite(db, params.token);

  return {
    token: params.token,
    name: user.name,
    email: user.email,
    orgName: db.organizations.find((org) => org.id === user.orgId)?.name ?? "",
    role: user.role,
  };
});

publicRoute("POST", "/auth/invites/:token", ({ db, now, params, request }) => {
  const { password } = z.object({ password: passwordSchema }).parse(request.body);
  const user = findInvite(db, params.token);
  assertCanSignIn(db, user);

  user.status = "active";
  user.inviteToken = null;
  user.passwordMark = markPassword(password);
  db.sessionUserId = null;
  db.mfaUserId = user.id;
  audit({ db, now, user }, "user.joined", user.name, "Accepted the invitation");

  return { email: user.email };
});

// Demo tools. A real backend has no equivalent of these.
publicRoute("GET", "/demo", ({ db }) => ({ aiOutage: db.aiOutage }));

publicRoute("POST", "/demo/switch", (context) => {
  const { role } = z.object({ role: z.enum(ROLES) }).parse(context.request.body);
  const id = DEMO_USERS.find((user) => user.role === role)?.id;
  const user = context.db.users.find((row) => row.id === id);
  if (!user) throw new HttpError(404, "There is no demo account for this role.");
  if (user.role !== role) {
    throw new HttpError(409, `${user.name}'s role was changed. Reset the demo data to use this account.`);
  }

  return startSession(context, user);
});

publicRoute("POST", "/demo/reset", ({ db }) => {
  const { sessionUserId } = db;
  Object.assign(db, resetDb());
  if (db.users.some((user) => user.id === sessionUserId)) {
    db.sessionUserId = sessionUserId;
  }
});

route("POST", "/demo/outage", [], ({ db, request }) => {
  db.aiOutage = z.object({ enabled: z.boolean() }).parse(request.body).enabled;

  return { aiOutage: db.aiOutage };
});

route("POST", "/access-denied", [], (context) => {
  const { path } = z.object({ path: z.string().max(200) }).parse(context.request.body);
  audit(context, "access.denied", `Page ${path}`, "Role does not allow this page", { outcome: "denied" });
});
