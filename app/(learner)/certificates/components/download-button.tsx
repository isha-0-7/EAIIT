"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { createCertificatePdf } from "@/features/certificates/certificate-pdf";
import type { Certificate } from "@/lib/validations/learning";

import { getVerifyUrl } from "./verify-url";

interface DownloadButtonProps {
  certificate: Certificate;
  variant?: "default" | "outline";
}

export function DownloadButton({ certificate, variant = "default" }: DownloadButtonProps) {
  const download = () => {
    try {
      const url = URL.createObjectURL(createCertificatePdf(certificate, getVerifyUrl(certificate.code)));
      const link = document.createElement("a");
      link.href = url;
      link.download = `${certificate.code}.pdf`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast.error("The PDF couldn't be created. Try another browser.");
    }
  };

  return (
    <Button variant={variant} onClick={download}>
      <Download /> Download PDF
    </Button>
  );
}
