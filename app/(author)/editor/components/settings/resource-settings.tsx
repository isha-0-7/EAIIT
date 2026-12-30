import { TextField } from "@/components/data-entry/field";
import { Panel } from "@/components/design-system/panel";
import { AssetUploads } from "@/features/courses/components/asset-uploads";
import { isWebAddress } from "@/lib/utils/web-address";

import type { SettingsProps } from "./activity-settings";

export function FileSettings({ activity, onChange }: SettingsProps<"file">) {
  return (
    <Panel title="The file">
      <AssetUploads
        files={activity.file ? [activity.file] : []}
        max={1}
        onAdd={(file) => onChange((current) => ({ ...current, file }))}
        onRemove={() => onChange((current) => ({ ...current, file: null }))}
      />
    </Panel>
  );
}

export function FolderSettings({ activity, onChange }: SettingsProps<"folder">) {
  return (
    <Panel title="Files in this folder">
      <AssetUploads
        files={activity.files}
        onAdd={(file) => onChange((current) => ({ ...current, files: [...current.files, file] }))}
        onRemove={(id) => onChange((current) => ({ ...current, files: current.files.filter((file) => file.id !== id) }))}
      />
    </Panel>
  );
}

export function UrlSettings({ activity, onChange }: SettingsProps<"url">) {
  const { href } = activity;

  return (
    <Panel title="The link">
      <TextField
        label="Web address"
        isRequired
        type="url"
        inputMode="url"
        placeholder="https://"
        hint="YouTube and Vimeo videos play on the page. Other links open in a new tab"
        error={href && !isWebAddress(href) ? "Enter a complete address that starts with https://" : undefined}
        value={href}
        onChange={(event) => {
          const next = event.target.value.trim();
          onChange((current) => ({ ...current, href: next }));
        }}
      />
    </Panel>
  );
}
