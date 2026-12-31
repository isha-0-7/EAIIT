import { Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useOwnOrganization } from "@/features/organizations/queries";
import { copyText } from "@/lib/utils/copy-text";

/** The other way in: people sign up themselves, and an admin approves them. */
export function JoinCode() {
  const { data } = useOwnOrganization();
  if (!data) return null;

  const copy = async () => {
    if (await copyText(data.joinCode)) toast.success("Join code copied");
    else toast.info(data.joinCode, { duration: 15_000 });
  };

  return (
    <section aria-labelledby="join-code" className="space-y-2 border-t pt-5">
      <h3 id="join-code" className="text-sm font-semibold">Or share your join code</h3>
      <p className="text-[0.8125rem] text-muted-foreground">
        People enter it when they create an account. You approve each of them before they can sign in.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex h-10 items-center rounded-lg bg-muted px-3 text-sm font-semibold tracking-wider">{data.joinCode}</span>
        <Button type="button" variant="outline" onClick={() => void copy()}>
          <Copy /> Copy join code
        </Button>
      </div>
    </section>
  );
}
