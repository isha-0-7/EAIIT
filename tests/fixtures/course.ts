import type { CourseContent, Lesson } from "@/lib/validations/course";

export const lesson = (id: string, text = "Some text"): Lesson => ({
  id,
  title: `Title of ${id}`,
  minutes: 5,
  doc: { type: "doc", content: [{ type: "paragraph", content: text ? [{ type: "text", text }] : [] }] },
  activity: { type: "page" },
});

/** Two modules (l1 and l2 in m1, l3 in m2) and one valid question. */
export const courseContent = (): CourseContent => ({
  title: "Course",
  description: "What it covers",
  category: "Compliance",
  thumbnailAssetId: null,
  coverTemplate: null,
  certificateTemplate: "marker",
  certificateTemplateId: null,
  modules: [
    { id: "m1", title: "First", lessons: [lesson("l1"), lesson("l2")] },
    { id: "m2", title: "Second", lessons: [lesson("l3")] },
  ],
  quiz: {
    instructions: "",
    passMark: 80,
    questions: [
      {
        id: "q1",
        prompt: "Which one?",
        options: [
          { id: "a", text: "This" },
          { id: "b", text: "That" },
        ],
        correctOptionId: "a",
        explanation: "",
      },
    ],
  },
});
