"use client";

import type { Activity, ActivityOf, ActivityType } from "@/lib/validations/activities";

import type { Update } from "../../context/draft-reducer";
import { AssignmentSettings } from "./assignment-settings";
import { BookSettings } from "./book-settings";
import { BranchingSettings } from "./branching-settings";
import { ChoiceSettings } from "./choice-settings";
import { DatabaseSettings } from "./database-settings";
import { FeedbackSettings } from "./feedback-settings";
import { GlossarySettings } from "./glossary-settings";
import { QuizSettings } from "./quiz-settings";
import { FileSettings, FolderSettings, UrlSettings } from "./resource-settings";

export interface SettingsProps<T extends ActivityType> {
  activity: ActivityOf<T>;
  onChange: (update: Update<ActivityOf<T>>) => void;
}

interface ActivitySettingsProps {
  activity: Activity;
  onChange: (update: Update<Activity>) => void;
}

function isType<T extends ActivityType>(activity: Activity, type: T): activity is ActivityOf<T> {
  return activity.type === type;
}

export function ActivitySettings({ activity, onChange }: ActivitySettingsProps) {
  const changeOf = <T extends ActivityType>(type: T) => (update: Update<ActivityOf<T>>) =>
    onChange((current) => (isType(current, type) ? update(current) : current));

  switch (activity.type) {
    case "page":
    case "text":
    case "forum":
      return null;
    case "book":
      return <BookSettings activity={activity} onChange={changeOf("book")} />;
    case "file":
      return <FileSettings activity={activity} onChange={changeOf("file")} />;
    case "folder":
      return <FolderSettings activity={activity} onChange={changeOf("folder")} />;
    case "url":
      return <UrlSettings activity={activity} onChange={changeOf("url")} />;
    case "lesson":
      return <BranchingSettings activity={activity} onChange={changeOf("lesson")} />;
    case "assignment":
      return <AssignmentSettings activity={activity} onChange={changeOf("assignment")} />;
    case "quiz":
      return <QuizSettings activity={activity} onChange={changeOf("quiz")} />;
    case "choice":
      return <ChoiceSettings activity={activity} onChange={changeOf("choice")} />;
    case "feedback":
      return <FeedbackSettings activity={activity} onChange={changeOf("feedback")} />;
    case "glossary":
      return <GlossarySettings activity={activity} onChange={changeOf("glossary")} />;
    case "database":
      return <DatabaseSettings activity={activity} onChange={changeOf("database")} />;
  }
}
