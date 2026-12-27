import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { draftReducer, moveItem } from "@/app/(author)/editor/context/draft-reducer";
import { Autosaver } from "@/app/(author)/editor/data/autosaver";
import { ApiError } from "@/lib/api/types";
import type { CourseContent } from "@/lib/validations/course";
import { findProblems } from "@/lib/validations/course-problems";

import { courseContent, lesson } from "../fixtures/course";

const lessonIds = (content: CourseContent) => content.modules.map((module) => module.lessons.map(({ id }) => id));
const titled = (title: string) => ({ ...courseContent(), title });

describe("draftReducer", () => {
  it("moves a lesson to another module without losing it", () => {
    const next = draftReducer(courseContent(), { type: "lesson.move", lessonId: "l1", moduleId: "m2", to: 0 });
    expect(lessonIds(next)).toEqual([["l2"], ["l1", "l3"]]);
  });

  it("reorders lessons and modules", () => {
    const content = courseContent();
    expect(lessonIds(draftReducer(content, { type: "lesson.move", lessonId: "l1", moduleId: "m1", to: 1 }))[0]).toEqual(["l2", "l1"]);
    expect(draftReducer(content, { type: "module.move", moduleId: "m2", to: 0 }).modules.map(({ id }) => id)).toEqual(["m2", "m1"]);
  });

  it("changes only the lesson it's asked to change", () => {
    const content = courseContent();
    const next = draftReducer(content, { type: "lesson.update", lessonId: "l3", patch: { title: "New" } });
    expect(next.modules[1]?.lessons[0]?.title).toBe("New");
    expect(next.modules[0]).toBe(content.modules[0]);
  });

  it("keeps positions inside the list", () => {
    const items = [{ id: "a" }, { id: "b" }];
    expect(moveItem(items, "a", 99)).toEqual([{ id: "b" }, { id: "a" }]);
    expect(moveItem(items, "b", -1)).toEqual([{ id: "b" }, { id: "a" }]);
    expect(moveItem(items, "missing", 0)).toEqual(items);
  });
});

describe("findProblems", () => {
  it("accepts a complete course", () => {
    expect(findProblems(courseContent())).toEqual([]);
  });

  it("lists everything that is missing", () => {
    const content = courseContent();
    const [question] = content.quiz.questions;
    if (!question) throw new Error("No question");
    const problems = findProblems({
      ...content,
      description: " ",
      modules: [{ id: "m1", title: "First", lessons: [lesson("l1", "")] }, { id: "m2", title: "Second", lessons: [] }],
      quiz: { ...content.quiz, questions: [{ ...question, correctOptionId: "gone" }] },
    });
    expect(problems).toHaveLength(4);
  });
});

describe("Autosaver", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("saves once after quick changes, with the current revision", async () => {
    const save = vi.fn().mockResolvedValue({ revision: 4 });
    const saver = new Autosaver(save, courseContent(), 3);
    saver.update(titled("A"));
    saver.update(titled("AB"));
    expect(saver.getState().status).toBe("pending");
    await vi.runAllTimersAsync();

    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ title: "AB" }), 3);
    expect(saver.getState().status).toBe("saved");
  });

  it("never overlaps requests, and saves changes made meanwhile", async () => {
    let finish: (value: { revision: number }) => void = () => undefined;
    const save = vi
      .fn()
      .mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)))
      .mockResolvedValue({ revision: 3 });
    const saver = new Autosaver(save, courseContent(), 1);
    saver.update(titled("A"));
    const done = saver.flush();
    saver.update(titled("B"));
    await vi.runAllTimersAsync();
    expect(save).toHaveBeenCalledTimes(1);

    finish({ revision: 2 });
    expect(await done).toBe(true);
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ title: "B" }), 2);
  });

  it("keeps the change after a failure, so it can be saved again", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("Offline")).mockResolvedValue({ revision: 2 });
    const saver = new Autosaver(save, courseContent(), 1);
    saver.update(titled("A"));
    expect(await saver.flush()).toBe(false);
    expect(saver.getState().status).toBe("error");
    expect(await saver.flush()).toBe(true);
  });

  it("stops when the course changed somewhere else", async () => {
    const save = vi.fn().mockRejectedValue(new ApiError(409, "Changed in another window"));
    const saver = new Autosaver(save, courseContent(), 1);
    saver.update(titled("A"));
    await saver.flush();
    saver.update(titled("B"));
    await vi.runAllTimersAsync();

    expect(saver.getState().status).toBe("conflict");
    expect(save).toHaveBeenCalledTimes(1);
  });
});
