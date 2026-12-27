"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

/**
 * Opens from the right, for forms and other tasks started from a page. The
 * header and footer stay in view while the body scrolls. Yes or no questions
 * use `ConfirmDialog` instead.
 */
export function Drawer({ open, onOpenChange, children }: DrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="gap-0 data-[side=right]:w-full sm:data-[side=right]:max-w-lg">{children}</SheetContent>
    </Sheet>
  );
}

interface DrawerHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
}

export function DrawerHeader({ title, description }: DrawerHeaderProps) {
  return (
    <SheetHeader className="shrink-0 gap-1 border-b py-4 pr-14 pl-5">
      <SheetTitle className="text-lg leading-snug font-semibold break-words">{title}</SheetTitle>
      {description ? <SheetDescription className="break-words">{description}</SheetDescription> : null}
    </SheetHeader>
  );
}

/** A form that fills the drawer. Put a `DrawerBody` and a `DrawerFooter` in it. */
export function DrawerForm({ className, ...props }: React.ComponentProps<"form">) {
  return <form noValidate className={cn("flex min-h-0 flex-1 flex-col", className)} {...props} />;
}

export function DrawerBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-h-0 flex-1 space-y-5 overflow-y-auto p-5", className)} {...props} />;
}

export function DrawerFooter({ children }: { children: React.ReactNode }) {
  return (
    <SheetFooter className="shrink-0 flex-row flex-wrap justify-end border-t px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] *:flex-1 sm:*:flex-none">
      {children}
    </SheetFooter>
  );
}

export function DrawerCancel({ children = "Cancel" }: { children?: React.ReactNode }) {
  return <SheetClose render={<Button type="button" variant="outline" />}>{children}</SheetClose>;
}
