import { KB_ARTICLES } from "../data/articles";
import { I18N } from "../data/i18n";
import { DEFAULT_LANGUAGE } from "../data/options";
import { buildAssistantReply, searchKnowledge } from "../composables/useKnowledgeSearch";
import type { AssistantReply, ChatRequest, KnowledgeSearchRequest, LoginRequest, LoginSession } from "../types";

function initialsFromEmail(email: string): string {
  const local = (email.split("@")[0] || "dm").trim();
  const letters = local.replace(/[^a-zA-Z0-9]/g, "");
  return (letters.length >= 2 ? letters.slice(0, 2) : local.slice(0, 2) || "DM").toUpperCase();
}

export const mockKbAssistantApi = {
  async login(request: LoginRequest): Promise<LoginSession> {
    const email = request.username.trim() || "demo@mrml.kb";
    return {
      email,
      displayName: email,
      initials: initialsFromEmail(email),
    };
  },

  async search(request: KnowledgeSearchRequest) {
    return searchKnowledge({
      ...request,
      articles: KB_ARTICLES[request.language] ?? KB_ARTICLES[DEFAULT_LANGUAGE],
    });
  },

  async chat(request: ChatRequest): Promise<AssistantReply> {
    const language = request.language;
    const articles = KB_ARTICLES[language] ?? KB_ARTICLES[DEFAULT_LANGUAGE];
    const byRole = articles.filter((article) => article.roleIds.includes(request.role));
    const copy = I18N[language] ?? I18N.en;

    if (!byRole.length) {
      return { text: copy.noArticlesForRole, sources: [] };
    }

    const results = searchKnowledge({
      articles,
      language,
      role: request.role,
      query: request.message,
      limit: 3,
    });

    if (!results.length) {
      return { text: copy.noMatchText, sources: [] };
    }

    return buildAssistantReply(
      language,
      results.map((result) => result.article),
    );
  },
};
