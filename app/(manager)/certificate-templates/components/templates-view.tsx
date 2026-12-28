"use client";

import { Award, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { Drawer } from "@/components/layouts/drawer";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { useCustomTemplates } from "@/features/certificates/queries";
import { getErrorMessage } from "@/lib/api/types";
import { plural } from "@/lib/utils/format";
import type { CustomTemplate } from "@/lib/validations/templates";

import { useDeleteTemplate } from "../data/mutations";
import { TemplateCard } from "./template-card";
import { TemplateForm } from "./template-form";

export function TemplatesView() {
  const query = useCustomTemplates();
  const [editing, setEditing] = useState<CustomTemplate | "new" | null>(null);
  const [deleting, setDeleting] = useState<CustomTemplate | null>(null);
  const remove = useDeleteTemplate();

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success("Template deleted");
        setDeleting(null);
      },
      onError: (error) => toast.error(getErrorMessage(error)),
    });
  };
  const createButton = (
    <Button onClick={() => setEditing("new")}>
      <Plus /> New template
    </Button>
  );

  return (
    <>
      <PageHeader title="Certificate templates" description="Your organization's own colors and wording. Issued certificates never change." />
      <QueryView query={query} skeleton={<CardGridSkeleton count={3} />}>
        {(templates) =>
          templates.length ? (
            <div className="space-y-4">
              <div className="flex justify-end">{createButton}</div>
              <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {templates.map((template) => (
                  <li key={template.id}>
                    <TemplateCard template={template} onEdit={() => setEditing(template)} onDelete={() => setDeleting(template)} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Panel>
              <EmptyState icon={Award} title="No templates yet" description="Start from one of the ready-made designs. Authors can then choose your template for their courses." action={createButton} />
            </Panel>
          )
        }
      </QueryView>
      <Drawer open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing ? <TemplateForm key={editing === "new" ? "new" : editing.id} template={editing === "new" ? null : editing} onDone={() => setEditing(null)} /> : null}
      </Drawer>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "this template"}?`}
        description={deleting?.courseCount ? `${plural(deleting.courseCount, "course")} will go back to the ready-made design. Issued certificates stay the same.` : "No course uses it. Issued certificates stay the same."}
        confirmLabel="Delete template"
        isDestructive
        isPending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
