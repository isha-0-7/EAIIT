import { hasReachableEnd } from "@/lib/utils/branching";
import { isDocEmpty } from "@/lib/utils/rich-doc";
import { isWebAddress } from "@/lib/utils/web-address";

import type { CourseContent, Lesson, Question } from "./course";

function isQuestionComplete({ prompt, options, correctOptionId }: Question): boolean {
  return (
    Boolean(prompt.trim()) &&
    options.length >= 2 &&
    options.every((option) => option.text.trim()) &&
    options.some((option) => option.id === correctOptionId)
  );
}

/** What an activity still needs before learners can use it, or null. */
export function findActivityProblem({ title, doc, activity }: Lesson): string | null {
  const name = `“${title}”`;

  switch (activity.type) {
    case "page":
    case "text":
      return isDocEmpty(doc) ? `Write ${name}` : null;
    case "forum":
      return isDocEmpty(doc) ? `Write what to discuss in ${name}` : null;
    case "assignment":
      if (isDocEmpty(doc)) return `Write the task for ${name}`;
      if (!activity.allowText && !activity.allowFiles) return `Choose what learners hand in for ${name}`;
      return activity.passPoints > activity.maxPoints ? `Lower the points needed to pass ${name}` : null;
    case "book":
      if (!activity.chapters.length) return `Add a chapter to ${name}`;
      return activity.chapters.some((chapter) => !chapter.title.trim() || isDocEmpty(chapter.doc)) ? `Finish every chapter of ${name}` : null;
    case "file":
      return activity.file ? null : `Upload the file for ${name}`;
    case "folder":
      return activity.files.length ? null : `Add a file to ${name}`;
    case "url":
      return isWebAddress(activity.href) ? null : `Add a web address to ${name}`;
    case "quiz":
      if (!activity.questions.length) return `Add a question to ${name}`;
      return activity.questions.every(isQuestionComplete) ? null : `Complete every question in ${name}`;
    case "lesson":
      if (!activity.pages.length) return `Add a page to ${name}`;
      if (activity.pages.some((page) => isDocEmpty(page.doc) || page.choices.some((choice) => !choice.text.trim()))) return `Finish every page of ${name}`;
      return hasReachableEnd(activity.pages) ? null : `Add a way to finish ${name}`;
    case "choice":
      return activity.question.trim() && activity.options.length >= 2 && activity.options.every((option) => option.text.trim())
        ? null
        : `Add a question and at least two options to ${name}`;
    case "feedback":
      if (!activity.questions.length) return `Add a question to ${name}`;
      return activity.questions.every((question) => question.prompt.trim() && (question.kind !== "choice" || (question.options.length >= 2 && question.options.every((option) => option.text.trim()))))
        ? null
        : `Complete every question in ${name}`;
    case "glossary":
      if (!activity.entries.length && !activity.allowLearnerEntries) return `Add a term to ${name}`;
      return activity.entries.every((entry) => entry.term.trim() && entry.definition.trim()) ? null : `Complete every term in ${name}`;
    case "database":
      return activity.fields.length && activity.fields.every((field) => field.label.trim()) ? null : `Add named fields to ${name}`;
  }
}

/** What still has to be done before a reviewer can look at the course. */
export function findProblems(content: CourseContent): string[] {
  const problems: string[] = [];

  if (!content.title.trim()) problems.push("Add a course title");
  if (!content.description.trim()) problems.push("Add a course description");
  if (!content.modules.length) problems.push("Add at least one module");
  content.modules.forEach((module, i) => {
    if (!module.title.trim()) problems.push(`Add a title to module ${i + 1}`);
    if (module.lessons.some((lesson) => !lesson.title.trim())) problems.push(`Add a title to every activity in module ${i + 1}`);
    if (!module.lessons.length) problems.push(`Add an activity to “${module.title}”`);
    module.lessons.forEach((lesson) => {
      const problem = findActivityProblem(lesson);
      if (problem) problems.push(problem);
    });
  });
  if (!content.quiz.questions.length) problems.push("Add at least one quiz question");
  content.quiz.questions.forEach((question, i) => {
    if (!isQuestionComplete(question)) problems.push(`Complete quiz question ${i + 1}`);
  });

  return problems;
}
