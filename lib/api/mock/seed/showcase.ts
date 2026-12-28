import { END } from "@/lib/utils/branching";
import { addDays, toDay } from "@/lib/utils/format";
import { docFromText } from "@/lib/utils/rich-doc";
import type { Activity } from "@/lib/validations/activities";
import type { ResponseData } from "@/lib/validations/activity-responses";
import type { Asset, CourseContent, Lesson } from "@/lib/validations/course";

import type { Db } from "../types";
import { SAMPLE_FILES } from "./files";

const ORG = "org_sahyadri";
const ID = "crs_sahyadri_activities";

const asset = (id: string): Asset => {
  const { name = "", text = "" } = SAMPLE_FILES[id] ?? {};

  return { id, name, type: "text/plain", size: text.length };
};

const item = (key: string, title: string, minutes: number, text: string, activity: Activity): Lesson => ({
  id: `${ID}-${key}`,
  title,
  minutes,
  doc: docFromText(text),
  activity,
});

const options = (...texts: string[]) => texts.map((text, i) => ({ id: `o${i + 1}`, text }));

const content: CourseContent = {
  title: "Customer service in practice",
  description: "Handle difficult conversations with confidence. This course uses every type of activity.",
  category: "Customer service",
  thumbnailAssetId: null, coverTemplate: null, certificateTemplate: "marker", certificateTemplateId: null,
  modules: [
    {
      id: `${ID}-m1`,
      title: "Get started",
      lessons: [
        item("text", "Before you begin", 1, "Work through the activities in order. Most take less than five minutes.\n! Bring one real customer conversation to mind. You will use it later.", { type: "text" }),
        item("page", "What good service sounds like", 4, "Customers remember how a conversation felt long after they forget the details.\n## Three habits\n- Listen until the customer has finished.\n- Repeat the problem in your own words.\n- Say what happens next, and by when.", { type: "page" }),
        item("choice", "Where do you need help?", 1, "Your answer helps us to plan the next workshop.", {
          type: "choice",
          question: "Which situation do you find hardest?",
          options: options("An angry customer", "A problem I can't solve", "Saying no", "A long queue"),
          allowMultiple: false,
          showResults: true,
        }),
      ],
    },
    {
      id: `${ID}-m2`,
      title: "Learn the method",
      lessons: [
        item("book", "The service handbook", 8, "", {
          type: "book",
          chapters: [
            { id: "c1", title: "Listen", doc: docFromText("Let the customer finish. Take notes instead of planning your answer.\n- Don't interrupt.\n- Ask one open question.") },
            { id: "c2", title: "Agree", doc: docFromText("Repeat the problem, and ask whether you got it right. Most escalations start with a misunderstanding.") },
            { id: "c3", title: "Act", doc: docFromText("Say what you will do, who else is involved, and when the customer hears from you.") },
          ],
        }),
        item("glossary", "Words we use", 3, "Look these up whenever you need them. You can add your own.", {
          type: "glossary",
          allowLearnerEntries: true,
          entries: [
            { id: "g1", term: "Escalation", definition: "Passing a case to someone who has more authority or knowledge." },
            { id: "g2", term: "First contact resolution", definition: "Solving the problem in the first conversation." },
            { id: "g3", term: "Service recovery", definition: "What you do to win back trust after something went wrong." },
          ],
        }),
        item("file", "Call checklist", 2, "Keep this next to your phone.", { type: "file", file: asset("ast_sample_checklist") }),
        item("folder", "Reference documents", 2, "Two short documents that you will come back to.", { type: "folder", files: [asset("ast_sample_phrases"), asset("ast_sample_escalation")] }),
        item("url", "Further reading", 5, "An introduction to customer service, for when you have more time.", { type: "url", href: "https://en.wikipedia.org/wiki/Customer_service" }),
      ],
    },
    {
      id: `${ID}-m3`,
      title: "Practice",
      lessons: [
        item("lesson", "The late delivery", 5, "Choose what you would say. Your choices change what happens.", {
          type: "lesson",
          pages: [
            {
              id: "p1",
              title: "The call",
              doc: docFromText("Asha calls. Her delivery is three days late, and nobody has told her why. She sounds upset."),
              choices: [
                { id: "a", text: "Say sorry, and ask what she needs it for", target: "p2" },
                { id: "b", text: "Explain that the courier is to blame", target: "p3" },
              ],
            },
            {
              id: "p2",
              title: "Asha explains",
              doc: docFromText("It's a present for tomorrow. She calms down, because you asked. You find a shop nearby that has one in stock."),
              choices: [{ id: "a", text: "Offer to reserve it for her", target: END }],
            },
            {
              id: "p3",
              title: "Asha gets angrier",
              doc: docFromText("“I didn't buy it from the courier. I bought it from you.”\n! Customers want a solution before they want a reason."),
              choices: [{ id: "a", text: "Go back and try again", target: "p1" }],
            },
          ],
        }),
        item("quiz", "Check your understanding", 3, "", {
          type: "quiz",
          instructions: "Two quick questions. You have three attempts.",
          passMark: 50,
          maxAttempts: 3,
          questions: [
            { id: "q1", prompt: "A customer is still explaining the problem. What do you do?", options: options("Offer a solution at once", "Listen until they finish", "Transfer the call"), correctOptionId: "o2", explanation: "People accept a solution more easily once they feel heard." },
            { id: "q2", prompt: "You can't solve the problem yourself. What do you tell the customer?", options: options("Who will, and by when", "To call again tomorrow", "That it isn't your job"), correctOptionId: "o1", explanation: "A name and a date show that somebody owns the problem." },
          ],
        }),
        item("forum", "Share a difficult conversation", 5, "Describe a conversation that went wrong, and what you would do differently now. Leave out names and personal details.", { type: "forum" }),
        item("database", "Our best answers", 4, "Add one answer that worked well for you, so that everyone can use it.", {
          type: "database",
          minEntries: 1,
          fields: [
            { id: "f1", label: "Situation", kind: "text", isRequired: true },
            { id: "f2", label: "What you said", kind: "long", isRequired: true },
            { id: "f3", label: "Date", kind: "date", isRequired: false },
          ],
        }),
        item("assignment", "Write a reply", 10, "A customer writes: “I was charged twice, and nobody answers my emails.” Write the reply that you would send.\n- Say sorry once.\n- Say what happens next, and by when.", {
          type: "assignment",
          allowText: true,
          allowFiles: true,
          maxPoints: 10,
          passPoints: 6,
          requirePass: true,
        }),
        item("feedback", "How was this course?", 2, "Your answers are anonymous.", {
          type: "feedback",
          isAnonymous: true,
          questions: [
            { id: "r1", prompt: "How useful was this course?", kind: "rating", options: [], isRequired: true },
            { id: "r2", prompt: "Which activity helped you most?", kind: "choice", options: options("The branching lesson", "The forum", "Writing a reply"), isRequired: true },
            { id: "r3", prompt: "What should we change?", kind: "text", options: [], isRequired: false },
          ],
        }),
      ],
    },
  ],
  quiz: {
    instructions: "Choose the best answer to each question. You can change your answers until you submit.",
    passMark: 50,
    questions: [
      { id: "e1", prompt: "What do customers want first when something goes wrong?", options: options("A reason", "A solution", "A discount"), correctOptionId: "o2", explanation: "Explain the cause afterwards, if they ask." },
      { id: "e2", prompt: "When do you write a note about a call?", options: options("Before the next call", "At the end of the week", "Only after a complaint"), correctOptionId: "o1", explanation: "Details fade quickly, and a colleague may need them today." },
    ],
  },
};

