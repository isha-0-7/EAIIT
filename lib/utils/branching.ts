/** The target of a choice that finishes a branching lesson. */
export const END = "end";

interface BranchingPage {
  id: string;
  choices: readonly { target: string }[];
}

/** Whether a learner who starts on the first page can get to the end. */
export function hasReachableEnd(pages: readonly BranchingPage[]): boolean {
  const seen = new Set<string>();
  const queue = pages[0] ? [pages[0].id] : [];

  for (let id = queue.pop(); id !== undefined; id = queue.pop()) {
    if (id === END) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...(pages.find((page) => page.id === id)?.choices.map((choice) => choice.target) ?? []));
  }

  return false;
}

/** Whether the choices on each page really lead along this path to the end. */
export function isCompletePath(pages: readonly BranchingPage[], path: readonly string[]): boolean {
  if (!path.length || path[0] !== pages[0]?.id) return false;

  return path.every((id, i) => pages.find((page) => page.id === id)?.choices.some((choice) => choice.target === (path[i + 1] ?? END)));
}
