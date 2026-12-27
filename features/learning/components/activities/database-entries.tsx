import { formatDate, formatRelative } from "@/lib/utils/format";
import { isWebAddress } from "@/lib/utils/web-address";
import type { DatabaseField } from "@/lib/validations/activities";
import type { ActivityResponse } from "@/lib/validations/activity-responses";

interface DatabaseEntriesProps {
  fields: readonly DatabaseField[];
  responses: readonly ActivityResponse[];
}

export function DatabaseEntries({ fields, responses }: DatabaseEntriesProps) {
  return (
    <ul className="space-y-3">
      {responses.toReversed().map(({ id, userName, at, data }) =>
        data.type === "database" ? (
          <li key={id} className="rounded-xl border p-4 text-sm">
            <dl className="space-y-3">
              {fields.map((field) => {
                const value = data.values[field.id];
                return value ? (
                  <div key={field.id}>
                    <dt className="text-xs text-muted-foreground">{field.label}</dt>
                    <dd className="mt-0.5 break-words whitespace-pre-line">
                      <Value field={field} value={value} />
                    </dd>
                  </div>
                ) : null;
              })}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              {userName}, {formatRelative(at)}
            </p>
          </li>
        ) : null,
      )}
    </ul>
  );
}

function Value({ field, value }: { field: DatabaseField; value: string }) {
  if (field.kind === "date") return formatDate(value);
  if (field.kind !== "link" || !isWebAddress(value)) return value;

  return (
    <a href={value} target="_blank" rel="noopener noreferrer" className="text-primary-ink underline underline-offset-4">
      {value}
    </a>
  );
}
