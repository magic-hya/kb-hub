export type RoleId = "distributor" | "end_user" | "customer_service";

export type LanguageId = "zh" | "en" | "es";

export type I18nKey =
  | "brandName"
  | "brandSub"
  | "labelRole"
  | "labelLang"
  | "labelComposer"
  | "heroBadgeTpl"
  | "cardChatTitle"
  | "chatEmptyHint"
  | "startersAria"
  | "btnSend"
  | "placeholderComposer"
  | "topFaqTitle"
  | "updatesTitle"
  | "linkLegacyHelp"
  | "footerNote"
  | "metaChipRole"
  | "metaChipLang"
  | "metaChipFilters"
  | "metaChipFiltersOn"
  | "metaBarAria"
  | "roleEndUser"
  | "roleDistributor"
  | "roleCS"
  | "assistantKicker"
  | "sourcesLabel"
  | "sourceToggleHint"
  | "sourceOpenFull"
  | "disclaimerText"
  | "noMatchText"
  | "noArticlesForRole"
  | "chatErrorText"
  | "loginErrorText"
  | "thinking"
  | "thinkingTitle"
  | "thinkingStep1"
  | "thinkingStep2"
  | "thinkingStep3"
  | "btnSignIn"
  | "loginLead"
  | "loginFoot"
  | "userPillHint"
  | "labelUsername"
  | "labelPassword"
  | "labelTopbarControls"
  | "ariaChatLog"
  | "ariaSideStack"
  | "ariaTopFaqList"
  | "ariaUpdatesList";

export interface RoleOption {
  id: RoleId;
  labelKey: I18nKey;
}

export interface LanguageOption {
  id: LanguageId;
  label: string;
}

export interface KnowledgeArticle {
  title: string;
  body: string;
  roleIds: RoleId[];
}

export interface KnowledgeSearchRequest {
  language: LanguageId;
  role: RoleId;
  query: string;
  limit?: number;
}

export interface KnowledgeSearchResult {
  article: KnowledgeArticle;
  score: number;
}

export interface SourceCitation {
  id: string;
  title: string;
  content?: string;
  snippet?: string;
}

export interface AssistantReply {
  text: string;
  sources: SourceCitation[];
}

export interface ChatRequest {
  language: LanguageId;
  role: RoleId;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: SourceCitation[];
  streamReveal?: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginSession {
  email: string;
  displayName: string;
  initials: string;
}

export interface RecentUpdate {
  title: string;
  date: string;
}
