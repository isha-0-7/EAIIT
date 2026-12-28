"use client";

import { Pencil, Star, StarOff, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/design-system/status-badge";
import { Button } from "@/components/ui/button";
import { CertificateArt } from "@/features/certificates/components/certificate-art";
import { getErrorMessage } from "@/lib/api/types";
import { formatRelative, plural } from "@/lib/utils/format";
import type { CustomTemplate } from "@/lib/validations/templates";

import { useSetDefaultTemplate } from "../data/mutations";

interface TemplateCardProps {
  template: CustomTemplate;
  onEdit: () => void;
  onDelete: () => void;
}

export function TemplateCard({ template, onEdit, onDelete }: TemplateCardProps) {
  const { id, name, base, isDefault, courseCount, updatedAt, updatedByName } = template;
  const setDefault = useSetDefaultTemplate();
  const toggleDefault = () =>
    setDefault.mutate({ id, isDefault: !isDefault }, {
      onSuccess: () => toast.success(isDefault ? `${name} is no longer the default` : `New courses start with ${name}`),
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <article aria-label={name} className="surface flex h-full flex-col overflow-hidden rounded-xl">
      <CertificateArt template={base} style={template} hasLines className="w-full border-b" />
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold break-words">{name}</h2>
            {isDefault ? <StatusBadge tone="primary">Default</StatusBadge> : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {courseCount ? `Used by ${plural(courseCount, "course")}` : "Not used yet"}. Changed {formatRelative(updatedAt)} by {updatedByName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onEdit} aria-label={`Edit ${name}`}>
            <Pencil /> Edit
          </Button>
          <Button variant="outline" size="sm" disabled={setDefault.isPending} onClick={toggleDefault}>
            {isDefault ? <StarOff /> : <Star />} {isDefault ? "Remove as default" : "Set as default"}
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete} aria-label={`Delete ${name}`}>
            <Trash2 />
          </Button>
        </div>
      </div>
    </article>
  );
}
