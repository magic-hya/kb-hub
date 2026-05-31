import { useState, type FormEvent, type KeyboardEvent } from "react";

interface ChatComposerProps {
  disabled: boolean;
  label: string;
  placeholder: string;
  sendLabel: string;
  onSend: (message: string) => void;
}

export function ChatComposer({ disabled, label, placeholder, sendLabel, onSend }: ChatComposerProps) {
  const [draft, setDraft] = useState("");

  function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const value = draft.trim();
    if (!value) return;
    onSend(value);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <div className="composer-inner">
        <label className="sr-only" htmlFor="chat-input">
          {label}
        </label>
        <textarea
          id="chat-input"
          value={draft}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          autoComplete="off"
          onChange={(event) => setDraft(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
        />
        <button className="btn-primary" disabled={disabled || !draft.trim()} type="submit">
          {sendLabel}
        </button>
      </div>
    </form>
  );
}
