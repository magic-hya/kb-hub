import { useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";
import { extractSourceMedia, normalizeSource, type DisplayMedia } from "../lib/media";
import type { SourceCitation } from "../types";

interface SourceAccordionProps {
  source: SourceCitation;
  toggleHint: string;
  openLabel: string;
}

function handlePreviewKey(event: KeyboardEvent<HTMLButtonElement>, openPreview: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openPreview();
  }
}

export function SourceAccordion({ source, toggleHint, openLabel }: SourceAccordionProps) {
  const [previewMedia, setPreviewMedia] = useState<DisplayMedia | null>(null);
  const normalizedSource = useMemo(() => normalizeSource(source), [source]);
  const sourceBody = useMemo(() => extractSourceMedia(normalizedSource.content), [normalizedSource.content]);

  function closeOnBackdrop(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) setPreviewMedia(null);
  }

  return (
    <details className="source-accordion">
      <summary className="source-summary">
        <span className="source-summary-title">{normalizedSource.title}</span>
        <span className="source-summary-end">
          <span className="source-summary-meta">{toggleHint}</span>
          <svg
            className="source-chevron"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div className="source-panel-body">
        <div className="source-snippet source-snippet--full">
          <div className="source-snippet-text source-snippet-text--clamped">{sourceBody.text}</div>
          {sourceBody.media.length ? (
            <div className="source-media-list">
              {sourceBody.media.map((media) =>
                media.type === "image" ? (
                  <button
                    key={`${media.type}-${media.url}`}
                    type="button"
                    className="source-media-button"
                    aria-label={media.alt || normalizedSource.title}
                    onDoubleClick={() => setPreviewMedia(media)}
                    onKeyDown={(event) => handlePreviewKey(event, () => setPreviewMedia(media))}
                  >
                    <img
                      className="source-media-image"
                      src={media.url}
                      alt={media.alt || normalizedSource.title}
                      loading="lazy"
                    />
                  </button>
                ) : (
                  <video
                    key={`${media.type}-${media.url}`}
                    className="source-media-video"
                    src={media.url}
                    controls
                    preload="metadata"
                  />
                ),
              )}
            </div>
          ) : null}
        </div>
        <a href="#" className="source-full-link" onClick={(event) => event.preventDefault()}>
          {openLabel}
        </a>
      </div>
      {previewMedia ? (
        <div className="media-preview-backdrop" role="dialog" aria-modal="true" onClick={closeOnBackdrop}>
          <div className="media-preview-panel">
            <button
              type="button"
              className="media-preview-close"
              aria-label="关闭预览"
              onClick={() => setPreviewMedia(null)}
            >
              ×
            </button>
            {previewMedia.type === "image" ? (
              <img
                className="media-preview-image"
                src={previewMedia.url}
                alt={previewMedia.alt || normalizedSource.title}
              />
            ) : (
              <video className="media-preview-video" src={previewMedia.url} controls autoPlay />
            )}
          </div>
        </div>
      ) : null}
    </details>
  );
}
