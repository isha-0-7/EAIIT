"use client";

import { Eye } from "lucide-react";
import { useState } from "react";

import { TemplatePicker } from "@/components/data-entry/template-picker";
import { Panel } from "@/components/design-system/panel";
import { Drawer, DrawerBody, DrawerCancel, DrawerFooter, DrawerHeader } from "@/components/layouts/drawer";
import { Button } from "@/components/ui/button";
import { CertificateArt } from "@/features/certificates/components/certificate-art";
import { CertificateDocument } from "@/features/certificates/components/certificate-document";
import { useCustomTemplates } from "@/features/certificates/queries";
import { useSession } from "@/features/users/queries";
import { CERTIFICATE_TEMPLATES } from "@/lib/constants/templates";
import type { Certificate } from "@/lib/validations/learning";

import { useDraft } from "../context/draft-context";

const READY_MADE = CERTIFICATE_TEMPLATES.map(({ id, name }) => ({
  id: id as string,
  name: name as string,
  preview: <CertificateArt template={id} hasLines className="w-full border-b" />,
}));

const SAMPLE = { id: "sample", code: "EAIIT-SAMPLE", learnerName: "Learner's name", versionNumber: 1, score: 90 };

/** The design of the certificate that learners get when they pass. */
export function CertificatePanel() {
  const { content, dispatch } = useDraft();
  const { data: session } = useSession();
  const { data: custom = [] } = useCustomTemplates();
  const chosen = custom.find(({ id }) => id === content.certificateTemplateId) ?? null;
  const options = [
    ...custom.map((item) => ({ id: item.id, name: item.name, preview: <CertificateArt template={item.base} style={item} hasLines className="w-full border-b" /> })),
    ...READY_MADE,
  ];
  const [preview, setPreview] = useState<Certificate | null>(null);
  const showPreview = () =>
    setPreview({
      ...SAMPLE,
      courseTitle: content.title,
      orgName: session?.orgName ?? "",
      template: chosen?.base ?? content.certificateTemplate,
      style: chosen,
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
        options={options}
        value={chosen?.id ?? content.certificateTemplate}
        onChange={(id) => {
          const own = custom.find((item) => item.id === id);
          const template = own?.base ?? CERTIFICATE_TEMPLATES.find((item) => item.id === id)?.id;
          if (template) dispatch({ type: "details", patch: { certificateTemplate: template, certificateTemplateId: own?.id ?? null } });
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
