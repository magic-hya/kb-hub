import { useState, type FormEvent } from "react";

interface LoginPanelProps {
  brandName: string;
  brandSub: string;
  lead: string;
  foot: string;
  usernameLabel: string;
  passwordLabel: string;
  buttonLabel: string;
  disabled?: boolean;
  error?: string;
  onSubmit: (username: string, password: string) => void;
}

export function LoginPanel({
  brandName,
  brandSub,
  lead,
  foot,
  usernameLabel,
  passwordLabel,
  buttonLabel,
  disabled = false,
  error,
  onSubmit,
}: LoginPanelProps) {
  const [username, setUsername] = useState("demo@mrml.kb");
  const [password, setPassword] = useState("Demo2026!");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(username, password);
  }

  return (
    <div className="login-page">
      <div className="login-shell">
        <div className="login-bg" aria-hidden="true" />
        <div className="login-grid-pattern" aria-hidden="true" />
        <div className="login-card">
          <div className="login-brand">
            <div className="login-logo-large" aria-hidden="true">
              KB
            </div>
            <div className="login-title">{brandName}</div>
            <div className="login-tagline-login">{brandSub}</div>
          </div>

          <p className="login-lead">{lead}</p>

          <form className="login-form" onSubmit={submit}>
            <label className="login-label" htmlFor="login-user">
              {usernameLabel}
            </label>
            <input
              id="login-user"
              value={username}
              className="login-input"
              autoComplete="username"
              type="text"
              disabled={disabled}
              onChange={(event) => setUsername(event.currentTarget.value)}
            />
            <label className="login-label" htmlFor="login-pass">
              {passwordLabel}
            </label>
            <input
              id="login-pass"
              value={password}
              className="login-input"
              autoComplete="current-password"
              type="password"
              disabled={disabled}
              onChange={(event) => setPassword(event.currentTarget.value)}
            />
            <button className="btn-primary login-submit" type="submit" disabled={disabled}>
              {buttonLabel}
            </button>
          </form>

          {error ? <p className="login-foot">{error}</p> : <p className="login-foot">{foot}</p>}
        </div>
      </div>
    </div>
  );
}
