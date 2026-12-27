import type { Metadata } from "next";

import { PageBody } from "@/components/layouts/page-body";

import { CatalogView } from "./components/catalog-view";

export const metadata: Metadata = { title: "Catalog" };

export default function CatalogPage() {
  return (
    <PageBody>
      <CatalogView />
    </PageBody>
  );
}
