import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  className?: string;
}

export function UserAvatar({ name, className }: UserAvatarProps) {
  return (
    <Avatar aria-hidden className={cn("size-9", className)}>
      <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary-ink">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

interface UserCellProps {
  name: string;
  detail?: string | null;
}

export function UserCell({ name, detail }: UserCellProps) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserAvatar name={name} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-foreground">{name}</span>
        {detail ? (
          <span className="block truncate text-xs text-muted-foreground">{detail}</span>
        ) : null}
      </span>
    </span>
  );
}
