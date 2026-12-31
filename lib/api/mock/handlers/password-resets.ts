import { z } from "zod";

import { forgotPasswordInput } from "@/lib/validations/sign-up";
import { passwordSchema } from "@/lib/validations/user";

import { logEmail } from "../notify";
import { audit, HttpError, publicRoute, type PublicContext } from "../router";
import { markPassword, newId } from "../store";

const LIFETIME_MS = 60 * 60 * 1000;

publicRoute("POST", "/auth/password-resets", ({ db, now, request }) => {
  const { email } = forgotPasswordInput.parse(request.body);
  const user = db.users.find((row) => row.email.toLowerCase() === email.toLowerCase() && row.status === "active");
  if (!user) return { demoLink: null };

  const token = newId("rst");
  db.passwordResets = db.passwordResets.filter(({ userId }) => userId !== user.id);
  db.passwordResets.push({ token, userId: user.id, expiresAt: new Date(now.getTime() + LIFETIME_MS).toISOString() });
  // Administrators can read the log, so it must not contain the link.
  logEmail(db, now, user, {
    type: "account",
    subject: "Reset your EAIIT password",
    body: "Contains a link to choose a new password. It works once, for one hour.",
  });

  // Only the demo returns the link. A real backend must send it by email and nothing else.
  return { demoLink: `/reset-password?token=${token}` };
});

function findReset({ db, now, params }: PublicContext) {
  const reset = db.passwordResets.find((row) => row.token === params.token && row.expiresAt > now.toISOString());
  const user = db.users.find((row) => row.id === reset?.userId && row.status === "active");
  if (!user) throw new HttpError(404, "This link has expired or was already used. Ask for a new one.");

  return user;
}

publicRoute("GET", "/auth/password-resets/:token", (context) => ({ email: findReset(context).email }));

publicRoute("POST", "/auth/password-resets/:token", (context) => {
  const { db, now } = context;
  const { password } = z.object({ password: passwordSchema }).parse(context.request.body);
  const user = findReset(context);

  user.passwordMark = markPassword(password);
  db.passwordResets = db.passwordResets.filter(({ userId }) => userId !== user.id);
  if (db.sessionUserId === user.id) db.sessionUserId = null;
  if (db.mfaUserId === user.id) db.mfaUserId = null;
  audit({ db, now, user }, "user.password_reset", user.name, "Used the link from the email");
});
