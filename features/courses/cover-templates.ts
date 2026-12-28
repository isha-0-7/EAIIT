import type { CoverTemplateId } from "@/lib/constants/templates";

import { ApprovedPolicy, Fire, Gears, HardHat, Headset, KindWords, Padlock, Rating, SafeLaptop, Scales, Team, Workflow, type Scene } from "./components/cover-scenes";
import { Calendar, Growth, Handbook, Idea, Launch, Target } from "./components/cover-scenes-general";

export interface CoverDesign {
  Scene: Scene;
  /** On the category's deep tone, instead of its light one. */
  isDeep: boolean;
  /** One of the four background patterns. */
  pattern: number;
}

export const COVER_DESIGNS: Record<CoverTemplateId, CoverDesign> = {
  scales: { Scene: Scales, isDeep: false, pattern: 0 },
  policy: { Scene: ApprovedPolicy, isDeep: true, pattern: 1 },
  padlock: { Scene: Padlock, isDeep: false, pattern: 2 },
  laptop: { Scene: SafeLaptop, isDeep: true, pattern: 0 },
  fire: { Scene: Fire, isDeep: false, pattern: 3 },
  "hard-hat": { Scene: HardHat, isDeep: true, pattern: 2 },
  team: { Scene: Team, isDeep: false, pattern: 1 },
  messages: { Scene: KindWords, isDeep: true, pattern: 3 },
  headset: { Scene: Headset, isDeep: false, pattern: 0 },
  rating: { Scene: Rating, isDeep: true, pattern: 1 },
  gears: { Scene: Gears, isDeep: false, pattern: 2 },
  workflow: { Scene: Workflow, isDeep: true, pattern: 3 },
  idea: { Scene: Idea, isDeep: true, pattern: 0 },
  target: { Scene: Target, isDeep: false, pattern: 1 },
  growth: { Scene: Growth, isDeep: true, pattern: 2 },
  launch: { Scene: Launch, isDeep: true, pattern: 1 },
  handbook: { Scene: Handbook, isDeep: true, pattern: 3 },
  calendar: { Scene: Calendar, isDeep: false, pattern: 2 },
};
