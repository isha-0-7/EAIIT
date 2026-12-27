import { isCompletePath } from "@/lib/utils/branching";
import { isWebAddress } from "@/lib/utils/web-address";
import type { Activity } from "@/lib/validations/activities";
import {
  gradeInput,
  responseRequest,
  type ActivityResponse,
  type ActivityState,
  type ResponseData,
  type ResponseInput,
} from "@/lib/validations/activity-responses";
import type { Lesson } from "@/lib/validations/course";

import { notify } from "../notify";
import { audit, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { AssignmentRow, ResponseRow } from "../types";
import { completeLesson, findAssignment, findLesson } from "./learning";

/** Activities where learners see what others wrote. */
const SHARED: readonly Activity["type"][] = ["forum", "glossary", "database"];

const isStaffReply = (row: ResponseRow) => row.assignmentId === null;

function toResponse(row: ResponseRow, viewerId: string, isAnonymous: boolean): ActivityResponse {
  return {
    id: row.id,
    lessonId: row.lessonId,
    userName: isAnonymous ? "Anonymous" : row.userName,
    isMine: row.userId === viewerId,
    isStaff: isStaffReply(row),
    at: row.at,
    data: row.data,
  };
}

function toState({ db, user }: Context, row: AssignmentRow, lesson: Lesson): ActivityState {
  const { activity } = lesson;
  const all = db.responses.filter((item) => item.courseId === row.courseId && item.lessonId === lesson.id);
  const own = all.filter((item) => item.assignmentId === row.id);
  const canSeeVotes = activity.type === "choice" && activity.showResults && own.length > 0;

  return {
    responses: (SHARED.includes(activity.type) ? all : own).map((item) => toResponse(item, user.id, false)),
    votes: canSeeVotes ? countVotes(all) : null,
    completedLessonIds: row.completedLessonIds,
  };
}

function countVotes(rows: readonly ResponseRow[]): Record<string, number> {
  const votes: Record<string, number> = {};
  for (const { data } of rows) {
    if (data.type !== "choice") continue;
    for (const id of data.optionIds) votes[id] = (votes[id] ?? 0) + 1;
  }

  return votes;
}

const refuse = (detail: string, status = 422): never => {
  throw new HttpError(status, detail);
};

interface Outcome {
  data: ResponseData;
  isComplete: boolean;
}

/** Checks a response against the activity's settings, and scores it. */
function evaluate(context: Context, activity: Activity, input: ResponseInput, own: readonly ResponseRow[], shared: readonly ResponseRow[]): Outcome {
  if (activity.type === "choice" && input.type === "choice") {
    if (own.length) refuse("You already answered.", 409);
    if (!activity.allowMultiple && input.optionIds.length > 1) refuse("Choose one option.");
    if (!input.optionIds.every((id) => activity.options.some((option) => option.id === id))) refuse("Choose one of the options.");
    return { data: { ...input, optionIds: [...new Set(input.optionIds)] }, isComplete: true };
  }

  if (activity.type === "feedback" && input.type === "feedback") {
    if (own.length) refuse("You already gave feedback.", 409);
    for (const { id, kind, options, isRequired } of activity.questions) {
      const answer = input.answers[id]?.trim() ?? "";
      if (!answer && isRequired) refuse("Answer every required question.");
      if (answer && kind === "rating" && !/^[1-5]$/.test(answer)) refuse("Choose a rating from 1 to 5.");
      if (answer && kind === "choice" && !options.some((option) => option.id === answer)) refuse("Choose one of the options.");
    }
    return { data: input, isComplete: true };
  }

  if (activity.type === "forum" && input.type === "forum") {
    if (input.parentId === null && !input.title) refuse("Give the topic a title.");
    if (input.parentId !== null) requireTopic(shared, input.parentId);
    return { data: input, isComplete: true };
  }

  if (activity.type === "glossary" && input.type === "glossary") {
    if (!activity.allowLearnerEntries) refuse("Learners can't add terms here.", 403);
    // Reading the glossary completes it, so an entry doesn't.
    return { data: input, isComplete: false };
  }

  if (activity.type === "database" && input.type === "database") {
    for (const { id, label, kind, isRequired } of activity.fields) {
      const value = input.values[id]?.trim() ?? "";
      if (!value && isRequired) refuse(`Fill in “${label}”.`);
      if (value && kind === "link" && !isWebAddress(value)) refuse(`Enter a complete web address in “${label}”.`);
      if (value && kind === "number" && !Number.isFinite(Number(value))) refuse(`Enter a number in “${label}”.`);
    }
    return { data: input, isComplete: own.length + 1 >= activity.minEntries };
  }

  if (activity.type === "lesson" && input.type === "lesson") {
    if (!isCompletePath(activity.pages, input.path)) refuse("Follow the lesson to its end.");
    return { data: input, isComplete: true };
  }

  if (activity.type === "assignment" && input.type === "assignment") {
    const last = own.at(-1)?.data;
    if (last?.type === "assignment" && !last.grade) refuse("Your work is waiting for a grade.", 409);
    if (last?.type === "assignment" && last.grade?.passed) refuse("Your work already passed.", 409);
    const text = activity.allowText ? input.text : "";
    const files = activity.allowFiles ? input.files : [];
    if (!text && !files.length) refuse("Add your work before you hand it in.");
    const isUploaded = files.every((file) => context.db.assets.some((asset) => asset.id === file.id && asset.ownerId === context.user.id));
    if (!isUploaded) refuse("Upload the file again.");
    return { data: { type: "assignment", text, files, grade: null }, isComplete: !activity.requirePass };
  }

  if (activity.type === "quiz" && input.type === "quiz") {
    if (own.some((row) => row.data.type === "quiz" && row.data.passed)) refuse("You already passed this quiz.", 409);
    if (activity.maxAttempts && own.length >= activity.maxAttempts) refuse("You have no attempts left.", 409);
    if (!activity.questions.every((question) => input.answers[question.id])) refuse("Answer every question before you submit.");
    const answers = activity.questions.map((question) => ({ question, isCorrect: input.answers[question.id] === question.correctOptionId }));
    const correctCount = answers.filter((answer) => answer.isCorrect).length;
    const passed = correctCount * 100 >= activity.passMark * answers.length;
    const isLastAttempt = activity.maxAttempts > 0 && own.length + 1 >= activity.maxAttempts;
    return {
      data: {
        type: "quiz",
        score: Math.round((correctCount / answers.length) * 100),
        correctCount,
        passed,
        answers: answers.map(({ question, isCorrect }) => ({
          questionId: question.id,
          isCorrect,
          explanation: passed ? question.explanation : null,
        })),
      },
      // Using up the attempts also completes it, so nobody gets stuck here.
      isComplete: passed || isLastAttempt,
    };
  }

  return refuse("This doesn't match the activity.");
}

function requireTopic(rows: readonly ResponseRow[], id: string) {
  const topic = rows.find((row) => row.id === id);
  if (topic?.data.type !== "forum" || topic.data.parentId !== null) refuse("This topic doesn't exist.", 404);
}

const PATH = "/learning/assignments/:id/activities/:lessonId";

route("GET", PATH, ["learning:read"], (context) => {
  const row = findAssignment(context);

  return toState(context, row, findLesson(context, row, context.params.lessonId ?? ""));
});

route("POST", PATH, ["learning:read"], (context) => {
  const { db, now, request, user } = context;
  const row = findAssignment(context);
  const lesson = findLesson(context, row, context.params.lessonId ?? "");
  const { idempotencyKey, response } = responseRequest.parse(request.body);
  const shared = db.responses.filter((item) => item.courseId === row.courseId && item.lessonId === lesson.id);
  const own = shared.filter((item) => item.assignmentId === row.id);

  if (!own.some((item) => item.idempotencyKey === idempotencyKey)) {
    const { data, isComplete } = evaluate(context, lesson.activity, response, own, shared);
    const at = now.toISOString();
    db.responses.push({
      id: newId("rsp"),
      orgId: row.orgId,
      courseId: row.courseId,
      lessonId: lesson.id,
      assignmentId: row.id,
      userId: user.id,
      userName: user.name,
      idempotencyKey,
      at,
      data,
    });
    row.lastActivityAt = at;
    if (isComplete) completeLesson(row, lesson.id);
    if (data.type === "assignment") notifyTeam(context, row, lesson.title);
  }

  return toState(context, row, lesson);
});

function notifyTeam({ db, now, user }: Context, row: AssignmentRow, title: string) {
  const course = db.courses.find((item) => item.id === row.courseId);
  if (!course) return;
  notify(db, now, course.authorId, {
    type: "review",
    title: "Work to grade",
    body: `${user.name} handed in ${title}.`,
    href: `/courses?course=${course.id}&tab=responses`,
  });
}

route("GET", "/courses/:id/responses", ["courses:read"], (context) => {
  const { db, params, user } = context;
  const course = findOwn(context, db.courses, params.id ?? "", "course");
  const contents = [...course.versions.map((version) => version.content), ...(course.draft ? [course.draft] : [])];
  const anonymous = new Set(
    contents
      .flatMap((content) => content.modules.flatMap((module) => module.lessons))
      .filter((lesson) => lesson.activity.type === "feedback" && lesson.activity.isAnonymous)
      .map((lesson) => lesson.id),
  );

  return db.responses
    .filter((row) => row.courseId === course.id)
    .map((row) => toResponse(row, user.id, anonymous.has(row.lessonId)));
});

route("POST", "/courses/:id/responses/:responseId/grade", ["courses:write", "courses:review"], (context) => {
  const { db, now, params, request, user } = context;
  const course = findOwn(context, db.courses, params.id ?? "", "course");
  const response = findOwn(context, db.responses, params.responseId ?? "", "submission");
  const assignment = db.assignments.find((row) => row.id === response.assignmentId);
  const { data } = response;
  if (response.courseId !== course.id || !assignment || data.type !== "assignment") {
    throw new HttpError(404, "This submission doesn't exist.");
  }

  const lesson = findLesson(context, assignment, response.lessonId);
  const { activity } = lesson;
  if (activity.type !== "assignment") throw new HttpError(409, "This activity can't be graded.");
  const { points, comment } = gradeInput.parse(request.body);
  if (points > activity.maxPoints) throw new HttpError(422, `The most you can give is ${activity.maxPoints}.`);
  const passed = points >= activity.passPoints;
  if (!passed && !comment) throw new HttpError(422, "Tell the learner what to improve.");
  if (data.grade?.passed && !passed) throw new HttpError(409, "This work already passed. You can change the points, but not take the pass away.");

  data.grade = { points, comment, passed, byName: user.name, at: now.toISOString() };
  if (passed) completeLesson(assignment, lesson.id);
  audit(context, "activity.graded", lesson.title, `${response.userName}: ${points} of ${activity.maxPoints}`);
  notify(db, now, response.userId, {
    type: "assignment",
    title: passed ? "Your work passed" : "Your work needs changes",
    body: `${user.name} graded ${lesson.title}: ${points} of ${activity.maxPoints}.`,
    href: `/player?assignment=${assignment.id}&lesson=${lesson.id}`,
  });

  return toResponse(response, user.id, false);
});

route("POST", "/courses/:id/topics/:responseId/replies", ["courses:write", "courses:review"], (context) => {
  const { db, now, params, request, user } = context;
  const course = findOwn(context, db.courses, params.id ?? "", "course");
  const topic = findOwn(context, db.responses, params.responseId ?? "", "topic");
  requireTopic(db.responses.filter((row) => row.courseId === course.id), topic.id);
  const { idempotencyKey, response } = responseRequest.parse(request.body);
  if (response.type !== "forum") throw new HttpError(422, "Write a message.");

  const repeated = db.responses.find((row) => row.userId === user.id && row.idempotencyKey === idempotencyKey);
  const reply: ResponseRow = repeated ?? {
    id: newId("rsp"),
    orgId: course.orgId,
    courseId: course.id,
    lessonId: topic.lessonId,
    assignmentId: null,
    userId: user.id,
    userName: user.name,
    idempotencyKey,
    at: now.toISOString(),
    data: { ...response, parentId: topic.id, title: "" },
  };
  if (!repeated) db.responses.push(reply);

  return toResponse(reply, user.id, false);
});
