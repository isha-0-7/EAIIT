"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Suspense, useState } from "react";

import { Brand, BrandMark } from "@/components/design-system/brand-mark";
import type { NavItem } from "@/components/navigation/nav-types";
import { SidebarNav } from "@/components/navigation/sidebar-nav";
import { TabBar } from "@/components/navigation/tab-bar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { MAIN_ID } from "@/lib/utils/page-scroll";

import { MainScroll } from "./main-scroll";
import { PageHeading, PageHeadingProvider } from "./page-heading";

interface AppShellProps {
  items: readonly NavItem[];
  homeHref: string;
  /** Shown under the product name in the sidebar. */
  brandDetail?: string | undefined;
  /** Shown at the bottom of the sidebar, which sets `data-collapsed`. */
  footer?: React.ReactNode;
  headerEnd: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  items,
  homeHref,
  brandDetail,
  footer,
  headerEnd,
  children,
}: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div data-app-shell className="fixed inset-0 flex overflow-hidden bg-frame">
      <a
        href={`#${MAIN_ID}`}
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside
        data-collapsed={isCollapsed || undefined}
        className={cn(
          "on-frame group/sidebar relative z-40 hidden shrink-0 flex-col pt-2.5 transition-[width] duration-200 lg:flex",
          isCollapsed ? "w-18" : "w-60",
        )}
      >
        <div className="flex h-16 shrink-0 items-center px-4.5">
          <Link href={homeHref} aria-label="EAIIT home" className="min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary">
            {isCollapsed ? <BrandMark /> : <Brand detail={brandDetail} />}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setIsCollapsed((value) => !value)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute top-18.5 -right-3.5 grid size-7 -translate-y-1/2 place-items-center rounded-md border bg-card text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft aria-hidden className={cn("size-4 transition-transform", isCollapsed && "rotate-180")} />
        </button>
        <SidebarNav items={items} isCollapsed={isCollapsed} />
        {footer ? <div className="shrink-0 p-3">{footer}</div> : null}
      </aside>

      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="left" className="on-frame bg-frame gap-0 text-sidebar-foreground data-[side=left]:border-r-0 [&_[data-slot=sheet-close]]:hover:bg-sidebar-accent [&_[data-slot=sheet-close]]:hover:text-sidebar-foreground">
          <SheetTitle className="flex h-16 items-center px-4 text-inherit">
            <Brand detail={brandDetail} />
          </SheetTitle>
          <SidebarNav items={items} onNavigate={() => setIsMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <PageHeadingProvider>
        {/* The page is a sheet that lies on the frame, next to the navigation. */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background lg:my-2.5 lg:mr-2.5 lg:rounded-2xl lg:border lg:border-(--page-edge)">
          {/* On phones, the page title gets a row of its own. */}
          <header className="z-30 flex min-h-16 shrink-0 flex-wrap items-center gap-x-3 border-b bg-(--header) px-4 sm:px-6 md:flex-nowrap">
            <Link href={homeHref} aria-label="EAIIT home" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden">
              <Brand className="md:hidden" />
              <BrandMark className="size-8 max-md:hidden" />
            </Link>
            <PageHeading className="order-last min-w-0 basis-full pb-3 empty:hidden md:order-none md:flex-1 md:basis-0 md:py-1.5 md:empty:block" />
            <div className="ml-auto flex h-15 items-center gap-1 sm:gap-1.5">{headerEnd}</div>
          </header>
          <main id={MAIN_ID} tabIndex={-1} className="relative min-h-0 min-w-0 flex-1 overflow-y-auto pb-20 outline-none lg:pb-0">
            {children}
          </main>
          <Suspense fallback={null}>
            <MainScroll />
          </Suspense>
        </div>
      </PageHeadingProvider>

      <TabBar items={items} onOpenMenu={() => setIsMenuOpen(true)} />
    </div>
  );
}
