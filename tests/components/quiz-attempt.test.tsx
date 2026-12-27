import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";

import { QuizAttempt } from "@/app/(learner)/quiz/components/quiz-attempt";
import type { LearnerQuiz } from "@/lib/validations/learning";

const question = (id: string) => ({
  id,
  prompt: `Prompt ${id}`,
  options: [{ id: `${id}-a`, text: "First" }, { id: `${id}-b`, text: "Second" }],
});
const quiz: LearnerQuiz = {
  assignmentId: "asg_missing",
  courseTitle: "Course",
  instructions: "",
  passMark: 80,
  isUnlocked: true,
  attemptCount: 0,
  bestScore: null,
  hasPassed: false,
  certificateId: null,
  questions: [question("q1"), question("q2")],
};

beforeEach(() => localStorage.clear());

it("keeps answers between questions, and submits only when all are answered", async () => {
  const user = userEvent.setup();
  const onDone = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <QuizAttempt quiz={quiz} attemptKey="k" onDone={onDone} />
    </QueryClientProvider>,
  );

  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
  await user.click(screen.getByLabelText("Second"));
  await user.click(screen.getByRole("button", { name: "Question 1, not answered" }));
  await user.click(screen.getByLabelText("First"));
  await user.click(screen.getByRole("button", { name: "Question 2, answered" }));
  expect(screen.getByLabelText("Second")).toBeChecked();

  await user.click(screen.getByRole("button", { name: "Submit answers" }));
  expect(await screen.findByRole("alertdialog")).toHaveTextContent("You can't change them after this");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(onDone).not.toHaveBeenCalled();
});
