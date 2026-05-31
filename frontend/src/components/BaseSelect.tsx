interface BaseSelectProps<T extends string> {
  value: T;
  label: string;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function BaseSelect<T extends string>({ value, label, options, onChange }: BaseSelectProps<T>) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        aria-label={label}
        className="topbar-select"
        onChange={(event) => onChange(event.currentTarget.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
