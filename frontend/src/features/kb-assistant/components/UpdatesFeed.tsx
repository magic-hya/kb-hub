import { formatUpdateDate } from "@/shared/utils/date";
import type { LanguageId, RecentUpdate } from "../types";

interface UpdatesFeedProps {
  title: string;
  items: RecentUpdate[];
  language: LanguageId;
  legacyLabel: string;
}

export function UpdatesFeed({ title, items, language, legacyLabel }: UpdatesFeedProps) {
  return (
    <section className="side-card updates-feed">
      <h3>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={`${item.date}-${item.title}`}>
            <span className="upd-title">{item.title}</span>
            <time className="upd-time" dateTime={item.date}>
              {formatUpdateDate(item.date, language)}
            </time>
          </li>
        ))}
      </ul>
      <a href="#" className="weak-link" onClick={(event) => event.preventDefault()}>
        <span aria-hidden="true">↗</span>
        {legacyLabel}
      </a>
    </section>
  );
}
