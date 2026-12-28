/** A live number beside a label, such as in a tab. The color sets it apart from the label. */
export function Count({ value }: { value: number }) {
  return (
    <span className="inline-grid h-5 min-w-5 place-items-center rounded-md border border-primary-strong/35 bg-card px-1.5 text-xs font-bold text-primary-ink tabular-nums">
      {value}
    </span>
  );
}
