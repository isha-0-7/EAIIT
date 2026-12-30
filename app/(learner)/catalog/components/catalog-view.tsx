"use client";

import { Compass } from "lucide-react";
import { useState } from "react";

import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { LessonTrack } from "@/components/design-system/lesson-track";
import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { CardGrid } from "@/components/layouts/card-grid";
import { PageHeader } from "@/components/layouts/page-header";
import { CourseCover } from "@/features/courses/components/course-cover";
import { useCatalog } from "@/features/learning/queries";
import { COURSE_CATEGORIES } from "@/lib/constants/options";
import { formatMinutes, plural } from "@/lib/utils/format";
import { useUrlState } from "@/lib/utils/use-url-state";
import type { CatalogCourse } from "@/lib/validations/learning";

import { CourseSheet } from "./course-sheet";

const CATEGORIES = COURSE_CATEGORIES.map((value) => ({ value, label: value }));

export function CatalogView() {
  const { get, set } = useUrlState();
  const [selected, setSelected] = useState<CatalogCourse | null>(null);
  const query = useCatalog();
  const search = get("search");
  const category = get("category");
  const term = search.trim().toLowerCase();

  return (
    <>
      <PageHeader title="Catalog" description="Published courses. Your administrator assigns them." />
      <FilterBar>
        <SearchFilter label="Search the catalog" value={search} onChange={(value) => set({ search: value })} />
        <SelectFilter label="Category" allLabel="All categories" options={CATEGORIES} value={category} onChange={(value) => set({ category: value })} />
        <ClearFilters isVisible={Boolean(search || category)} onClear={() => set({ search: "", category: "" })} />
      </FilterBar>
      <QueryView query={query} skeleton={<CardGridSkeleton />}>
        {(all) => {
          const courses = all
            .filter((course) => !category || course.category === category)
            .filter((course) => `${course.title} ${course.description}`.toLowerCase().includes(term));
          if (!courses.length) {
            return (
              <Panel>
                <EmptyState icon={Compass} title={all.length ? "No courses match" : "No courses yet"} description={all.length ? "Change or clear the filters." : "Courses show up here once they are published."} />
              </Panel>
            );
          }
          return (
            <CardGrid>
              {courses.map((course) => (
                <li key={course.id} className="grid">
                  <CatalogCard course={course} onOpen={() => setSelected(course)} />
                </li>
              ))}
            </CardGrid>
          );
        }}
      </QueryView>
      <CourseSheet course={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function CatalogCard({ course, onOpen }: { course: CatalogCourse; onOpen: () => void }) {
  const lessons = course.lessonsPerModule.reduce((sum, count) => sum + count, 0);

  return (
    <article className="surface relative flex flex-col overflow-hidden card-pop rounded-2xl">
      <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="aspect-[5/2]" />
      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-[0.8125rem] text-muted-foreground">
          {course.category}
          {course.assignmentId ? <StatusBadge tone="primary">Assigned to you</StatusBadge> : null}
        </div>
        <div className="flex-1 space-y-1">
          <h2 className="text-[0.9375rem] leading-snug font-semibold">
            <button type="button" onClick={onOpen} className="text-left outline-none after:absolute after:inset-0">
              {course.title}
            </button>
          </h2>
          <p className="line-clamp-2 text-sm text-muted-foreground">{course.description}</p>
        </div>
        <LessonTrack modules={course.lessonsPerModule} label={plural(lessons, "activity", "activities")} />
        <p className="text-[0.8125rem] text-muted-foreground">
          {plural(lessons, "activity", "activities")}, {formatMinutes(course.minutes)}
        </p>
      </div>
    </article>
  );
}
