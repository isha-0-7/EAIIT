"use client";

import { useState } from "react";

import { TextField } from "@/components/data-entry/field";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerForm, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";

interface LinkDrawerProps {
  title: string;
  label: string;
  hint: string;
  submitLabel: string;
  initialValue?: string;
  /** Returns an error message, or null when the address was accepted. */
  onSubmit: (value: string) => string | null;
  onRemove?: (() => void) | undefined;
  onClose: () => void;
}

/** Asks for one web address: for a link, or for an embedded video. */
export function LinkDrawer({ title, label, hint, submitLabel, initialValue = "", onSubmit, onRemove, onClose }: LinkDrawerProps) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string>();

  return (
    <Drawer open onOpenChange={(open) => !open && onClose()}>
      <DrawerHeader title={title} />
      <DrawerForm
        onSubmit={(event) => {
          event.preventDefault();
          const problem = onSubmit(value.trim());
          if (problem) setError(problem);
          else onClose();
        }}
      >
        <DrawerBody>
          <TextField label={label} isRequired hint={hint} error={error} type="url" inputMode="url" placeholder="https://" value={value} onChange={(event) => {
            setValue(event.target.value);
            setError(undefined);
          }} />
        </DrawerBody>
        <DrawerFooter>
          {onRemove ? (
            <Button
              type="button"
              variant="destructive"
              className="sm:mr-auto"
              onClick={() => {
                onRemove();
                onClose();
              }}
            >
              Remove link
            </Button>
          ) : null}
          <DrawerCancel />
          <Button type="submit">{submitLabel}</Button>
        </DrawerFooter>
      </DrawerForm>
    </Drawer>
  );
}
