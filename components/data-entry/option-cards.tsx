interface OptionCardsProps {
  /** Groups the inputs. Must be unique on the page. */
  name: string;
  options: readonly { id: string; text: string }[];
  /** Ids of the selected options. */
  value: readonly string[];
  isMultiple?: boolean;
  onChange: (value: string[]) => void;
}

/** Large answers to pick from. Wrap it in a `fieldset` that has a `legend`. */
export function OptionCards({ name, options, value, isMultiple = false, onChange }: OptionCardsProps) {
  const pick = (id: string, isOn: boolean) => {
    if (!isMultiple) onChange([id]);
    else onChange(isOn ? [...value, id] : value.filter((item) => item !== id));
  };

  return (
    <div className="space-y-2.5">
      {options.map((option) => (
        <label
          key={option.id}
          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-input px-4 py-2.5 text-sm transition-colors hover:bg-accent has-checked:border-primary-strong has-checked:bg-primary-soft has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <input
            type={isMultiple ? "checkbox" : "radio"}
            name={name}
            value={option.id}
            checked={value.includes(option.id)}
            onChange={(event) => pick(option.id, event.target.checked)}
            className="size-4.5 shrink-0 accent-(--primary) outline-none"
          />
          {option.text}
        </label>
      ))}
    </div>
  );
}
