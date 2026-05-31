import type { ChatMessage } from "../types";
import { ChatComposer } from "./ChatComposer";
import { MessageBubble } from "./MessageBubble";
import { StarterPrompts } from "./StarterPrompts";

interface ChatPanelProps {
  title: string;
  heroBadge: string;
  messages: ChatMessage[];
  isThinking: boolean;
  isBusy: boolean;
  emptyHint: string;
  starterPrompts: string[];
  composerLabel: string;
  composerPlaceholder: string;
  sendLabel: string;
  assistantKicker: string;
  sourcesLabel: string;
  sourceToggleHint: string;
  sourceOpenLabel: string;
  disclaimer: string;
  thinkingTitle: string;
  thinkingSteps: string[];
  metaItems: { label: string; value: string }[];
  onSend: (message: string) => void;
}

export function ChatPanel({
  title,
  heroBadge,
  messages,
  isThinking,
  isBusy,
  emptyHint,
  starterPrompts,
  composerLabel,
  composerPlaceholder,
  sendLabel,
  assistantKicker,
  sourcesLabel,
  sourceToggleHint,
  sourceOpenLabel,
  disclaimer,
  thinkingTitle,
  thinkingSteps,
  metaItems,
  onSend,
}: ChatPanelProps) {
  return (
    <section className="card chat-panel" aria-labelledby="chat-heading">
      <div className="chat-panel-head">
        <div className="chat-panel-title-wrap">
          <span className="chat-panel-title-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </span>
          <h1 id="chat-heading" className="chat-panel-title">
            {title}
          </h1>
        </div>
        <div className="chat-panel-head-trail">
          <div className="chat-panel-meta-inline" role="status" aria-live="polite" aria-atomic="true">
            <span className="meta-bar-chips">
              {metaItems.map((item) => (
                <span key={item.label} className="meta-chip">
                  <span className="meta-chip-label">{item.label}</span>
                  <span className="meta-chip-value">{item.value}</span>
                </span>
              ))}
            </span>
          </div>
          <span className="chat-phase-badge">{heroBadge}</span>
        </div>
      </div>

      <div className="chat-messages" aria-label={title} role="log" aria-live="polite" aria-relevant="additions">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            assistantKicker={assistantKicker}
            sourcesLabel={sourcesLabel}
            sourceToggleHint={sourceToggleHint}
            sourceOpenLabel={sourceOpenLabel}
            disclaimer={disclaimer}
          />
        ))}

        {isThinking ? (
          <div className="bubble bubble--assistant" aria-busy="true">
            <div className="search-loading" style={{ margin: 0, border: "none", background: "transparent", padding: "1rem 1rem 1.15rem" }}>
              <div className="thinking-block">
                <div className="thinking-head">
                  <span>{thinkingTitle}</span>
                  <span className="thinking-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                </div>
                <ul className="thinking-steps">
                  {thinkingSteps.map((step) => (
                    <li key={step} className="thinking-line">
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {!messages.length && !isThinking ? <p className="chat-empty-hint">{emptyHint}</p> : null}
      {!messages.length && !isThinking ? <StarterPrompts items={starterPrompts} onSelect={onSend} /> : null}

      <ChatComposer
        disabled={isBusy}
        label={composerLabel}
        placeholder={composerPlaceholder}
        sendLabel={sendLabel}
        onSend={onSend}
      />
    </section>
  );
}
