import Link from "next/link";

import { Brand, FULL_NAME, MadeBy } from "@/components/design-system/brand-mark";

import { InstitutePanel } from "./institute-panel";

interface AuthLayoutProps {
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex min-w-0 flex-col px-5 py-5 sm:px-10">
        <header className="flex">
          <Link href="/sign-in" aria-label="EAIIT sign-in" className="rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <Brand detail={FULL_NAME} />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 mb-8 text-[0.9375rem] text-muted-foreground">{description}</p>
          {children}
        </main>
        <footer className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <MadeBy className="text-sm" />
          {footer}
        </footer>
      </div>
      <InstitutePanel />
    </div>
  );
}
