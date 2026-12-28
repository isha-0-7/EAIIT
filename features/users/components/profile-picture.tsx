"use client";

import { Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/data-display/user-avatar";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api/types";
import { PictureError } from "@/lib/utils/avatar-image";

import { useSaveAvatar } from "../mutations";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MEGABYTES = 10;

/** Uploads or removes the person's own picture. Without one, their initials show. */
export function ProfilePicture({ name, src }: { name: string; src: string | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const save = useSaveAvatar();

  const submit = (file: File | null) => {
    setProblem(null);
    save.mutate(file, {
      onSuccess: () => toast.success(file ? "Picture saved" : "Picture removed"),
      onError: (error) => setProblem(error instanceof PictureError ? error.message : getErrorMessage(error)),
    });
  };
  const take = (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) setProblem("Choose a JPG, PNG or WebP picture");
    else if (file.size > MAX_MEGABYTES * 1024 * 1024) setProblem(`Choose a picture smaller than ${MAX_MEGABYTES} MB`);
    else submit(file);
  };

  return (
    <div className="flex flex-wrap items-center gap-5">
      <UserAvatar name={name} src={src} className="size-20 **:data-[slot=avatar-fallback]:text-2xl" />
      <div className="min-w-0 flex-1 basis-60 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={save.isPending} onClick={() => input.current?.click()}>
            <Upload /> {save.isPending ? "Saving…" : src ? "Change picture" : "Upload picture"}
          </Button>
          {src ? (
            <Button type="button" variant="ghost" disabled={save.isPending} onClick={() => submit(null)}>
              <Trash2 /> Remove
            </Button>
          ) : null}
        </div>
        <input
          ref={input}
          type="file"
          accept={TYPES.join(",")}
          aria-label="Profile picture"
          hidden
          onChange={(event) => {
            take(event.target.files?.[0]);
            // Choosing the same file again has to count as a change.
            event.target.value = "";
          }}
        />
        {problem ? (
          <p role="alert" className="text-[0.8125rem] font-medium text-critical">{problem}</p>
        ) : (
          <p className="text-[0.8125rem] text-muted-foreground">Optional. JPG, PNG or WebP. Without a picture, people see your initials.</p>
        )}
      </div>
    </div>
  );
}