const RESPONSES: [learner: number, key: string, data: ResponseData][] = [
  [2, "choice", { type: "choice", optionIds: ["o1"] }],
  [3, "choice", { type: "choice", optionIds: ["o3"] }],
  [4, "choice", { type: "choice", optionIds: ["o1"] }],
  [3, "glossary", { type: "glossary", term: "Warm transfer", definition: "Staying on the line to introduce the customer to your colleague." }],
  [2, "lesson", { type: "lesson", path: ["p1", "p3", "p1", "p2"] }],
  [2, "quiz", { type: "quiz", score: 100, correctCount: 2, passed: true, answers: [] }],
  [2, "forum", { type: "forum", parentId: null, title: "I promised a date that I couldn't keep", text: "I wanted to end the call on a good note. Now I ask the warehouse before I give a date." }],
  [2, "database", { type: "database", values: { f1: "A refund takes longer than expected", f2: "I'll check on Thursday morning and call you before noon, even if there's no news.", f3: "" } }],
  [2, "assignment", { type: "assignment", text: "I'm sorry that you were charged twice. I've asked our billing desk to return the second payment. It will reach your account by Friday, and I'll email you when it does.", files: [], grade: null }],
];

/** Adds a published course that has one of every activity, already in use. */
export function addShowcase(db: Db, now: Date) {
  const find = (role: string) => db.users.find((user) => user.orgId === ORG && user.role === role);
  const author = find("author");
  const reviewer = find("reviewer");
  if (!author || !reviewer || db.courses.some((course) => course.id === ID)) return;
  const at = (daysAgo: number) => addDays(now, -daysAgo).toISOString();

  for (const id of Object.keys(SAMPLE_FILES)) db.assets.push({ ...asset(id), orgId: ORG });
  db.courses.push({
    id: ID,
    orgId: ORG,
    authorId: author.id,
    source: "manual",
    status: "published",
    createdAt: at(12),
    updatedAt: at(7),
    submittedAt: null,
    submittedById: null,
    approvedByName: null,
    draft: null,
    revision: 1,
    versions: [{ number: 1, publishedAt: at(7), publishedByName: author.name, approvedByName: reviewer.name, content: structuredClone(content) }],
  });
  for (const [type, person, daysAgo] of [["submitted", author, 9], ["approved", reviewer, 8], ["published", author, 7]] as const) {
    db.reviews.push({ id: `rev_${ID}_${type}`, courseId: ID, versionNumber: 1, type, actorId: person.id, actorName: person.name, comment: "", at: at(daysAgo) });
  }

  for (const number of [1, 2, 3, 4]) {
    const learner = db.users.find((user) => user.id === `usr_learner_${number}`);
    if (!learner) continue;
    const id = `asg_${ID}_${learner.id}`;
    const responses = RESPONSES.filter(([owner]) => owner === number);
    // Learner 2 did everything up to the assignment, which still needs a grade.
    const completed =
      number === 2
        ? content.modules.flatMap((module) => module.lessons).filter((lesson) => !["assignment", "feedback"].includes(lesson.activity.type)).map((lesson) => lesson.id)
        : responses.filter(([, key]) => key !== "glossary").map(([, key]) => `${ID}-${key}`);

    db.assignments.push({
      id,
      orgId: ORG,
      courseId: ID,
      versionNumber: 1,
      learnerId: learner.id,
      dueDate: toDay(addDays(now, 21)),
      assignedAt: at(6),
      assignedById: find("tenant_admin")?.id ?? "",
      completedLessonIds: completed,
      lastLessonId: completed.at(-1) ?? null,
      lastPosition: completed.length ? 1 : 0,
      startedAt: null,
      lastActivityAt: completed.length ? at(2) : null,
      completedAt: null,
    });
    responses.forEach(([, key, data], i) =>
      db.responses.push({
        id: `rsp_${number}_${key}`,
        orgId: ORG,
        courseId: ID,
        lessonId: `${ID}-${key}`,
        assignmentId: id,
        userId: learner.id,
        userName: learner.name,
        idempotencyKey: `seed-${number}-${i}`,
        at: at(3),
        data: structuredClone(data),
      }),
    );
  }
}
