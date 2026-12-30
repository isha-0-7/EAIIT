/** One line without repeated spaces. A trailing space stays, because more may follow while someone types. */
export const tidyLine = (value: string) => value.replace(/\s+/g, " ").replace(/^ /, "");

/** Like `tidyLine`, but keeps line breaks. */
export const tidyText = (value: string) => value.replace(/[^\S\n]+/g, " ").replace(/^\s+/, "");

/** What gets stored for a single line. */
export const cleanLine = (value: string) => tidyLine(value).trimEnd();

/** What gets stored for several lines. Leaves at most one empty line between paragraphs. */
export const cleanText = (value: string) =>
  tidyText(value.replace(/\r\n?/g, "\n"))
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trimEnd();
