import type { ActivityType, LearnerActivityOf } from "@/lib/validations/activities";
import type { ActivityResponse, ResponseInput } from "@/lib/validations/activity-responses";

/** Connects an activity to the server. A preview has nothing to send to. */
export interface ActivitySession {
  isPreview: boolean;
  responses: readonly ActivityResponse[];
  votes: Record<string, number> | null;
  isSending: boolean;
  error: string | null;
  send: (input: ResponseInput, onDone?: () => void) => void;
}

export const PREVIEW_SESSION: ActivitySession = {
  isPreview: true,
  responses: [],
  votes: null,
  isSending: false,
  error: null,
  send: () => undefined,
};

export interface ActivityProps<T extends ActivityType> {
  activity: LearnerActivityOf<T>;
  session: ActivitySession;
}
