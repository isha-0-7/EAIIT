import { cn } from "@/lib/utils";

export function PageBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[100rem] space-y-5 px-4 py-5 sm:px-6", className)}
      {...props}
    />
  );
}
