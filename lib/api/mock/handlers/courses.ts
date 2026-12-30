import { z } from "zod";

import { hasPermission, ROLE_PERMISSIONS } from "@/lib/auth/permissions";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { type CourseStats,
  courseContentSchema,
  courseStatusSchema,
  createCourseInput,
  type CourseContent,
  type CourseDetail,
  type CourseSummary,
} from "@/lib/validations/course";
import { findProblems } from "@/lib/validations/course-problems";
import { optionalText } from "@/lib/validations/text";

import { courseReviewer, reviewerOf } from "../hierarchy";
import { listRows } from "../list";
import { isBy, trendOf } from "@/lib/utils/trend";

import { getDefaultCertificate } from "../certificate-defaults";
import { countStatus } from "../past";
import { notify } from "../notify";
import { audit, deny, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { CourseRow, Db, UserRow } from "../types";

function contentOf(course: CourseRow): CourseContent {
  const content = course.draft ?? course.versions.at(-1)?.content;
  if (!content) throw new HttpError(500, "This course has no content.");

  return content;
}

export function countLessons(content: CourseContent): number[] {
  return content.modules.map((module) => module.lessons.length);
}

export function countMinutes(content: CourseContent): number {
  return content.modules
    .flatMap((module) => module.lessons)
    .reduce((sum, lesson) => sum + lesson.minutes, 0);
}

function workingVersion(course: CourseRow): number {
  return (course.versions.at(-1)?.number ?? 0) + (course.draft ? 1 : 0);
}

function toSummary(db: Db, course: CourseRow): CourseSummary {
  const content = contentOf(course);

  return {
    id: course.id,
    title: content.title,
    description: content.description,
    category: content.category,
    thumbnailAssetId: content.thumbnailAssetId, coverTemplate: content.coverTemplate,
    status: course.status,
    source: course.source,
    authorId: course.authorId,
    authorName: db.users.find((user) => user.id === course.authorId)?.name ?? "Former author",
    updatedAt: course.updatedAt,
    submittedAt: course.submittedAt,
    workingVersion: workingVersion(course),
    publishedVersion: course.versions.at(-1)?.number ?? null,
    lessonsPerModule: countLessons(content),
    minutes: countMinutes(content),
    questionCount: content.quiz.questions.length,
  };
}

function toDetail(db: Db, course: CourseRow): CourseDetail {
  return {
    ...toSummary(db, course),
    content: contentOf(course),
    hasDraft: course.draft !== null,
    revision: course.revision,
    versions: [...course.versions].reverse(),
    reviews: db.reviews
      .filter((review) => review.courseId === course.id)
      .sort((a, b) => b.at.localeCompare(a.at)),
  };
}

function findCourse(context: Context): CourseRow {
  return findOwn(context, context.db.courses, context.params.id ?? "", "course");
}

export function newCourse(
  context: Pick<Context, "now">,
  owner: { orgId: string; authorId: string },
  source: CourseRow["source"],
  draft: CourseContent,
): CourseRow {
  const at = context.now.toISOString();

  return {
    ...owner,
    id: newId("crs"),
    source,
    status: "draft",
    createdAt: at,
    updatedAt: at,
    submittedAt: null,
    submittedById: null,
    approvedByName: null,
    draft,
    revision: 1,
    versions: [],
  };
}

function record(
  { db, now, user }: Context,
  course: CourseRow,
  type: "submitted" | "comment" | "approved" | "sent_back" | "published",
  comment = "",
) {
  db.reviews.push({
    id: newId("rev"),
    courseId: course.id,
    versionNumber: workingVersion(course),
    type,
    actorId: user.id,
    actorName: user.name,
    comment,
    at: now.toISOString(),
  });
}

/** Reviewers see published courses, and what their own authors have submitted. */
function canList(db: Db, user: UserRow, course: CourseRow): boolean {
  if (user.role !== "reviewer" || course.status === "published") return true;

  return courseReviewer(db, course)?.id === user.id && (course.status !== "draft" || course.versions.length > 0);
}

/** Refuses reviewers whose authors didn't write the course. */
function assertOwnReview(context: Context, course: CourseRow) {
  const { db, user } = context;
  if (user.role !== "reviewer" || course.status === "published" || courseReviewer(db, course)?.id === user.id) return;
  deny(context, `course ${course.id}`, "Belongs to another reviewer");
}

route("GET", "/courses", ["courses:read"], ({ db, orgId, request, user }) => {
  const status = courseStatusSchema.safeParse(request.query.get("status")).data;
  const category = request.query.get("category");
  const rows = db.courses
    .filter((course) => course.orgId === orgId)
    .filter((course) => canList(db, user, course))
    .filter((course) => !status || course.status === status)
    .map((course) => toSummary(db, course))
    .filter((course) => !category || course.category === category);

  return listRows(rows, request.query, ["title", "category", "authorName"]);
});

route("GET", "/courses/stats", ["courses:read"], ({ db, now, orgId, user }): CourseStats => {
  const courses = db.courses.filter((course) => course.orgId === orgId && canList(db, user, course));
  const count = (status: CourseRow["status"]) =>
    courses.filter((course) => course.status === status).length;

  return {
    total: courses.length,
    draft: count("draft"),
    inReview: count("in_review"),
    changesRequested: count("changes_requested"),
    approved: count("approved"),
    published: count("published"),
    trends: {
      total: trendOf(now, (at) => courses.filter((course) => isBy(course.createdAt, at)).length),
      inReview: trendOf(now, (at) => countStatus(db, courses, "in_review", at, now)),
      changesRequested: trendOf(now, (at) => countStatus(db, courses, "changes_requested", at, now)),
      published: trendOf(now, (at) => countStatus(db, courses, "published", at, now)),
    },
  };
});

route("GET", "/courses/:id", ["courses:read"], (context) => {
  const course = findCourse(context);
  assertOwnReview(context, course);

  return toDetail(context.db, course);
});

route("POST", "/courses", ["courses:write"], (context) => {
  const { db, orgId, request, user } = context;
  const input = createCourseInput.parse(request.body);
  const course = newCourse(context, { orgId, authorId: user.id }, "manual", {
    ...input,
    thumbnailAssetId: null, coverTemplate: null, ...getDefaultCertificate(db, orgId),
    modules: [
      {
        id: newId("mod"),
        title: "Module 1",
        lessons: [
          {
            id: newId("les"),
            title: "Lesson 1",
            minutes: 5,
            doc: { type: "doc", content: [{ type: "paragraph" }] },
            activity: { type: "page" },
          },
        ],
      },
    ],
    quiz: {
      instructions: "Choose the best answer to each question. You can change your answers until you submit.",
      passMark: 80,
      questions: [],
    },
  });
  db.courses.push(course);

  return toDetail(db, course);
});

route("PUT", "/courses/:id/draft", ["courses:write"], (context) => {
  const { now, request } = context;
  const course = findCourse(context);
  const { content, revision } = z
    .object({ content: courseContentSchema, revision: z.number() })
    .parse(request.body);

  if (!course.draft) {
    throw new HttpError(409, "Published versions can't change. Create a new version to edit.");
  }
  if (course.status !== "draft" && course.status !== "changes_requested") {
    throw new HttpError(409, "This course is locked while it is in review.");
  }
  if (revision !== course.revision) {
    throw new HttpError(409, "This course was changed in another window. Reload to get the latest version.");
  }
  course.draft = content;
  course.revision += 1;
  course.updatedAt = now.toISOString();

  return { revision: course.revision, updatedAt: course.updatedAt };
});

route("POST", "/courses/:id/submit", ["courses:write"], (context) => {
  const { db, now, user } = context;
  const course = findCourse(context);

  if (course.status === "in_review") return toDetail(db, course);
  if (!course.draft || (course.status !== "draft" && course.status !== "changes_requested")) {
    throw new HttpError(409, "Only a draft can be submitted for review.");
  }
  const problems = findProblems(course.draft);
  if (problems.length) throw new HttpError(422, `${problems.join(". ")}.`);
  const reviewer = reviewerOf(db, user);
  if (reviewer?.status !== "active") {
    throw new HttpError(409, "You don't have an active reviewer. Ask your administrator to assign one.");
  }

  course.status = "in_review";
  course.submittedAt = now.toISOString();
  course.submittedById = user.id;
  course.updatedAt = course.submittedAt;
  record(context, course, "submitted");
  audit(context, "course.submitted", course.draft.title, `Version ${workingVersion(course)} sent for review`);

  notify(db, now, reviewer.id, {
    type: "review",
    title: "Course ready for review",
    body: `${user.name} submitted ${course.draft.title}.`,
    href: `/review?course=${course.id}`,
  });

  return toDetail(db, course);
});

route("POST", "/courses/:id/reviews", ["courses:review"], (context) => {
  const { db, now, request, user } = context;
  const course = findCourse(context);
  assertOwnReview(context, course);
  const { decision, comment } = z
    .object({ decision: z.enum(["approve", "send_back", "comment"]), comment: optionalText(TEXT_LIMITS.notes) })
    .parse(request.body);

  if (course.status !== "in_review" || !course.draft) {
    throw new HttpError(409, "This course isn't waiting for review.");
  }
  if (decision !== "comment" && course.submittedById === user.id) {
    throw new HttpError(409, "Someone else has to review a course that you submitted.");
  }
  if (decision !== "approve" && !comment) {
    throw new HttpError(422, decision === "comment" ? "Write a comment first." : "Tell the author what to change.");
  }

  const { title } = course.draft;
  const version = workingVersion(course);
  if (decision === "comment") {
    record(context, course, "comment", comment);
  } else if (decision === "approve") {
    course.status = "approved";
    course.approvedByName = user.name;
    record(context, course, "approved", comment);
    audit(context, "course.approved", title, `Version ${version}`);
  } else {
    course.status = "changes_requested";
    course.approvedByName = null;
    record(context, course, "sent_back", comment);
    audit(context, "course.sent_back", title, comment);
  }
  course.updatedAt = now.toISOString();

  notify(db, now, course.authorId, {
    type: "review",
    title: { approve: "Course approved", send_back: "Changes requested", comment: "New review comment" }[decision],
    body: decision === "approve" ? `${user.name} approved ${title}. It's ready to publish.` : `${user.name} on ${title}: ${comment}`,
    href: `/courses?course=${course.id}`,
  });

  return toDetail(db, course);
});

route("POST", "/courses/:id/publish", ["courses:publish"], (context) => {
  const { db, now, user } = context;
  const course = findCourse(context);
  assertOwnReview(context, course);

  // A repeated request finds nothing to publish and must not add a version.
  if (course.status === "published") return toDetail(db, course);
  if (course.status !== "approved" || !course.draft || !course.approvedByName) {
    throw new HttpError(409, "A reviewer has to approve this course before it can be published.");
  }
  record(context, course, "published");
  const number = workingVersion(course);
  course.versions.push({
    number,
    publishedAt: now.toISOString(),
    publishedByName: user.name,
    approvedByName: course.approvedByName,
    content: course.draft,
  });
  course.draft = null;
  course.status = "published";
  course.submittedAt = null;
  course.submittedById = null;
  course.approvedByName = null;
  course.updatedAt = now.toISOString();
  audit(context, "course.published", contentOf(course).title, `Version ${number}`);

  return toDetail(db, course);
});

route("POST", "/courses/:id/versions", ["courses:write"], (context) => {
  const { db, now } = context;
  const course = findCourse(context);
  const latest = course.versions.at(-1);

  if (course.draft) return toDetail(db, course);
  if (!latest) throw new HttpError(409, "There is no published version to start from.");

  course.draft = structuredClone(latest.content);
  course.status = "draft";
  course.versionStartedAt = now.toISOString();
  course.revision += 1;
  course.updatedAt = now.toISOString();
  audit(context, "course.version_created", latest.content.title, `Version ${latest.number + 1} started`);

  return toDetail(db, course);
});

// Learners upload the files they hand in.
route("POST", "/assets", ["courses:write", "learning:read"], ({ db, orgId, request, user }) => {
  const { file } = request;
  if (!file) throw new HttpError(422, "Choose a file to upload.");

  const asset = { id: newId("ast"), name: file.name, type: file.type, size: file.size };
  db.assets.push({ ...asset, orgId, ownerId: user.role === "learner" ? user.id : null });

  return asset;
});

// The mock's equivalent of a permission check in front of file storage.
route("GET", "/assets/:id", [], (context) => {
  const { orgId: _orgId, ownerId, ...asset } = findOwn(context, context.db.assets, context.params.id ?? "", "file");
  // What a learner hands in is for them and the course team only.
  if (ownerId && ownerId !== context.user.id && !hasPermission({ permissions: ROLE_PERMISSIONS[context.user.role] }, "courses:read")) {
    deny(context, `file ${asset.id}`, "Belongs to another learner");
  }

  return { ...asset, url: `mock:${asset.id}` };
});
