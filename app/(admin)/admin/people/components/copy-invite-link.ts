import { toast } from "sonner";

import { copyText } from "@/lib/utils/copy-text";

export async function copyInviteLink(link: string): Promise<void> {
  const url = new URL(link, window.location.origin).href;

  if (await copyText(url)) toast.success("Invitation link copied");
  else toast.info(url, { duration: 15_000 });
}
