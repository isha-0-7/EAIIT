import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const toKey = (pathname: string, params: URLSearchParams) => `${pathname}?${params.toString()}`;

/**
 * Browsers restore the scroll position of the window only. This does the same
 * for the content area: new pages start at the top, and going back returns to
 * where the person was.
 */
export function useMainScroll() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const url = toKey(pathname, useSearchParams());
  const current = useRef({ pathname, url });
  const positions = useRef(new Map<string, number>());
  const isGoingBack = useRef(false);

  const restore = useCallback((key: string) => {
    ref.current?.scrollTo({ top: positions.current.get(key) ?? 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    // The router may render the earlier page before or after this runs.
    const onPopState = () => {
      const key = toKey(window.location.pathname, new URLSearchParams(window.location.search));
      if (current.current.url === key) restore(key);
      else isGoingBack.current = true;
    };
    window.addEventListener("popstate", onPopState);

    return () => window.removeEventListener("popstate", onPopState);
  }, [restore]);

  useLayoutEffect(() => {
    const isNewPage = current.current.pathname !== pathname;
    current.current = { pathname, url };
    if (isGoingBack.current) restore(url);
    else if (isNewPage) ref.current?.scrollTo({ top: 0, behavior: "instant" });
    isGoingBack.current = false;
  }, [pathname, url, restore]);

  const onScroll = (event: React.UIEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) {
      positions.current.set(current.current.url, event.currentTarget.scrollTop);
    }
  };

  return { ref, onScroll };
}
