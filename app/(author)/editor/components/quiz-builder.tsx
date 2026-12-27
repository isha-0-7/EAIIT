"use client";

import { NumberField, TextareaField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";

import { useDraft } from "../context/draft-context";
import { newQuestion } from "../context/new-lesson";
import { EditableList } from "./editable-list";
import { QuestionEditor } from "./question-editor";

/** The final quiz, which decides who earns a certificate. */
export function QuizBuilder() {
  const { content, dispatch } = useDraft();
  const { quiz } = content;

  return (
    <div className="space-y-5">
      <Notice>Learners take this quiz at the end, and have to pass it to earn their certificate.</Notice>
      <Panel title="Quiz settings">
        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_10rem]">
          <TextareaField
            label="Instructions"
            rows={2}
            value={quiz.instructions}
            onChange={(event) => {
              const instructions = event.target.value;
              dispatch({ type: "quiz", update: (current) => ({ ...current, instructions }) });
            }}
          />
          <NumberField label="Pass mark (%)" min={1} max={100} value={quiz.passMark} onChange={(passMark) => dispatch({ type: "quiz", update: (current) => ({ ...current, passMark }) })} />
        </div>
      </Panel>
      <EditableList
        noun="Question"
        items={quiz.questions}
        create={newQuestion}
        onChange={(update) => dispatch({ type: "quiz", update: (current) => ({ ...current, questions: update(current.questions) }) })}
      >
        {(question, update) => <QuestionEditor question={question} onChange={update} />}
      </EditableList>
    </div>
  );
}
