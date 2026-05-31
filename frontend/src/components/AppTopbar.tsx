import type { LanguageId, RoleId } from "@/features/kb-assistant/types";
import { BaseSelect } from "./BaseSelect";

interface AppTopbarProps {
  isLoggedIn: boolean;
  brandName: string;
  brandSub: string;
  role: RoleId;
  language: LanguageId;
  roleLabel: string;
  languageLabel: string;
  roleOptions: { value: RoleId; label: string }[];
  languageOptions: { value: LanguageId; label: string }[];
  userName?: string;
  userInitials?: string;
  userHint: string;
  onRoleChange: (role: RoleId) => void;
  onLanguageChange: (language: LanguageId) => void;
  onSignOut: () => void;
}

export function AppTopbar({
  isLoggedIn,
  brandName,
  brandSub,
  role,
  language,
  roleLabel,
  languageLabel,
  roleOptions,
  languageOptions,
  userName,
  userInitials,
  userHint,
  onRoleChange,
  onLanguageChange,
  onSignOut,
}: AppTopbarProps) {
  if (!isLoggedIn) return null;

  return (
    <header className="topbar" role="banner">
      <div className="topbar-inner">
        <div className="topbar-left">
          <div className="brand-cluster">
            <div className="logo">
              <div className="logo-mark" aria-hidden="true">
                KB
              </div>
              <span className="logo-wordmark">{brandName}</span>
            </div>
            <div className="topbar-tagline">{brandSub}</div>
          </div>
        </div>
        <div className="topbar-right">
          <div className="topbar-app">
            <div className="topbar-controls" aria-label={roleLabel}>
              <div className="topbar-field">
                <BaseSelect value={role} label={roleLabel} options={roleOptions} onChange={onRoleChange} />
              </div>
              <div className="topbar-field">
                <BaseSelect
                  value={language}
                  label={languageLabel}
                  options={languageOptions}
                  onChange={onLanguageChange}
                />
              </div>
            </div>
            <button type="button" className="user-pill" title={userHint} onClick={onSignOut}>
              <span className="user-avatar">{userInitials}</span>
              <span className="user-name">{userName}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
