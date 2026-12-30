"use client";

import { SelectField, TextareaField, TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { TEXT_LIMITS } from "@/lib/constants/limits";
import { COURSE_CATEGORIES } from "@/lib/constants/options";

import { useDraft } from "../context/draft-context";
import { CertificatePanel } from "./certificate-panel";
import { CoverPanel } from "./cover-panel";

export function DetailsForm() {
  const { content, dispatch } = useDraft();

  return (
    <div className="space-y-5">
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="About this course">
          <div className="space-y-5">
            <TextField label="Title" isRequired error={content.title.trim() ? undefined : "Enter a title"} value={content.title} onChange={(event) => dispatch({ type: "details", patch: { title: event.target.value } })} />
            <TextareaField
              label="Description"
              isRequired
              maxLength={TEXT_LIMITS.description}
              hint="Tell learners what they will be able to do"
              rows={4}
              value={content.description}
              onChange={(event) => dispatch({ type: "details", patch: { description: event.target.value } })}
            />
            <SelectField
              label="Category"
              isRequired
              options={COURSE_CATEGORIES.map((value) => ({ value, label: value }))}
              value={content.category}
              onChange={(category) => dispatch({ type: "details", patch: { category } })}
            />
          </div>
        </Panel>
        <CoverPanel />
      </div>
      <CertificatePanel />
    </div>
  );
}
