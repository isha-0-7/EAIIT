/** Reads a text attribute from a document node, which is untyped JSON. */
export function textAttr(attrs: Record<string, unknown> | undefined, key: string): string {
  const value = attrs?.[key];

  return typeof value === "string" ? value : "";
}

export function numberAttr(attrs: Record<string, unknown> | undefined, key: string): number {
  const value = attrs?.[key];

  return typeof value === "number" ? value : 0;
}
