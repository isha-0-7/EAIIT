import type { CourseContent } from "@/lib/validations/course";

import type { Db } from "./types";

/** What new courses start with: the organization's default template, or the first ready-made design. */
export function getDefaultCertificate(db: Db, orgId: string): Pick<CourseContent, "certificateTemplate" | "certificateTemplateId"> {
  const template = db.certificateTemplates.find((row) => row.orgId === orgId && row.isDefault);

  return { certificateTemplate: template?.base ?? "marker", certificateTemplateId: template?.id ?? null };
}

/** The design for a certificate that is issued now. A template that was deleted leaves its ready-made design. */
export function getCertificateDesign(db: Db, orgId: string, content: CourseContent) {
  const template = db.certificateTemplates.find((row) => row.orgId === orgId && row.id === content.certificateTemplateId);
  if (!template) return { template: content.certificateTemplate, style: null };

  // A copy, so later changes to the template can't reach the certificate.
  return { template: template.base, style: { colors: { ...template.colors }, heading: template.heading, statement: template.statement } };
}
