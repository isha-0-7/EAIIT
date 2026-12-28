import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  /** The person's picture. Without one, or when it can't load, their initials show. */
  src?: string | null | undefined;
  className?: string;
}

export function UserAvatar({ name, src, className }: UserAvatarProps) {
  return (
    <Avatar aria-hidden className={cn("size-9", className)}>
      {src ? <AvatarImage src={src} alt="" /> : null}
      <AvatarFallback className="bg-primary-soft text-xs font-semibold text-primary-ink">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

interface UserCellProps {
  name: string;
  src?: string | null | undefined;
  detail?: string | null;
}

export function UserCell({ name, src, detail }: UserCellProps) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <UserAvatar name={name} src={src} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-foreground">{name}</span>
        {detail ? (
          <span className="block truncate text-xs text-muted-foreground">{detail}</span>
        ) : null}
      </span>
    </span>
  );
}
