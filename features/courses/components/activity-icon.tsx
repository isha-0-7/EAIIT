import { cn } from "@/lib/utils";
import type { ActivityType } from "@/lib/validations/activities";

import { ACTIVITY_TYPES } from "../activity-types";

export function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
  const { icon: Icon } = ACTIVITY_TYPES[type];

  return <Icon aria-hidden className={cn("size-4 shrink-0", className)} />;
}
