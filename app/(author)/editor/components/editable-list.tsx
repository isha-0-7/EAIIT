"use client";

import { Plus } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { Button } from "@/components/ui/button";

import { moveItem, type Update } from "../context/draft-reducer";
import { ItemMenu } from "./item-menu";

interface EditableListProps<T extends { id: string }> {
  /** What one item is called, such as "Question". */
  noun: string;
  items: readonly T[];
  onChange: (update: Update<T[]>) => void;
  create: () => T;
  children: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
}

/** Items that an author can add, edit, reorder and delete. */
export function EditableList<T extends { id: string }>({ noun, items, onChange, create, children }: EditableListProps<T>) {
  const name = noun.toLowerCase();

  return (
    <div className="space-y-4">
      <ol className="space-y-4 empty:hidden">
        {items.map((item, index) => (
          <li key={item.id}>
            <Panel
              title={`${noun} ${index + 1}`}
              action={
                <ItemMenu
                  label={`${name} ${index + 1}`}
                  canMoveUp={index > 0}
                  canMoveDown={index < items.length - 1}
                  onMove={(step) => onChange((current) => moveItem(current, item.id, index + step))}
                  onRemove={() => onChange((current) => current.filter(({ id }) => id !== item.id))}
                />
              }
            >
              {children(item, (patch) => onChange((current) => current.map((other) => (other.id === item.id ? { ...other, ...patch } : other))), index)}
            </Panel>
          </li>
        ))}
      </ol>
      <Button variant="outline" onClick={() => onChange((current) => [...current, create()])}>
        <Plus /> Add {name}
      </Button>
    </div>
  );
}
