interface TopFaqListProps {
  title: string;
  items: string[];
  onSelect: (item: string) => void;
}

export function TopFaqList({ title, items, onSelect }: TopFaqListProps) {
  return (
    <section className="side-card top-faq">
      <h3>{title}</h3>
      <ol className="top-faq-list">
        {items.map((item) => (
          <li key={item}>
            <button type="button" className="top-faq-btn" onClick={() => onSelect(item)}>
              {item}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
