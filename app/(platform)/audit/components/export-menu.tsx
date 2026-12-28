"use client";

import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getErrorMessage } from "@/lib/api/types";
import { plural } from "@/lib/utils/format";

import { useExportAudit, type ExportFormat } from "../data/export";

const FORMATS = [
  { format: "xlsx", label: "Excel", icon: FileSpreadsheet },
  { format: "pdf", label: "PDF", icon: FileText },
] as const;

interface ExportMenuProps {
  params: Record<string, string | number>;
  hasOrganization: boolean;
}

/** Exports what the filters show, on every page of the list. */
export function ExportMenu({ params, hasOrganization }: ExportMenuProps) {
  const run = useExportAudit();
  const start = (format: ExportFormat) =>
    run.mutate({ format, params, hasOrganization }, {
      onSuccess: (count) => toast.success(`${plural(count, "record")} exported`),
      onError: (error) => toast.error(getErrorMessage(error)),
    });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button disabled={run.isPending} />}>
        <Download /> {run.isPending ? "Exporting…" : "Export"}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {FORMATS.map(({ format, label, icon: Icon }) => (
          <DropdownMenuItem key={format} className="h-10 gap-2.5 px-2.5" onClick={() => start(format)}>
            <Icon /> {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
