"use client";

import { ClipboardCheck, Eye, History, Info, MessagesSquare } from "lucide-react";

import { DetailList } from "@/components/data-display/detail-list";
import { Panel } from "@/components/design-system/panel";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CourseCover } from "@/features/courses/components/course-cover";
import { CoursePreview } from "@/features/courses/components/course-preview";
import { CourseStatus } from "@/features/courses/components/course-status";
import { ReviewHistory } from "@/features/courses/components/review-history";
import { useCourse } from "@/features/courses/queries";
import { useCustomTemplates } from "@/features/certificates/queries";
import { CERTIFICATE_TEMPLATES } from "@/lib/constants/templates";
import { formatMinutes, formatRelative, plural } from "@/lib/utils/format";
import { useUrlState } from "@/lib/utils/use-url-state";
import type { CourseDetail } from "@/lib/validations/course";

import { CourseActions } from "./course-actions";
import { ResponsesTab } from "./responses/responses-tab";
import { StatusNotice } from "./status-notice";
import { VersionHistory } from "./version-history";
import { CourseDetailsSkeleton } from "./courses-skeleton";

const TABS = ["responses", "reviews", "versions", "details"];

export function CourseDetails({ id }: { id: string }) {
  return <QueryView query={useCourse(id)} skeleton={<CourseDetailsSkeleton />}>{(course) => <Details course={course} />}</QueryView>;
}

function Details({ course }: { course: CourseDetail }) {
  const { get, set } = useUrlState();
  const isPublished = course.versions.length > 0;
  const tab = TABS.includes(get("tab")) ? get("tab") : "preview";
  const lessons = course.lessonsPerModule.reduce((sum, count) => sum + count, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={course.title}
        crumbs={[{ label: "Courses", href: "/courses" }]}
        description={course.description}
        meta={<CourseStatus status={course.status} />}
        actions={<CourseActions course={course} />}
      />
      <StatusNotice course={course} />
      <Tabs value={tab} onValueChange={(value) => set({ tab: value === "preview" ? "" : String(value) })} className="gap-4">
        <TabsList>
          <TabsTrigger value="preview"><Eye aria-hidden /> Preview</TabsTrigger>
          {isPublished ? <TabsTrigger value="responses"><MessagesSquare aria-hidden /> Responses</TabsTrigger> : null}
          <TabsTrigger value="reviews"><ClipboardCheck aria-hidden /> Reviews</TabsTrigger>
          <TabsTrigger value="versions"><History aria-hidden /> Versions</TabsTrigger>
          <TabsTrigger value="details"><Info aria-hidden /> Details</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">
          <CoursePreview content={course.content} />
        </TabsContent>
        {isPublished ? (
          <TabsContent value="responses">
            <ResponsesTab course={course} />
          </TabsContent>
        ) : null}
        <TabsContent value="reviews">
          <Panel>
            <ReviewHistory events={course.reviews} />
          </Panel>
        </TabsContent>
        <TabsContent value="versions">
          <VersionHistory course={course} />
        </TabsContent>
        <TabsContent value="details">
          <Panel>
            <div className="grid gap-6 sm:grid-cols-[minmax(0,20rem)_1fr]">
              <CourseCover title={course.title} category={course.category} thumbnailAssetId={course.thumbnailAssetId} coverTemplate={course.coverTemplate} className="aspect-video rounded-xl" />
              <DetailList
                items={[
                  { label: "Description", value: course.description || "None yet" },
                  { label: "Category", value: course.category },
                  { label: "Author", value: course.authorName },
                  { label: "How it was made", value: course.source === "ai" ? "Drafted with AI, then edited and reviewed by people" : "Written by hand" },
                  { label: "Length", value: `${plural(lessons, "activity", "activities")}, ${formatMinutes(course.minutes)}` },
                  { label: "Quiz", value: `${plural(course.questionCount, "question")}, pass mark ${course.content.quiz.passMark}%` },
                  { label: "Certificate design", value: <CertificateName content={course.content} /> },
                  { label: "Last changed", value: formatRelative(course.updatedAt) },
                ]}
              />
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CertificateName({ content }: { content: CourseDetail["content"] }) {
  const { data } = useCustomTemplates();
  const custom = data?.find(({ id }) => id === content.certificateTemplateId);

  return custom?.name ?? CERTIFICATE_TEMPLATES.find(({ id }) => id === content.certificateTemplate)?.name;
}
