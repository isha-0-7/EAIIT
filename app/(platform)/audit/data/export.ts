"use client";

import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

import { getAuditPdf, getAuditWorkbook } from "@/features/audit/export";
import { apiRequest } from "@/lib/api/client";
import { downloadFile } from "@/lib/utils/download";
import { toDay } from "@/lib/utils/format";
import { auditEventSchema } from "@/lib/validations/activity";

export type ExportFormat = "xlsx" | "pdf";

interface ExportOptions {
  format: ExportFormat;
  /** The filters and order of the list. */
  params: Record<string, string | number>;
  hasOrganization: boolean;
}

/** Downloads every record that matches the filters, and returns how many there are. */
export function useExportAudit() {
  return useMutation({
    mutationFn: async ({ format, params: { page: _page, pageSize: _pageSize, ...query }, hasOrganization }: ExportOptions) => {
      const events = await apiRequest("/audit/export", { schema: z.array(auditEventSchema), query });
      const now = new Date();
      const file = format === "xlsx" ? getAuditWorkbook(events, hasOrganization) : getAuditPdf(events, hasOrganization, now);
      downloadFile(file, `audit-log-${toDay(now)}.${format}`);
      return events.length;
    },
  });
}
