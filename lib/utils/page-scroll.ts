export const MAIN_ID = "main";

/** The area below the navbar scrolls, not the window. */
export function getPageScroller(): HTMLElement {
  return document.getElementById(MAIN_ID) ?? document.documentElement;
}

export function scrollPageToTop() {
  getPageScroller().scrollTo({ top: 0 });
}
