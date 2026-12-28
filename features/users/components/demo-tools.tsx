"use client";

import { useQuery } from "@tanstack/react-query";
import { FlaskConical } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { ROLE_LABELS, ROLES } from "@/lib/auth/role-guards";
import { IS_DEMO } from "@/lib/constants/demo";
import { cn } from "@/lib/utils";

import { useAiOutage, useResetDemo, useSwitchDemoRole } from "../mutations";
import { demoQuery, useSession } from "../queries";

/** Tools for trying the demo. They're left out when a real backend is used. */
export function DemoTools() {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { data: session } = useSession();
  const { data: demo } = useQuery(demoQuery);
  const switchRole = useSwitchDemoRole();
  const outage = useAiOutage();
  const reset = useResetDemo();

  if (!IS_DEMO) return null;

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger render={<Button variant="ghost" aria-label="Demo tools" className="px-2.5 text-muted-foreground" />}>
          <FlaskConical />
          <span className="hidden md:inline">Demo</span>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 max-w-[calc(100vw-2rem)] gap-4 p-4">
          <PopoverHeader>
            <PopoverTitle className="font-semibold">Demo tools</PopoverTitle>
            <PopoverDescription>
              Everything you see is sample data stored in this browser.
            </PopoverDescription>
          </PopoverHeader>
          <fieldset disabled={switchRole.isPending}>
            <legend className="mb-2 text-sm font-semibold">Use EAIIT as</legend>
            <div className="grid grid-cols-2 gap-1.5">
              {ROLES.map((role) => {
                const isCurrent = session?.roles.includes(role) ?? false;
                return (
                  <Button
                    key={role}
                    variant="outline"
                    aria-pressed={isCurrent}
                    className={cn("justify-start", isCurrent && "border-primary-strong bg-primary-soft text-primary-ink")}
                    onClick={() => {
                      setIsOpen(false);
                      switchRole.mutate(role);
                    }}
                  >
                    {ROLE_LABELS[role]}
                  </Button>
                );
              })}
            </div>
          </fieldset>
          <div className="flex items-center justify-between gap-3 border-t pt-4">
            <Label htmlFor="ai-outage" className="font-normal">
              Simulate an AI outage
            </Label>
            <Switch
              id="ai-outage"
              checked={demo?.aiOutage ?? false}
              disabled={outage.isPending || !session}
              onCheckedChange={(checked) => outage.mutate(checked)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false);
              setIsConfirming(true);
            }}
          >
            Reset demo data
          </Button>
        </PopoverContent>
      </Popover>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Reset demo data?"
        description="Every course, assignment and account that you added in this browser will be removed."
        confirmLabel="Reset data"
        isDestructive
        isPending={reset.isPending}
        onConfirm={() => reset.mutate(undefined, { onSettled: () => setIsConfirming(false) })}
      />
    </>
  );
}
