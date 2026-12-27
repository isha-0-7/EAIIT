import { VoteResults } from "@/features/learning/components/activities/choice-activity";
import { plural } from "@/lib/utils/format";
import type { FeedbackQuestion } from "@/lib/validations/activities";
import type { ActivityResponse } from "@/lib/validations/activity-responses";

interface FeedbackResultsProps {
  questions: readonly FeedbackQuestion[];
  responses: readonly ActivityResponse[];
}

const RATINGS = ["5", "4", "3", "2", "1"].map((id) => ({ id, text: id }));

export function FeedbackResults({ questions, responses }: FeedbackResultsProps) {
  return (
    <ol className="space-y-7">
      {questions.map((question) => {
        const answers = responses.flatMap(({ data }) => {
          const answer = data.type === "feedback" ? data.answers[question.id]?.trim() : "";
          return answer ? [answer] : [];
        });
        return (
          <li key={question.id} className="space-y-3 text-sm">
            <h3 className="font-semibold">{question.prompt}</h3>
            <Answers question={question} answers={answers} />
          </li>
        );
      })}
    </ol>
  );
}

function Answers({ question, answers }: { question: FeedbackQuestion; answers: readonly string[] }) {
  if (!answers.length) return <p className="text-muted-foreground">No answers yet</p>;

  if (question.kind === "text") {
    return (
      <ul className="space-y-2">
        {answers.map((answer, i) => (
          <li key={i} className="rounded-xl bg-muted px-3 py-2 break-words whitespace-pre-line">{answer}</li>
        ))}
      </ul>
    );
  }

  const votes: Record<string, number> = {};
  for (const answer of answers) votes[answer] = (votes[answer] ?? 0) + 1;
  const average = answers.reduce((sum, answer) => sum + Number(answer), 0) / answers.length;

  return (
    <>
      {question.kind === "rating" ? <p className="text-muted-foreground">{average.toFixed(1)} out of 5, from {plural(answers.length, "answer")}</p> : null}
      <VoteResults options={question.kind === "rating" ? RATINGS : question.options} votes={votes} />
    </>
  );
}
