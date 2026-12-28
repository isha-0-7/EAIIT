import { docFromText } from "@/lib/utils/rich-doc";
import type { AiOptions } from "@/lib/validations/ai";
import type { CourseContent, Question } from "@/lib/validations/course";

interface Section {
  title: string;
  body: string[];
}

const SAMPLE: Section[] = [
  { title: "Purpose and scope", body: ["This policy sets out what we expect from everyone who works for the organization, including contractors and temporary staff.", "It applies in every location and to every system that holds company information."] },
  { title: "Roles and responsibilities", body: ["Managers make sure that their teams understand the policy and have time to follow it.", "Every employee is responsible for their own actions and for reporting problems early."] },
  { title: "Following the procedure", body: ["Check the current version of the procedure before you start, because steps can change.", "Record each decision at the time you make it, together with the reason."] },
  { title: "Handling exceptions", body: ["An exception needs written approval from the policy owner before the work begins.", "Every exception has an end date and is reviewed at least once a quarter."] },
  { title: "Reporting a concern", body: ["Report a concern to your manager or the compliance team on the day you notice it.", "Reports are confidential, and nobody is penalized for raising one in good faith."] },
  { title: "Keeping records", body: ["Records are stored in the approved system for the period in the retention schedule.", "Remove personal information that is no longer needed."] },
];

function splitSections(text: string): Section[] {
  const sections: Section[] = [];
  let current: Section = { title: "", body: [] };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const heading = /^#{1,6}\s+(.+)/.exec(line)?.[1] ?? /^\d+(?:\.\d+)*[.)]?\s+([A-Z][^.]{2,70})$/.exec(line)?.[1];
    if (heading) {
      if (current.body.length) sections.push(current);
      current = { title: heading, body: [] };
    } else {
      current.body.push(line);
    }
  }
  if (current.body.length) sections.push(current);

  return sections;
}

/** Splits long sections until there is enough material for every lesson. */
function fit(sections: Section[], count: number): Section[] {
  const result = sections.map((section) => ({ ...section, body: [...section.body] }));

  while (result.length < count) {
    const index = result.reduce((best, item, i) => (item.body.length > (result[best]?.body.length ?? 0) ? i : best), 0);
    const largest = result[index];
    if (!largest || largest.body.length < 2) break;
    const half = Math.ceil(largest.body.length / 2);
    result.splice(index, 1, { ...largest, body: largest.body.slice(0, half) }, { title: `${largest.title || "Details"}, continued`, body: largest.body.slice(half) });
  }

  return result;
}

const INTRO: Record<AiOptions["tone"], (audience: string) => string> = {
  plain: (audience) => `This lesson is for ${audience}. It covers what you need to know and do.`,
  formal: (audience) => `This lesson sets out the requirements that apply to ${audience}.`,
  conversational: (audience) => `If you're one of our ${audience}, this one's for you. Let's look at what it means day to day.`,
};

/**
 * Imitates the AI service. Lessons quote the uploaded text and questions are
 * built from its sentences, so a draft can be checked against its source.
 */
export function generateCourse(options: AiOptions, source: string | null, seed: string): CourseContent {
  const found = source ? splitSections(source) : [];
  const count = options.moduleCount * options.lessonsPerModule;
  const material = fit(found.length ? found : SAMPLE, count);
  const audience = options.audience.toLowerCase();
  let used = 0;

  const modules = Array.from({ length: options.moduleCount }, (_, m) => {
    const lessons = Array.from({ length: options.lessonsPerModule }, (_, l) => {
      const section = material[used % material.length] ?? { title: "Overview", body: [] };
      const isRepeat = used >= material.length;
      used += 1;
      const title = section.title || "Overview";
      const words = section.body.join(" ").split(/\s+/).length;

      return {
        id: `${seed}-m${m + 1}-l${l + 1}`,
        title: isRepeat ? `Review: ${title}` : title,
        minutes: Math.max(3, Math.round(words / 60) + 2),
        doc: docFromText(
          [
            INTRO[options.tone](audience),
            "## What the document says",
            ...section.body,
            "## Check your understanding",
            "- Explain this section to a colleague in one sentence.",
            "- Name one thing you will do differently.",
            "! AI wrote this draft. Compare it with the source document before you submit it for review.",
          ].join("\n"),
        ),
        activity: { type: "page" as const },
      };
    });

    return { id: `${seed}-m${m + 1}`, title: lessons[0]?.title.replace(/^Review: /, "") ?? `Module ${m + 1}`, lessons };
  });

  return {
    title: options.title,
    description: `A course for ${audience}, drafted from an approved source document.`,
    category: "Compliance",
    thumbnailAssetId: null, coverTemplate: null, certificateTemplate: "marker", certificateTemplateId: null,
    modules,
    quiz: {
      instructions: "Choose the best answer to each question. You can change your answers until you submit.",
      passMark: options.passMark,
      questions: buildQuestions(material, options.questionCount, seed),
    },
  };
}

function buildQuestions(material: Section[], count: number, seed: string): Question[] {
  const facts = material.flatMap((section) =>
    section.body
      .flatMap((line) => line.replace(/^[-*•\d.)\s]+/, "").split(/(?<=[.!?])\s+/))
      .filter((sentence) => sentence.length > 25)
      .map((sentence) => ({ topic: section.title || "this document", sentence })),
  );
  const wrong = [
    "It is optional and depends on the team's workload.",
    "It only applies to senior managers.",
    "It can wait until the annual review.",
    "No record is needed if a colleague agrees.",
    "It applies only outside working hours.",
  ];

  return Array.from({ length: Math.min(count, Math.max(facts.length, 3)) }, (_, i) => {
    const fact = facts[Math.floor((i * facts.length) / count) % Math.max(facts.length, 1)] ?? {
      topic: "this document",
      sentence: "Follow the current version of the document.",
    };
    const options = [fact.sentence, wrong[i % 5] ?? "", wrong[(i + 1) % 5] ?? "", wrong[(i + 2) % 5] ?? ""].map((text, o) => ({ id: `o${o + 1}`, text }));
    const shift = (i * 3 + 2) % options.length;

    return {
      id: `${seed}-q${i + 1}`,
      prompt: `Which statement matches the source on “${fact.topic}”?`,
      options: [...options.slice(shift), ...options.slice(0, shift)],
      correctOptionId: "o1",
      explanation: `The source says: “${fact.sentence}”`,
    };
  });
}
