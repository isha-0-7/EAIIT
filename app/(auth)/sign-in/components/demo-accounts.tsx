import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/auth/role-guards";
import { DEMO_PASSWORD, DEMO_USERS, IS_DEMO } from "@/lib/constants/demo";
import type { SignInInput } from "@/lib/validations/user";

export function DemoAccounts({ onPick }: { onPick: (account: SignInInput) => void }) {
  if (!IS_DEMO) return null;

  return (
    <section aria-labelledby="demo-accounts" className="mt-8 border-t pt-6">
      <h2 id="demo-accounts" className="text-sm font-semibold">
        Demo accounts
      </h2>
      <p className="mt-1 text-[0.8125rem] text-muted-foreground">
        Choose a role to fill in the form. All data stays in this browser.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DEMO_USERS.map(({ id, role, email }) => (
          <Button
            key={id}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => onPick({ email, password: DEMO_PASSWORD })}
          >
            {ROLE_LABELS[role]}
          </Button>
        ))}
      </div>
    </section>
  );
}
