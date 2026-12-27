import { hasPermission, ROLE_PERMISSIONS, type Permission } from "@/lib/auth/permissions";
import type { AuditAction } from "@/lib/validations/activity";

import { newId } from "./store";
import type { Db, UserRow } from "./types";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly detail: string,
  ) {
    super(detail);
  }
}

export interface MockRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
  file: File | null;
  /** Text of the uploaded file, when the format is plain text. */
  fileText: string | null;
}

export interface PublicContext {
  db: Db;
  now: Date;
  params: Record<string, string>;
  request: MockRequest;
}

export interface Context extends PublicContext {
  user: UserRow;
  /** The caller's organization. Throws for platform admins. */
  orgId: string;
}

interface Route {
  method: string;
  pattern: RegExp;
  keys: string[];
  run: (context: PublicContext) => unknown;
}

const routes: Route[] = [];

function add(method: string, path: string, run: Route["run"]) {
  const keys = [...path.matchAll(/:(\w+)/g)].map((match) => match[1] ?? "");
  const pattern = new RegExp(`^${path.replace(/:\w+/g, "([^/]+)")}$`);
  routes.push({ method, pattern, keys, run });
}

export function publicRoute(
  method: string,
  path: string,
  run: (context: PublicContext) => unknown,
) {
  add(method, path, run);
}

/** Requires a signed-in user who has at least one of the permissions. */
export function route(
  method: string,
  path: string,
  permissions: readonly Permission[],
  run: (context: Context) => unknown,
) {
  add(method, path, (context) => {
    const { db } = context;
    const user = db.users.find((row) => row.id === db.sessionUserId);

    if (!user || user.status !== "active") {
      throw new HttpError(401, "Sign in to continue.");
    }

    const org = db.organizations.find((row) => row.id === user.orgId);
    if (org?.status === "suspended") {
      throw new HttpError(401, "Your organization's access is suspended.");
    }

    const session = { permissions: ROLE_PERMISSIONS[user.role] };
    const full: Context = {
      ...context,
      user,
      get orgId() {
        if (!user.orgId) throw new HttpError(403, "This needs an organization.");
        return user.orgId;
      },
    };

    if (
      permissions.length &&
      !permissions.some((permission) => hasPermission(session, permission))
    ) {
      deny(full, `${context.request.method} ${context.request.path}`, "Role does not allow this action");
    }

    return run(full);
  });
}

export function dispatch(db: Db, request: MockRequest): unknown {
  for (const { method, pattern, keys, run } of routes) {
    const match = method === request.method && pattern.exec(request.path);
    if (!match) continue;

    const params = Object.fromEntries(
      keys.map((key, i) => [key, decodeURIComponent(match[i + 1] ?? "")]),
    );

    return run({ db, now: new Date(), params, request });
  }

  throw new HttpError(404, "Not found.");
}

export function audit(
  context: Pick<Context, "db" | "now" | "user">,
  action: AuditAction,
  target: string,
  detail: string,
  options: { outcome?: "success" | "denied" | "failed"; orgId?: string | null } = {},
) {
  const { db, now, user } = context;
  const orgId = options.orgId === undefined ? user.orgId : options.orgId;

  db.audit.unshift({
    id: newId("aud"),
    orgId,
    orgName: db.organizations.find((org) => org.id === orgId)?.name ?? null,
    actorId: user.id,
    actorName: user.name,
    actorRole: user.role,
    action,
    target,
    detail,
    outcome: options.outcome ?? "success",
    at: now.toISOString(),
  });
}

export function deny(context: Context, target: string, reason: string): never {
  audit(context, "access.denied", target, reason, { outcome: "denied" });
  throw new HttpError(403, "You don't have access to this.");
}

/** Finds a record, and refuses and logs access to another organization's. */
export function findOwn<T extends { id: string; orgId: string | null }>(
  context: Context,
  rows: readonly T[],
  id: string,
  kind: string,
): T {
  const row = rows.find((item) => item.id === id);
  if (!row) throw new HttpError(404, `This ${kind} doesn't exist.`);

  if (row.orgId !== context.user.orgId) {
    deny(context, `${kind} ${id}`, "Belongs to another organization");
  }

  return row;
}
