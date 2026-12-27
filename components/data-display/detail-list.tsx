export interface DetailItem {
  label: string;
  value: React.ReactNode;
}

export function DetailList({ items }: { items: readonly DetailItem[] }) {
  return (
    <dl className="space-y-4 text-sm">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="mt-0.5 font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
