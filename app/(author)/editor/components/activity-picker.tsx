"use client";

import { SearchX } from "lucide-react";
import { useState } from "react";

import { SearchFilter } from "@/components/data-entry/filters";
import { EmptyState } from "@/components/feedback/empty-state";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/layouts/drawer";
import { ACTIVITY_CATEGORIES, ACTIVITY_TYPES, type ActivityCategory } from "@/features/courses/activity-types";
import { ActivityIcon } from "@/features/courses/components/activity-icon";
import { cn } from "@/lib/utils";
import type { ActivityType } from "@/lib/validations/activities";

interface ActivityPickerProps {
  /** The module that gets the activity. Null closes the drawer. */
  moduleTitle: string | null;
  onClose: () => void;
  onPick: (type: ActivityType) => void;
}

const TYPES = Object.keys(ACTIVITY_TYPES) as ActivityType[];

export function ActivityPicker({ moduleTitle, onClose, onPick }: ActivityPickerProps) {
  return (
    <Drawer open={moduleTitle !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerHeader title="Add an activity" description={moduleTitle ? `It goes at the end of “${moduleTitle}”.` : undefined} />
      <DrawerBody>
        <PickerList onPick={onPick} />
      </DrawerBody>
    </Drawer>
  );
}

function PickerList({ onPick }: Pick<ActivityPickerProps, "onPick">) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ActivityCategory | null>(null);
  const needle = search.trim().toLowerCase();
  const groups = ACTIVITY_CATEGORIES.filter((name) => !category || name === category)
    .map((name) => ({
      name,
      types: TYPES.filter((type) => {
        const info = ACTIVITY_TYPES[type];
        return info.category === name && `${info.label} ${info.description}`.toLowerCase().includes(needle);
      }),
    }))
    .filter((group) => group.types.length);

  return (
    <>
      <div className="grid [&>div]:max-w-none">
        <SearchFilter label="Search activities" value={search} onChange={setSearch} />
      </div>
      <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
        {[null, ...ACTIVITY_CATEGORIES].map((name) => (
          <button
            key={name ?? "all"}
            type="button"
            aria-pressed={name === category}
            onClick={() => setCategory(name)}
            className={cn(
              "h-10 rounded-full border px-3.5 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              name === category ? "border-primary-strong bg-primary-soft text-primary-ink" : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {name ?? "All"}
          </button>
        ))}
      </div>
      {groups.map(({ name, types }) => (
        <section key={name} aria-label={name} className="space-y-2">
          <h3 className="text-sm font-semibold">{name}</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {types.map((type) => (
              <li key={type} className="grid">
                <button
                  type="button"
                  onClick={() => onPick(type)}
                  className="flex items-start gap-3 rounded-xl border bg-card p-3 text-left outline-none transition-colors hover:border-primary-strong hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="glossy grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink">
                    <ActivityIcon type={type} className="size-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{ACTIVITY_TYPES[type].label}</span>
                    <span className="block text-xs text-muted-foreground">{ACTIVITY_TYPES[type].description}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.length ? null : <EmptyState icon={SearchX} title="No activities match" className="py-8" />}
    </>
  );
}
