import { ApiError, getErrorMessage } from "@/lib/api/types";
import type { CourseContent } from "@/lib/validations/course";

const DELAY_MS = 900;

export interface SaveState {
  /** `conflict` means the server refused the draft, so saving again can't help. */
  status: "saved" | "pending" | "saving" | "error" | "conflict";
  message: string;
}

type Save = (content: CourseContent, revision: number) => Promise<{ revision: number }>;

/**
 * Saves a draft shortly after each change. Requests never overlap, and each
 * one carries the revision it's based on, so another window can't be
 * overwritten without anyone noticing.
 */
export class Autosaver {
  private state: SaveState = { status: "saved", message: "" };
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running: Promise<void> | null = null;
  private latest: CourseContent;
  private saved: CourseContent;

  constructor(
    private readonly save: Save,
    content: CourseContent,
    private revision: number,
  ) {
    this.latest = content;
    this.saved = content;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  getState = () => this.state;

  update(content: CourseContent) {
    if (content === this.latest) return;
    this.latest = content;
    if (this.state.status === "conflict") return;
    if (!this.running) this.setState({ status: "pending", message: "" });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), DELAY_MS);
  }

  /** Saves now. Resolves to true once everything is stored. */
  flush = async (): Promise<boolean> => {
    clearTimeout(this.timer);
    this.running ??= this.run().finally(() => {
      this.running = null;
    });
    await this.running;

    return this.state.status === "saved";
  };

  private async run() {
    while (this.latest !== this.saved && this.state.status !== "conflict") {
      const content = this.latest;
      this.setState({ status: "saving", message: "" });
      try {
        const { revision } = await this.save(content, this.revision);
        this.revision = revision;
        this.saved = content;
      } catch (error) {
        const isConflict = error instanceof ApiError && error.status === 409;
        this.setState({ status: isConflict ? "conflict" : "error", message: getErrorMessage(error) });
        return;
      }
    }
    if (this.state.status !== "conflict") this.setState({ status: "saved", message: "" });
  }

  private setState(state: SaveState) {
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }
}
