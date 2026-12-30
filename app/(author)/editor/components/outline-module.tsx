"use client";

import { GripVertical, Plus } from "lucide-react";
import { useState } from "react";

import { TextInput } from "@/components/data-entry/text-input";
import { Button } from "@/components/ui/button";
import { ActivityIcon } from "@/features/courses/components/activity-icon";
import { cn } from "@/lib/utils";
import type { CourseModule } from "@/lib/validations/course";
import { findActivityProblem } from "@/lib/validations/course-problems";

import { useDraft } from "../context/draft-context";
import { ItemMenu } from "./item-menu";
import type { Dragged, Removal } from "./outline";

interface OutlineModuleProps {
  module: CourseModule;
  index: number;
  selectedId: string;
  dragged: Dragged | null;
  onDrag: (dragged: Dragged | null) => void;
  onSelect: (lessonId: string) => void;
  onRemove: (removal: Removal) => void;
  onAdd: () => void;
}

export function OutlineModule({ module, index, selectedId, dragged, onDrag, onSelect, onRemove, onAdd }: OutlineModuleProps) {
  const { content, dispatch } = useDraft();
  /** Position where a dragged lesson would land. `module` marks the header. */
  const [target, setTarget] = useState<number | "module" | null>(null);
  const { lessons } = module;

  const startDrag = (item: Dragged) => (event: React.DragEvent) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
    event.stopPropagation();
    onDrag(item);
  };
  const over = (kind: Dragged["kind"], position: number | "module") => (event: React.DragEvent) => {
    if (dragged?.kind !== kind) return;
    event.preventDefault();
    event.stopPropagation();
    setTarget(position);
  };
  const dropLesson = (position: number) => (event: React.DragEvent) => {
    if (dragged?.kind !== "lesson") return;
    event.preventDefault();
    event.stopPropagation();
    dispatch({ type: "lesson.move", lessonId: dragged.id, moduleId: module.id, to: position });
    finish();
  };
  const finish = () => {
    setTarget(null);
    onDrag(null);
  };

  const moveLesson = (lessonId: string, position: number, step: -1 | 1) => {
    const next = position + step;
    const neighbor = content.modules[index + step];
    if (next >= 0 && next < lessons.length) {
      dispatch({ type: "lesson.move", lessonId, moduleId: module.id, to: next });
    } else if (neighbor) {
      // At the edge of a module, the lesson continues into the next one.
      dispatch({ type: "lesson.move", lessonId, moduleId: neighbor.id, to: step === 1 ? 0 : neighbor.lessons.length });
    }
  };

  return (
    <li
      onDragOver={over("module", "module")}
      onDragLeave={() => setTarget(null)}
      onDrop={(event) => {
        if (dragged?.kind !== "module") return dropLesson(lessons.length)(event);
        event.preventDefault();
        dispatch({ type: "module.move", moduleId: dragged.id, to: index });
        finish();
      }}
      className={cn("rounded-xl", target === "module" && "outline-2 outline-offset-4 outline-primary")}
    >
      <div className="flex items-center gap-1">
        <span draggable onDragStart={startDrag({ kind: "module", id: module.id })} onDragEnd={finish} title="Drag to move" className="cursor-grab py-2 text-muted-foreground">
          <GripVertical aria-hidden className="size-4" />
        </span>
        <TextInput
          aria-invalid={!module.title.trim()}
          placeholder="Module title"
          aria-label={`Title of module ${index + 1}`}
          value={module.title}
          onChange={(event) => dispatch({ type: "module.rename", moduleId: module.id, title: event.target.value })}
          className="border-transparent bg-transparent px-1.5 font-semibold hover:border-input"
        />
        <ItemMenu
          label={module.title}
          canMoveUp={index > 0}
          canMoveDown={index < content.modules.length - 1}
          onMove={(step) => dispatch({ type: "module.move", moduleId: module.id, to: index + step })}
          onRemove={() => onRemove({ kind: "module", id: module.id, title: module.title })}
        />
      </div>
      <ol className="mt-1 ml-2 border-l pl-2">
        {lessons.map((lesson, position) => {
          const isSelected = lesson.id === selectedId;
          return (
            <li
              key={lesson.id}
              draggable
              onDragStart={startDrag({ kind: "lesson", id: lesson.id })}
              onDragEnd={finish}
              onDragOver={over("lesson", position)}
              onDrop={dropLesson(position)}
              className={cn(
                "flex items-center rounded-lg border-t-2 border-transparent",
                target === position && "border-primary-strong",
                dragged?.id === lesson.id && "opacity-50",
                isSelected ? "bg-primary-soft text-primary-ink" : "hover:bg-accent",
              )}
            >
              <button
                type="button"
                aria-current={isSelected || undefined}
                onClick={() => onSelect(lesson.id)}
                className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className={cn("flex items-center gap-2", isSelected && "font-semibold")}>
                  <ActivityIcon type={lesson.activity.type} className="text-muted-foreground" />
                  <span className="truncate">{lesson.title || "Untitled"}</span>
                </span>
                {findActivityProblem(lesson) ? <span className="block pl-6 text-xs text-warning">Not finished</span> : null}
              </button>
              <ItemMenu
                label={lesson.title}
                canMoveUp={position > 0 || index > 0}
                canMoveDown={position < lessons.length - 1 || index < content.modules.length - 1}
                onMove={(step) => moveLesson(lesson.id, position, step)}
                onRemove={() => onRemove({ kind: "lesson", id: lesson.id, title: lesson.title })}
              />
            </li>
          );
        })}
      </ol>
      <Button variant="ghost" size="sm" className="mt-1 ml-3 text-primary-ink" onClick={onAdd} aria-label={`Add an activity to ${module.title}`}>
        <Plus /> Add activity
      </Button>
    </li>
  );
}
