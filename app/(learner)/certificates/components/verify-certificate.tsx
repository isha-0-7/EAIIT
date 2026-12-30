"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { DetailList } from "@/components/data-display/detail-list";
import { TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { Notice } from "@/components/feedback/notice";
import { AuthLayout } from "@/components/layouts/auth-layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, getErrorMessage } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";

import { useVerification } from "../data/queries";

const CODE_PATTERN = /^EAIIT(-[A-Z0-9]+)+$/;
const CODE_LENGTH = 40;

export function VerifyCertificate({ code }: { code: string }) {
  return (
    <AuthLayout title="Check a certificate" description="Enter the ID printed on an EAIIT certificate to see if it's genuine.">
      <div className="space-y-6">
        <CodeForm key={code} code={code} />
        {code ? <Result code={code} /> : null}
      </div>
    </AuthLayout>
  );
}

function CodeForm({ code }: { code: string }) {
  const router = useRouter();
  const [value, setValue] = useState(code);
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const next = value.trim().toUpperCase();
        if (!next) setError("Enter a certificate ID");
        else if (!CODE_PATTERN.test(next)) setError("Enter the full ID, which starts with EAIIT-");
        else router.replace(`/certificates?verify=${encodeURIComponent(next)}`);
      }}
    >
      <TextField label="Certificate ID" isRequired hint="For example, EAIIT-7F3A-92C4-B81E" maxLength={CODE_LENGTH} autoComplete="off" spellCheck={false} error={error} value={value} onChange={(event) => {
        setValue(event.target.value);
        setError(undefined);
      }} />
      <Button type="submit" size="lg" className="w-full">Check certificate</Button>
    </form>
  );
}

function Result({ code }: { code: string }) {
  const { data, error, isError } = useVerification(code);

  if (isError) {
    return error instanceof ApiError && error.status === 404 ? (
      <Notice tone="critical" title="No certificate has this ID">
        Check the ID for typing errors. If it&apos;s right, the certificate isn&apos;t genuine.
      </Notice>
    ) : (
      <Notice tone="critical">{getErrorMessage(error)}</Notice>
    );
  }
  if (!data) return <Skeleton className="h-56 rounded-2xl" />;

  return (
    <div role="status" className="space-y-4">
      <Notice tone="success" title="This certificate is genuine" />
      <Panel>
        <DetailList
          items={[
            { label: "Awarded to", value: data.learnerName },
            { label: "Course", value: data.courseTitle },
            { label: "Issued by", value: data.orgName },
            { label: "Issued on", value: formatDate(data.issuedAt) },
          ]}
        />
      </Panel>
    </div>
  );
}
