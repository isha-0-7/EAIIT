import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import type { Activity, ActivityType } from "@/lib/validations/activities";
import type { Lesson, Question, RichDoc } from "@/lib/validations/course";

export const newId = () => crypto.randomUUID();
export const emptyDoc = (): RichDoc => ({ type: "doc", content: [{ type: "paragraph" }] });
export const newOption = () => ({ id: newId(), text: "" });

export function newQuestion(): Question {
  const options = Array.from({ length: 4 }, newOption);

  return { id: newId(), prompt: "", options, correctOptionId: options[0]?.id ?? "", explanation: "" };
}

function newActivity(type: ActivityType): Activity {
  switch (type) {
    case "page":
    case "text":
    case "forum":
      return { type };
    case "book":
      return { type, chapters: [{ id: newId(), title: "Chapter 1", doc: emptyDoc() }] };
    case "file":
      return { type, file: null };
    case "folder":
      return { type, files: [] };
    case "url":
      return { type, href: "" };
    case "lesson":
      return { type, pages: [{ id: newId(), title: "Page 1", doc: emptyDoc(), choices: [] }] };
    case "assignment":
      return { type, allowText: true, allowFiles: true, maxPoints: 10, passPoints: 5, requirePass: true };
    case "quiz":
      return { type, instructions: "Choose the best answer to each question.", passMark: 80, maxAttempts: 0, questions: [newQuestion()] };
    case "choice":
      return { type, question: "", options: [newOption(), newOption()], allowMultiple: false, showResults: true };
    case "feedback":
      return { type, isAnonymous: true, questions: [{ id: newId(), prompt: "", kind: "rating", options: [], isRequired: true }] };
    case "glossary":
      return { type, entries: [{ id: newId(), term: "", definition: "" }], allowLearnerEntries: true };
    case "database":
      return { type, fields: [{ id: newId(), label: "", kind: "text", isRequired: true }], minEntries: 1 };
  }
}

/** A new item in a module, with the settings most authors start from. */
export function newLesson(type: ActivityType, title: string = ACTIVITY_TYPES[type].label): Lesson {
  return { id: newId(), title, minutes: 5, doc: emptyDoc(), activity: newActivity(type) };
}
