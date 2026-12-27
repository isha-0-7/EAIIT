"use client";

import Link from "next/link";
import { Fragment } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { usePageHeading } from "./page-heading";

export interface Crumb {
  label: string;
  href: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Parent pages. The title is added as the last item. */
  crumbs?: readonly Crumb[];
  actions?: React.ReactNode;
  meta?: React.ReactNode;
}

/** Puts the title and description in the navbar, and the rest above the content. */
export function PageHeader({ title, description, crumbs, actions, meta }: PageHeaderProps) {
  usePageHeading(title, description);

  if (!crumbs?.length && !actions && !meta) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {crumbs?.length ? (
        <Breadcrumb className="min-w-0">
          <BreadcrumbList>
            {crumbs.map((crumb) => (
              <Fragment key={crumb.href}>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={crumb.href} />}>{crumb.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage className="line-clamp-1">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}
      {meta}
      {actions ? <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
