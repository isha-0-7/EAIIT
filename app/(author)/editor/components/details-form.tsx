"use client";

import { useMutation } from "@tanstack/react-query";

import { SelectField, TextareaField, TextField } from "@/components/data-entry/field";
import { FileDrop } from "@/components/data-entry/file-drop";
import { Panel } from "@/components/design-system/panel";
import { Button } from "@/components/ui/button";
import { uploadAsset } from "@/features/courses/api";
import { CourseCover } from "@/features/courses/components/course-cover";
import { getErrorMessage } from "@/lib/api/types";
import { COURSE_CATEGORIES } from "@/lib/constants/options";

import { useDraft } from "../context/draft-context";

const MAX_BYTES = 5 * 1024 * 1024;

export function DetailsForm() {
  const { content, dispatch } = useDraft();
  const upload = useMutation({
    mutationFn: uploadAsset,
    onSuccess: ({ id }) => dispatch({ type: "details", patch: { thumbnailAssetId: id } }),
  });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <Panel title="About this course">
        <div className="space-y-5">
          <TextField label="Title" value={content.title} onChange={(event) => dispatch({ type: "details", patch: { title: event.target.value } })} />
          <TextareaField
            label="Description"
            hint="Tell learners what they will be able to do"
            rows={4}
            value={content.description}
            onChange={(event) => dispatch({ type: "details", patch: { description: event.target.value } })}
          />
          <SelectField
            label="Category"
            options={COURSE_CATEGORIES.map((value) => ({ value, label: value }))}
            value={content.category}
            onChange={(category) => dispatch({ type: "details", patch: { category } })}
          />
        </div>
      </Panel>
      <Panel title="Thumbnail" description="Without an image, the cover is drawn from your course structure.">
        <div className="space-y-4">
          <CourseCover
            category={content.category}
            modules={content.modules.map((module) => module.lessons.length)}
            thumbnailAssetId={content.thumbnailAssetId}
            className="aspect-[2/1] rounded-xl"
          />
          {content.thumbnailAssetId ? (
            <Button variant="outline" onClick={() => dispatch({ type: "details", patch: { thumbnailAssetId: null } })}>
              Remove image
            </Button>
          ) : (
            <FileDrop
              label={upload.isPending ? "Uploading…" : "Upload an image"}
              hint="PNG, JPG or WebP, up to 5 MB"
              accept={[".png", ".jpg", ".jpeg", ".webp"]}
              maxBytes={MAX_BYTES}
              file={null}
              onChange={(file) => file && upload.mutate(file)}
              error={upload.isError ? getErrorMessage(upload.error) : undefined}
            />
          )}
        </div>
      </Panel>
    </div>
  );
}
