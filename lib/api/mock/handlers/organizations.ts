import { formatMoney } from "@/lib/utils/format";
import { isBy, trendOf } from "@/lib/utils/trend";
import {
  alertRequest,
  organizationInput,
  platformSettingsSchema,
  type AiUsage,
  type Organization,
  type OrganizationInput,
  type OrganizationDetail,
} from "@/lib/validations/organization";

import { listRows } from "../list";
import { logEmail } from "../notify";
import { audit, HttpError, route, type Context } from "../router";
import { dropJoinRequests, newId, newJoinCode } from "../store";
import type { Db } from "../types";

export function getUsage(db: Db, org: Organization, now: Date): AiUsage {
  const rows = db.usage.filter((row) => row.orgId === org.id);
  const history = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const matching = rows.filter((row) => {
      const at = new Date(row.at);
      return at.getFullYear() === date.getFullYear() && at.getMonth() === date.getMonth();
    });

    return {
      month,
      cost: matching.reduce((sum, row) => sum + row.cost, 0),
      tokens: matching.reduce((sum, row) => sum + row.tokens, 0),
      jobs: matching.length,
    };
  });
  const current = history.at(-1);

  return {
    tokens: current?.tokens ?? 0,
    cost: current?.cost ?? 0,
    jobs: current?.jobs ?? 0,
    costCap: org.aiCostCap,
    tokenCap: org.aiTokenCap,
    warnAtPercent: org.alertPercent ?? db.settings.warnAtPercent,
    history: history.map(({ month, cost, tokens }) => ({ month, cost, tokens })),
  };
}

function toDetail(db: Db, org: Organization, now: Date): OrganizationDetail {
  const users = db.users.filter((user) => user.orgId === org.id);

  return {
    ...org,
    userCount: users.length,
    activeUserCount: users.filter((user) => user.status === "active").length,
    learnerCount: users.filter((user) => user.role === "learner").length,
    adminNames: users.filter((user) => user.role === "tenant_admin").map((user) => user.name),
    trends: {
      users: trendOf(now, (at) => users.filter((user) => isBy(user.createdAt, at)).length),
      // Nothing records when accounts were deactivated, so this counts the ones that are active today.
      activeUsers: trendOf(now, (at) => users.filter((user) => user.status === "active" && isBy(user.createdAt, at)).length),
      learners: trendOf(now, (at) => users.filter((user) => user.role === "learner" && isBy(user.createdAt, at)).length),
    },
    usage: getUsage(db, org, now),
  };
}

function findOrg({ db, params }: Context): Organization {
  const org = db.organizations.find((row) => row.id === params.id);
  if (!org) throw new HttpError(404, "This organization doesn't exist.");

  return org;
}

/** Both ways to start an organization use this: a platform admin creates it, or someone signs up. */
export function addOrganization(db: Db, now: Date, input: OrganizationInput): Organization {
  if (db.organizations.some((org) => org.name.toLowerCase() === input.name.toLowerCase())) {
    throw new HttpError(409, "An organization with this name already exists.");
  }
  const org: Organization = {
    ...input,
    id: newId("org"),
    status: "active",
    createdAt: now.toISOString(),
    alertPercent: null,
    joinCode: newJoinCode(),
  };
  db.organizations.push(org);

  return org;
}

const MANAGE = ["organizations:manage"] as const;

route("GET", "/organizations", MANAGE, ({ db, now, request }) => {
  const status = request.query.get("status");
  const rows = db.organizations
    .filter((org) => !status || org.status === status)
    .map((org) => {
      const detail = toDetail(db, org, now);
      return { ...detail, monthlyCost: detail.usage.cost };
    });

  return listRows(rows, request.query, ["name", "industry", "contactName"]);
});

route("GET", "/organizations/:id", MANAGE, (context) =>
  toDetail(context.db, findOrg(context), context.now),
);

route("POST", "/organizations", MANAGE, (context) => {
  const { db, now, request } = context;
  const input = organizationInput.parse(request.body);

  if (db.users.some((user) => user.email.toLowerCase() === input.contactEmail.toLowerCase())) {
    throw new HttpError(409, "The contact's email address already belongs to a user.");
  }

  const org = addOrganization(db, now, input);
  dropJoinRequests(db, input.contactEmail);

  // The contact becomes the first admin, so the new customer can start alone.
  const token = newId("inv");
  const contact = {
    id: newId("usr"),
    orgId: org.id,
    name: input.contactName,
    email: input.contactEmail,
    role: "tenant_admin" as const,
    status: "invited" as const,
    managerId: null,
    reviewerId: null,
    createdAt: now.toISOString(),
    lastActiveAt: null,
    invitedAt: now.toISOString(),
    passwordMark: null,
    inviteToken: token,
    activeDays: [],
  };
  db.users.push(contact);
  logEmail(db, now, contact, {
    type: "invite",
    subject: "You're invited to EAIIT",
    body: `Set up ${org.name} on EAIIT. Accept at /set-password?invite=${token}`,
  });
  audit(context, "organization.created", org.name, `${contact.name} invited as Tenant admin`, { orgId: org.id });

  return toDetail(db, org, now);
});

route("PUT", "/organizations/:id", MANAGE, (context) => {
  const { db, now, request } = context;
  const org = findOrg(context);
  const input = organizationInput.parse(request.body);

  if (db.organizations.some((row) => row.id !== org.id && row.name.toLowerCase() === input.name.toLowerCase())) {
    throw new HttpError(409, "An organization with this name already exists.");
  }
  const detail =
    input.aiCostCap === org.aiCostCap
      ? "Details changed"
      : `Monthly AI limit changed from ${formatMoney(org.aiCostCap)} to ${formatMoney(input.aiCostCap)}`;
  Object.assign(org, input);
  audit(context, "organization.updated", org.name, detail, { orgId: org.id });

  return toDetail(db, org, now);
});

route("POST", "/organizations/:id/suspend", MANAGE, (context) => {
  const org = findOrg(context);
  if (org.status !== "suspended") {
    org.status = "suspended";
    audit(context, "organization.suspended", org.name, "Users can no longer sign in", { orgId: org.id });
  }

  return toDetail(context.db, org, context.now);
});

route("POST", "/organizations/:id/reactivate", MANAGE, (context) => {
  const org = findOrg(context);
  if (org.status !== "active") {
    org.status = "active";
    audit(context, "organization.reactivated", org.name, "Users can sign in again", { orgId: org.id });
  }

  return toDetail(context.db, org, context.now);
});

function ownOrg({ db, orgId }: Context): Organization {
  const org = db.organizations.find((row) => row.id === orgId);
  if (!org) throw new HttpError(404, "This organization doesn't exist.");

  return org;
}

route("GET", "/organization", ["organization:read"], (context) => toDetail(context.db, ownOrg(context), context.now));

route("PUT", "/organization/alert", ["organization:configure"], (context) => {
  const org = ownOrg(context);
  const { alertPercent } = alertRequest.parse(context.request.body);
  if (alertPercent !== org.alertPercent) {
    org.alertPercent = alertPercent;
    audit(context, "settings.updated", "AI alert threshold", alertPercent === null ? "Follows the platform's setting" : `Set to ${alertPercent}%`);
  }

  return toDetail(context.db, org, context.now);
});

route("GET", "/platform/settings", ["platform:configure"], ({ db }) => db.settings);

route("PUT", "/platform/settings", ["platform:configure"], (context) => {
  context.db.settings = platformSettingsSchema.parse(context.request.body);
  audit(context, "settings.updated", "Platform settings", "AI defaults changed");

  return context.db.settings;
});
