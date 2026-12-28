"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";

interface Heading {
  title: string;
  description?: string | undefined;
}

type SetHeading = React.Dispatch<React.SetStateAction<Heading | null>>;

const HeadingContext = createContext<Heading | null>(null);
const SetHeadingContext = createContext<SetHeading | null>(null);

/** Carries the title of the open page up to the navbar. */
export function PageHeadingProvider({ children }: { children: React.ReactNode }) {
  const [heading, setHeading] = useState<Heading | null>(null);

  return (
    <SetHeadingContext value={setHeading}>
      <HeadingContext value={heading}>{children}</HeadingContext>
    </SetHeadingContext>
  );
}

/** Shows a title in the navbar for as long as the calling page is visible. */
export function usePageHeading(title: string, description?: string) {
  const setHeading = useContext(SetHeadingContext);

  // Hidden pages stay mounted, but React does clean up their effects.
  useLayoutEffect(() => {
    const heading = { title, description };
    setHeading?.(heading);

    return () => setHeading?.((current) => (current === heading ? null : current));
  }, [setHeading, title, description]);
}

export function PageHeading({ className }: { className?: string }) {
  const heading = useContext(HeadingContext);
  if (!heading) return <div className={className} />;

  return (
    <div className={className}>
      <h1 title={heading.title} className="truncate text-xl leading-snug font-semibold tracking-tight">
        {heading.title}
      </h1>
      {heading.description ? (
        <p title={heading.description} className="line-clamp-2 text-[0.8125rem] leading-snug text-muted-foreground md:line-clamp-1">
          {heading.description}
        </p>
      ) : null}
    </div>
  );
}
