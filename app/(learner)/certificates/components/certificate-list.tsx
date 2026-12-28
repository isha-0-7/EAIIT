"use client";

import { Award } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/skeletons";
import { QueryView } from "@/components/feedback/query-view";
import { CardGrid } from "@/components/layouts/card-grid";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";

import { useCertificates } from "../data/queries";
import { CertificateCard } from "./certificate-card";

export function CertificateList() {
  return (
    <>
      <PageHeader title="Certificates" description="Courses you've passed. Anyone can check one by its ID." />
      <QueryView query={useCertificates()} skeleton={<CardGridSkeleton count={4} />}>
        {(certificates) =>
          certificates.length ? (
            <CardGrid>
              {certificates.map((certificate) => (
                <li key={certificate.id} className="grid">
                  <CertificateCard certificate={certificate} />
                </li>
              ))}
            </CardGrid>
          ) : (
            <Panel>
              <EmptyState icon={Award} title="No certificates yet" description="Pass a course quiz to earn your first one." action={<Link href="/my-learning" className={buttonVariants()}>Go to my learning</Link>} />
            </Panel>
          )
        }
      </QueryView>
    </>
  );
}
