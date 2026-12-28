import type { Activity } from "@/lib/validations/activities";
import type { CourseContent, CourseModule, Lesson, Quiz } from "@/lib/validations/course";

/** Receives the latest value, so a slow upload can't undo a newer edit. */
export type Update<T> = (current: T) => T;

export type DraftAction =
  | { type: "details"; patch: Partial<Pick<CourseContent, "title" | "description" | "category" | "thumbnailAssetId" | "coverTemplate" | "certificateTemplate" | "certificateTemplateId">> }
  | { type: "module.add"; moduleId: string; lesson: Lesson }
  | { type: "module.rename"; moduleId: string; title: string }
  | { type: "module.remove"; moduleId: string }
  | { type: "module.move"; moduleId: string; to: number }
  | { type: "lesson.add"; moduleId: string; lesson: Lesson }
  | { type: "lesson.update"; lessonId: string; patch: Partial<Omit<Lesson, "id" | "activity">> }
  | { type: "lesson.activity"; lessonId: string; update: Update<Activity> }
  | { type: "lesson.remove"; lessonId: string }
  | { type: "lesson.move"; lessonId: string; moduleId: string; to: number }
  | { type: "quiz"; update: Update<Quiz> };

/** Moves one item to a position counted after the item was taken out. */
export function moveItem<T extends { id: string }>(items: readonly T[], id: string, to: number): T[] {
  const item = items.find((candidate) => candidate.id === id);
  const rest = items.filter((candidate) => candidate.id !== id);
  if (!item) return rest;
  rest.splice(Math.max(0, Math.min(to, rest.length)), 0, item);

  return rest;
}

const patchItem = <T extends { id: string }>(items: readonly T[], id: string, patch: Partial<NoInfer<T>>): T[] =>
  items.map((item) => (item.id === id ? { ...item, ...patch } : item));

const withoutItem = <T extends { id: string }>(items: readonly T[], id: string): T[] =>
  items.filter((item) => item.id !== id);

export function draftReducer(content: CourseContent, action: DraftAction): CourseContent {
  const { modules, quiz } = content;
  const withModules = (next: CourseModule[]): CourseContent => ({ ...content, modules: next });

  switch (action.type) {
    case "details":
      return { ...content, ...action.patch };

    case "module.add":
      return withModules([
        ...modules,
        { id: action.moduleId, title: `Module ${modules.length + 1}`, lessons: [action.lesson] },
      ]);
    case "module.rename":
      return withModules(patchItem(modules, action.moduleId, { title: action.title }));
    case "module.remove":
      return withModules(withoutItem(modules, action.moduleId));
    case "module.move":
      return withModules(moveItem(modules, action.moduleId, action.to));

    case "lesson.add":
      return withModules(
        modules.map((module) => (module.id === action.moduleId ? { ...module, lessons: [...module.lessons, action.lesson] } : module)),
      );
    case "lesson.update":
      return withModules(
        modules.map((module) =>
          module.lessons.some((lesson) => lesson.id === action.lessonId)
            ? { ...module, lessons: patchItem(module.lessons, action.lessonId, action.patch) }
            : module,
        ),
      );
    case "lesson.activity":
      return withModules(
        modules.map((module) =>
          module.lessons.some((lesson) => lesson.id === action.lessonId)
            ? {
                ...module,
                lessons: module.lessons.map((lesson) => (lesson.id === action.lessonId ? { ...lesson, activity: action.update(lesson.activity) } : lesson)),
              }
            : module,
        ),
      );
    case "lesson.remove":
      return withModules(modules.map((module) => ({ ...module, lessons: withoutItem(module.lessons, action.lessonId) })));
    case "lesson.move": {
      const lesson = modules.flatMap((module) => module.lessons).find((item) => item.id === action.lessonId);
      if (!lesson) return content;
      return withModules(
        modules.map((module) => {
          const rest = withoutItem(module.lessons, action.lessonId);
          return {
            ...module,
            lessons: module.id === action.moduleId ? moveItem([...rest, lesson], lesson.id, action.to) : rest,
          };
        }),
      );
    }

    case "quiz":
      return { ...content, quiz: action.update(quiz) };
  }
}
