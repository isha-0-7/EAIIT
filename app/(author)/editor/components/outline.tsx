"use client";

import { ChevronDown, Plus } from "lucide-react";
import { useState } from "react";

import { Panel } from "@/components/design-system/panel";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ActivityType } from "@/lib/validations/activities";

import { useDraft } from "../context/draft-context";
import { newId, newLesson } from "../context/new-lesson";
import { ActivityPicker } from "./activity-picker";
import { OutlineModule } from "./outline-module";

export interface Dragged {
  kind: "module" | "lesson";
  id: string;
}

export interface Removal {
  kind: "module" | "lesson";
  id: string;
  title: string;
}

interface OutlineProps {
  selectedId: string;
  onSelect: (lessonId: string) => void;
}

export function Outline({ selectedId, onSelect }: OutlineProps) {
  const { content, dispatch } = useDraft();
  const [isOpen, setIsOpen] = useState(false);
  const [dragged, setDragged] = useState<Dragged | null>(null);
  const [removal, setRemoval] = useState<Removal | null>(null);
  const [addingTo, setAddingTo] = useState<{ id: string; title: string } | null>(null);

  const addModule = () => {
    const lesson = newLesson("page");
    dispatch({ type: "module.add", moduleId: newId(), lesson });
    onSelect(lesson.id);
  };
  const addActivity = (type: ActivityType) => {
    if (!addingTo) return;
    const lesson = newLesson(type);
    dispatch({ type: "lesson.add", moduleId: addingTo.id, lesson });
    onSelect(lesson.id);
    setAddingTo(null);
    setIsOpen(false);
  };
  const remove = () => {
    if (removal?.kind === "module") dispatch({ type: "module.remove", moduleId: removal.id });
    if (removal?.kind === "lesson") dispatch({ type: "lesson.remove", lessonId: removal.id });
    setRemoval(null);
  };

  return (
    <Panel className="lg:sticky lg:top-6 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto" aria-label="Course outline">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex w-full items-center justify-between rounded-lg font-heading font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
      >
        Course outline
        <ChevronDown aria-hidden className={cn("size-5 transition-transform", isOpen && "rotate-180")} />
      </button>
      <h2 className="hidden text-base font-semibold lg:block">Course outline</h2>
      <div className={cn("mt-4 space-y-5 lg:block", !isOpen && "hidden")}>
        <ol className="space-y-5">
          {content.modules.map((module, index) => (
            <OutlineModule
              key={module.id}
              module={module}
              index={index}
              selectedId={selectedId}
              dragged={dragged}
              onDrag={setDragged}
              onSelect={(id) => {
                onSelect(id);
                setIsOpen(false);
              }}
              onRemove={setRemoval}
              onAdd={() => setAddingTo(module)}
            />
          ))}
        </ol>
        <Button variant="outline" className="w-full" onClick={addModule}>
          <Plus /> Add module
        </Button>
      </div>
      <ActivityPicker moduleTitle={addingTo?.title ?? null} onClose={() => setAddingTo(null)} onPick={addActivity} />
      <ConfirmDialog
        open={removal !== null}
        onOpenChange={(open) => !open && setRemoval(null)}
        title={`Delete “${removal?.title ?? ""}”?`}
        description={removal?.kind === "module" ? "All of its activities are deleted too. You can't undo this." : "Its content is deleted too. You can't undo this."}
        confirmLabel={removal?.kind === "module" ? "Delete module" : "Delete activity"}
        isDestructive
        onConfirm={remove}
      />
    </Panel>
  );
}
