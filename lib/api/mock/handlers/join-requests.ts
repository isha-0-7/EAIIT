import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { approveJoinInput, signUpMemberInput, signUpOrganizationInput, type JoinRequest } from "@/lib/validations/sign-up";

import { logEmail, notify } from "../notify";
import { audit, findOwn, HttpError, publicRoute, route, type Context } from "../router";
import { markPassword, newId } from "../store";
import type { Db, JoinRequestRow, UserRow } from "../types";
import { addOrganization } from "./organizations";
import { placeInHierarchy, toUser } from "./users";

const MANAGE = ["users:manage"] as const;

function assertEmailIsFree(db: Db, email: string) {
  const isSame = (row: { email: string }) => row.email.toLowerCase() === email.toLowerCase();
  if (db.users.some(isSame)) {
    throw new HttpError(409, "This email address already has an account or an invitation. Sign in, or open the link in your invitation.");
  }
  if (db.joinRequests.some(isSame)) {
    throw new HttpError(409, "You already asked to join. An administrator still has to approve your request.");
  }
}

publicRoute("POST", "/auth/sign-up/organization", ({ db, now, request }) => {
  const input = signUpOrganizationInput.parse(request.body);
  assertEmailIsFree(db, input.email);

  // Limits come from the platform, never from the person who signs up.
  const org = addOrganization(db, now, {
    name: input.organization,
    industry: input.industry,
    contactName: input.name,
    contactEmail: input.email,
    aiCostCap: db.settings.defaultCostCap,
    aiTokenCap: db.settings.defaultTokenCap,
  });
  const user: UserRow = {
    id: newId("usr"),
    orgId: org.id,
    name: input.name,
    email: input.email,
    role: "tenant_admin",
    status: "active",
    managerId: null,
    reviewerId: null,
    createdAt: now.toISOString(),
    lastActiveAt: null,
    invitedAt: null,
    passwordMark: markPassword(input.password),
    inviteToken: null,
    activeDays: [],
  };
  db.users.push(user);
  db.sessionUserId = null;
  db.mfaUserId = user.id;
  audit({ db, now, user }, "organization.created", org.name, "Signed up without an invitation");

  return { email: user.email };
});

publicRoute("POST", "/auth/sign-up/member", ({ db, now, request }) => {
  const { password, joinCode, ...input } = signUpMemberInput.parse(request.body);
  const org = db.organizations.find((row) => row.joinCode === joinCode && row.status === "active");
  if (!org) throw new HttpError(400, "This join code doesn't work. Check it with your administrator.");
  assertEmailIsFree(db, input.email);

  db.joinRequests.push({
    ...input,
    id: newId("req"),
    orgId: org.id,
    createdAt: now.toISOString(),
    passwordMark: markPassword(password),
  });
  for (const admin of db.users) {
    if (admin.orgId !== org.id || admin.role !== "tenant_admin" || admin.status !== "active") continue;
    notify(db, now, admin.id, {
      type: "invite",
      title: "Someone asked to join",
      body: `${input.name} wants to join as ${ROLE_LABELS[input.role]}.`,
      href: "/admin/people",
    });
  }

  return { orgName: org.name };
});

function toRequest({ passwordMark: _mark, ...request }: JoinRequestRow): JoinRequest {
  return request;
}

/** Takes the request off the list, so it can only be answered once. */
function takeRequest(context: Context): JoinRequestRow {
  const { db, params } = context;
  const request = findOwn(context, db.joinRequests, params.id ?? "", "request");
  db.joinRequests = db.joinRequests.filter(({ id }) => id !== request.id);

  return request;
}

route("GET", "/join-requests", MANAGE, ({ db, orgId }) =>
  db.joinRequests.filter((row) => row.orgId === orgId).map(toRequest),
);

route("POST", "/join-requests/:id/approve", MANAGE, (context) => {
  const { db, now, orgId } = context;
  const input = approveJoinInput.parse(context.request.body);
  const id = newId("usr");
  const place = placeInHierarchy(context, { id, role: input.role }, input);
  const { name, email, passwordMark } = takeRequest(context);

  const user: UserRow = {
    id,
    orgId,
    name,
    email,
    role: input.role,
    ...place,
    status: "active",
    createdAt: now.toISOString(),
    lastActiveAt: null,
    invitedAt: null,
    passwordMark,
    inviteToken: null,
    activeDays: [],
  };
  db.users.push(user);
  logEmail(db, now, user, {
    type: "account",
    subject: "You can now sign in to EAIIT",
    body: `${context.user.name} approved your request to join as ${ROLE_LABELS[user.role]}.`,
  });
  audit(context, "user.approved", user.name, `Joined as ${ROLE_LABELS[user.role]}`);

  return toUser(context, user);
});

route("POST", "/join-requests/:id/decline", MANAGE, (context) => {
  const request = takeRequest(context);
  logEmail(context.db, context.now, request, {
    type: "account",
    subject: "Your request to join was declined",
    body: "Contact your administrator if you think this is a mistake.",
  });
  audit(context, "user.declined", request.name, `Asked to join as ${ROLE_LABELS[request.role]}`);
});
