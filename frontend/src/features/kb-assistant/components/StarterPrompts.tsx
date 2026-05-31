interface StarterPromptsProps {
  items: string[];
  onSelect: (item: string) => void;
}

export function StarterPrompts({ items, onSelect }: StarterPromptsProps) {
  return (
    <div className="starters">
      {items.map((item) => (
        <button key={item} type="button" className="starter-chip" onClick={() => onSelect(item)}>
          {item}
        </button>
      ))}
    </div>
  );
}
