import {
  Album,
  BookA,
  BookOpenText,
  ClipboardPen,
  Database,
  FileDown,
  FileText,
  Folder,
  Link2,
  ListChecks,
  type LucideIcon,
  MessageSquareHeart,
  MessagesSquare,
  Split,
  Vote,
} from "lucide-react";

import type { ActivityType } from "@/lib/validations/activities";

export const ACTIVITY_CATEGORIES = ["Resources", "Assessment", "Collaboration", "Interactive"] as const;
export type ActivityCategory = (typeof ACTIVITY_CATEGORIES)[number];

interface ActivityInfo {
  label: string;
  description: string;
  category: ActivityCategory;
  icon: LucideIcon;
}

export const ACTIVITY_TYPES: Record<ActivityType, ActivityInfo> = {
  page: { label: "Page", description: "A lesson with text, images, video and embeds", category: "Resources", icon: FileText },
  text: { label: "Text and media", description: "A short note that completes itself when it's opened", category: "Resources", icon: Album },
  book: { label: "Book", description: "Longer reading, split into chapters", category: "Resources", icon: BookOpenText },
  file: { label: "File", description: "One document, image or video to open or download", category: "Resources", icon: FileDown },
  folder: { label: "Folder", description: "Several files kept together", category: "Resources", icon: Folder },
  url: { label: "URL", description: "A link to another website or a video", category: "Resources", icon: Link2 },
  assignment: { label: "Assignment", description: "Learners hand in text or files, and you grade them", category: "Assessment", icon: ClipboardPen },
  quiz: { label: "Quiz", description: "Questions that are scored straight away", category: "Assessment", icon: ListChecks },
  forum: { label: "Forum", description: "Learners discuss a topic and reply to each other", category: "Collaboration", icon: MessagesSquare },
  glossary: { label: "Glossary", description: "Terms to look up, which learners can add to", category: "Collaboration", icon: BookA },
  database: { label: "Database", description: "A shared collection with fields that you define", category: "Collaboration", icon: Database },
  choice: { label: "Choice", description: "One question to vote on, with live results", category: "Interactive", icon: Vote },
  feedback: { label: "Feedback", description: "A survey with ratings, choices and comments", category: "Interactive", icon: MessageSquareHeart },
  lesson: { label: "Branching lesson", description: "Pages where each choice leads somewhere else", category: "Interactive", icon: Split },
};
