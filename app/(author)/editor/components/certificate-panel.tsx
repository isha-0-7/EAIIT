"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import { TemplatePicker } from "@/components/data-entry/template-picker";
import { Panel } from "@/components/design-system/panel";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { CertificateArt } from "@/features/certificates/components/certificate-art";
import { CertificateDocument } from "@/features/certificates/components/certificate-document";
import { useSession } from "@/features/users/queries";
import { CERTIFICATE_TEMPLATES } from "@/lib/constants/templates";
import type { Certificate } from "@/lib/validations/learning";

import { useDraft } from "../context/draft-context";

const OPTIONS = CERTIFICATE_TEMPLATES.map(({ id, name }) => ({
  id,
  name,
  preview: <CertificateArt template={id} hasLines className="w-full border-b" />,
}));

const SAMPLE = { id: "sample", code: "EAIIT-SAMPLE", learnerName: "Learner's name", versionNumber: 1, score: 90 };

/** The design of the certificate that learners get when they pass. */
export function CertificatePanel() {
  const { content, dispatch } = useDraft();
  const { data: session } = useSession();
  const [preview, setPreview] = useState<Certificate | null>(null);
  const showPreview = () =>
    setPreview({
      ...SAMPLE,
      courseTitle: content.title,
      orgName: session?.orgName ?? "",
      template: content.certificateTemplate,
      issuedAt: new Date().toISOString(),
    });

  return (
    <Panel
      title="Certificate"
      description="Learners get this design when they pass. Certificates that were already issued don't change."
      action={
        <Button variant="outline" onClick={showPreview}>
          <Eye /> Preview
        </Button>
      }
    >
      <TemplatePicker
        label="Certificate templates"
        name="certificate-template"
        options={OPTIONS}
        value={content.certificateTemplate}
        onChange={(id) => {
          const template = CERTIFICATE_TEMPLATES.find((item) => item.id === id);
          if (template) dispatch({ type: "details", patch: { certificateTemplate: template.id } });
        }}
        className="sm:grid-cols-3 xl:grid-cols-6"
      />
      <Drawer open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DrawerHeader title="Certificate preview" description="With sample details. The PDF has the same design." />
        <DrawerBody>{preview ? <CertificateDocument certificate={preview} /> : null}</DrawerBody>
        <DrawerFooter>
          <DrawerCancel>Close</DrawerCancel>
        </DrawerFooter>
      </Drawer>
    </Panel>
  );
}
