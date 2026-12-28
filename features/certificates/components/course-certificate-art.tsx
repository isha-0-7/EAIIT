"use client";

import type { CourseContent } from "@/lib/validations/course";

import { useCustomTemplates } from "../queries";
import { CertificateArt } from "./certificate-art";

/** The certificate design that a course uses now. */
export function CourseCertificateArt({ content, className }: { content: CourseContent; className?: string }) {
  const { data } = useCustomTemplates();
  const custom = data?.find(({ id }) => id === content.certificateTemplateId) ?? null;

  return (
    <CertificateArt
      template={custom?.base ?? content.certificateTemplate}
      style={custom}
      hasLines
      role="img"
      aria-label="Certificate design"
      aria-hidden={false}
      className={className}
    />
  );
}
