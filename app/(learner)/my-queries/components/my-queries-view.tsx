"use client";

import { MessageCircleQuestionMark } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { useMyAssignments } from "@/features/learning/queries";
import { AskQueryDrawer } from "@/features/queries/components/ask-query-drawer";
import { QueryList } from "@/features/queries/components/query-list";

export function MyQueriesView() {
  const [isAsking, setIsAsking] = useState(false);
  const { data: assignments = [] } = useMyAssignments();

  return (
    <>
      <PageHeader title="Queries" description="Your questions to your manager about your courses." />
      <QueryList
        action={
          assignments.length ? (
            <Button onClick={() => setIsAsking(true)}>
              <MessageCircleQuestionMark /> Ask a query
            </Button>
          ) : undefined
        }
      />
      <AskQueryDrawer open={isAsking} assignments={assignments} onClose={() => setIsAsking(false)} />
    </>
  );
}
