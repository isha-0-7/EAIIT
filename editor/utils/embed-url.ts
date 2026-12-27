/**
 * Turns a page link into its embeddable player. Only known providers are
 * allowed, so a course can't load an arbitrary website.
 */
export function toEmbedUrl(value: string): string | null {
  if (!URL.canParse(value)) return null;
  const url = new URL(value);
  const host = url.hostname.replace(/^www\.|^m\./, "");
  if (url.protocol !== "https:") return null;

  if (host === "youtu.be") return youtube(url.pathname.slice(1));
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id = url.searchParams.get("v") ?? /^\/(?:embed|shorts)\/([^/]+)/.exec(url.pathname)?.[1];
    return youtube(id ?? "");
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = /(\d+)$/.exec(url.pathname)?.[1];
    return id ? `https://player.vimeo.com/video/${id}` : null;
  }

  return null;
}

function youtube(id: string): string | null {
  return /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

/** Blocks links such as `javascript:` that would run code. */
export function toSafeHref(value: unknown): string | null {
  if (typeof value !== "string" || !URL.canParse(value)) return null;

  return ["https:", "http:", "mailto:"].includes(new URL(value).protocol) ? value : null;
}
