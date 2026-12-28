"use client";

import { useMutation } from "@tanstack/react-query";
import { Images } from "lucide-react";
import { useState } from "react";

import { FileDrop } from "@/components/data-entry/file-drop";
import { TemplatePicker } from "@/components/data-entry/template-picker";
import { Panel } from "@/components/design-system/panel";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { uploadAsset } from "@/features/courses/api";
import { CourseCover } from "@/features/courses/components/course-cover";
import { DrawnCover } from "@/features/courses/components/drawn-cover";
import { getErrorMessage } from "@/lib/api/types";
import { COVER_TEMPLATES } from "@/lib/constants/templates";

import { useDraft } from "../context/draft-context";

const MAX_BYTES = 5 * 1024 * 1024;
const AUTOMATIC = "automatic";

/** The course's thumbnail: a template, the author's own image, or a drawing that fits the category. */
export function CoverPanel() {
  const { content, dispatch } = useDraft();
  const [isOpen, setIsOpen] = useState(false);
  const upload = useMutation({
    mutationFn: uploadAsset,
    onSuccess: ({ id }) => dispatch({ type: "details", patch: { thumbnailAssetId: id } }),
  });
  const { title, category, thumbnailAssetId, coverTemplate } = content;
  const options = [{ id: AUTOMATIC, name: "Automatic" }, ...COVER_TEMPLATES].map(({ id, name }) => {
    const template = COVER_TEMPLATES.find((item) => item.id === id)?.id ?? null;
    return {
      id,
      name,
      preview: (
        <span className="relative block aspect-[2/1]">
          <DrawnCover title={title} category={category} template={template} />
        </span>
      ),
    };
  });

  return (
    <Panel title="Thumbnail" description="Choose a template, or upload your own image.">
      <div className="space-y-4">
        <CourseCover title={title} category={category} thumbnailAssetId={thumbnailAssetId} coverTemplate={coverTemplate} className="aspect-[2/1] rounded-xl" />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setIsOpen(true)}>
            <Images /> Choose a template
          </Button>
          {thumbnailAssetId ? (
            <Button variant="outline" onClick={() => dispatch({ type: "details", patch: { thumbnailAssetId: null } })}>
              Remove image
            </Button>
          ) : null}
        </div>
        {thumbnailAssetId ? null : (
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
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerHeader title="Choose a thumbnail" description="Its colors follow the category and each person's theme." />
        <DrawerBody>
          <TemplatePicker
            label="Thumbnail templates"
            name="cover-template"
            options={options}
            // An uploaded image hides every template.
            value={thumbnailAssetId ? "" : (coverTemplate ?? AUTOMATIC)}
            onChange={(id) =>
              dispatch({
                type: "details",
                patch: { thumbnailAssetId: null, coverTemplate: COVER_TEMPLATES.find((item) => item.id === id)?.id ?? null },
              })
            }
          />
        </DrawerBody>
        <DrawerFooter>
          <DrawerCancel>Done</DrawerCancel>
        </DrawerFooter>
      </Drawer>
    </Panel>
  );
}
