"use client";

import { BookOpen, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { CardGrid } from "@/components/layouts/card-grid";
import { PageHeader } from "@/components/layouts/page-header";
import { Pagination } from "@/components/navigation/pagination";
import { Button, buttonVariants } from "@/components/ui/button";
import { CourseCard } from "@/features/courses/components/course-card";
import { useCourses, useCourseStats } from "@/features/courses/queries";
import { useCan } from "@/features/users/queries";
import { COURSE_CATEGORIES } from "@/lib/constants/options";
import { useListState } from "@/lib/utils/use-url-state";

import { CourseStatStrip } from "./course-stat-strip";
import { CreateCourseDrawer } from "./create-course-drawer";
import { StatusFilter } from "./status-filter";

const CATEGORIES = COURSE_CATEGORIES.map((value) => ({ value, label: value }));

export function CourseList() {
  const [isCreating, setIsCreating] = useState(false);
  const canWrite = useCan("courses:write");
  const list = useListState({ filters: ["status", "category"], defaultSort: "-updatedAt" });
  const query = useCourses(list.params);
  const stats = useCourseStats();

  return (
    <>
      <PageHeader
        title="Courses"
        description={canWrite ? "Write a course yourself, or start from a document in AI Studio." : "Everything that has been sent for review or published."}
      />
      {stats.isError ? null : <CourseStatStrip stats={stats.data} />}
      <StatusFilter stats={stats.data} value={list.value("status")} onChange={(value) => list.setFilter("status", value)} />
      <FilterBar
        action={
          canWrite ? (
            <>
              <Link href="/ai-studio" className={buttonVariants({ variant: "outline" })}>
                <Sparkles /> Draft with AI
              </Link>
              <Button onClick={() => setIsCreating(true)}>
                <Plus /> Create course
              </Button>
            </>
          ) : null
        }
      >
        <SearchFilter label="Search courses" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Category" allLabel="All categories" options={CATEGORIES} value={list.value("category")} onChange={(value) => list.setFilter("category", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <QueryView query={query} skeleton={<CardGridSkeleton />}>
        {(data) =>
          data.count ? (
            <div className="space-y-4">
              <CardGrid>
                {data.results.map((course) => (
                  <li key={course.id} className="grid">
                    <CourseCard course={course} href={`/courses?course=${course.id}`} />
                  </li>
                ))}
              </CardGrid>
              <Pagination page={data.page} pageSize={data.pageSize} count={data.count} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />
            </div>
          ) : (
            <Panel>
              <EmptyState
                icon={BookOpen}
                title={list.isFiltered ? "No courses match" : "No courses yet"}
                description={list.isFiltered ? "Change or clear the filters." : canWrite ? "Create your first course to get started." : "Courses show up here once an author submits them."}
                action={
                  list.isFiltered ? (
                    <Button variant="outline" onClick={list.clear}>Clear filters</Button>
                  ) : canWrite ? (
                    <Button onClick={() => setIsCreating(true)}>Create course</Button>
                  ) : null
                }
              />
            </Panel>
          )
        }
      </QueryView>
      <CreateCourseDrawer open={isCreating} onOpenChange={setIsCreating} />
    </>
  );
}
