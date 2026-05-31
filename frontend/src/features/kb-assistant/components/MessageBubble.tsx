import { useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";
import { extractAssistantMedia, type DisplayMedia } from "../lib/media";
import type { ChatMessage } from "../types";
import { SourceAccordion } from "./SourceAccordion";

interface MessageBubbleProps {
  message: ChatMessage;
  assistantKicker: string;
  sourcesLabel: string;
  sourceToggleHint: string;
  sourceOpenLabel: string;
  disclaimer: string;
}

function handlePreviewKey(event: KeyboardEvent<HTMLButtonElement>, openPreview: () => void) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openPreview();
  }
}

export function MessageBubble({
  message,
  assistantKicker,
  sourcesLabel,
  sourceToggleHint,
  sourceOpenLabel,
  disclaimer,
}: MessageBubbleProps) {
  const [previewMedia, setPreviewMedia] = useState<DisplayMedia | null>(null);
  const assistantBody = useMemo(() => extractAssistantMedia(message.text), [message.text]);
  const isStreaming = message.role === "assistant" && typeof message.streamReveal === "number";

  function closeOnBackdrop(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) setPreviewMedia(null);
  }

  return (
    <article
      className={`bubble ${
        message.role === "user" ? "bubble--user" : `bubble--assistant${isStreaming ? " bubble--streaming" : ""}`
      }`}
      aria-busy={isStreaming}
    >
      {message.role === "assistant" ? (
        <>
          <div className="bubble-kicker">{assistantKicker}</div>
          {assistantBody.text || isStreaming ? (
            <div className={`bubble-body${isStreaming ? " bubble-body--streaming" : ""}`}>
              {assistantBody.text}
              {isStreaming ? <span className="stream-cursor" aria-hidden="true" /> : null}
            </div>
          ) : null}
          {assistantBody.media.length ? (
            <div className="chat-media-list">
              {assistantBody.media.map((media) =>
                media.type === "image" ? (
                  <button
                    key={`${media.type}-${media.url}`}
                    type="button"
                    className="chat-media-button"
                    aria-label={media.alt || assistantKicker}
                    onDoubleClick={() => setPreviewMedia(media)}
                    onKeyDown={(event) => handlePreviewKey(event, () => setPreviewMedia(media))}
                  >
                    <img
                      className="chat-media-image"
                      src={media.url}
                      alt={media.alt || assistantKicker}
                      loading="lazy"
                    />
                  </button>
                ) : (
                  <video
                    key={`${media.type}-${media.url}`}
                    className="chat-media-video"
                    src={media.url}
                    controls
                    preload="metadata"
                  />
                ),
              )}
            </div>
          ) : null}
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
                  <img className="media-preview-image" src={previewMedia.url} alt={previewMedia.alt || assistantKicker} />
                ) : (
                  <video className="media-preview-video" src={previewMedia.url} controls autoPlay />
                )}
              </div>
            </div>
          ) : null}
          {message.sources?.length && !isStreaming ? (
            <div className="sources-block">
              <div className="sources-title">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M4 19.5A2.5 2.5 0 016.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z" />
                </svg>
                {sourcesLabel}
              </div>
              {message.sources.map((source) => (
                <SourceAccordion
                  key={source.id}
                  source={source}
                  toggleHint={sourceToggleHint}
                  openLabel={sourceOpenLabel}
                />
              ))}
            </div>
          ) : null}
          {!isStreaming ? <p className="bubble-disclaimer">{disclaimer}</p> : null}
        </>
      ) : (
        <div className="bubble-body">{message.text}</div>
      )}
    </article>
  );
}
