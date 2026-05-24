import { excerptFromBody, makeSourceId, normalizeForMatch } from "@/shared/utils/text";
import type {
  AssistantReply,
  KnowledgeArticle,
  KnowledgeSearchRequest,
  KnowledgeSearchResult,
  SourceCitation,
} from "../types";

interface SearchKnowledgeArgs extends KnowledgeSearchRequest {
  articles: KnowledgeArticle[];
}

export function queryTokensForScore(query: string): string[] {
  if (!query) return [];
  if (/[\u4e00-\u9fff]/.test(query)) {
    const out: string[] = [];
    if (query.length >= 2) out.push(query);
    for (let i = 0; i < query.length - 1; i += 1) {
      const bigram = query.slice(i, i + 2);
      if (/[\u4e00-\u9fff]{2}/.test(bigram)) out.push(bigram);
    }
    return [...new Set(out)];
  }
  return query.split(" ").filter((word) => word.length > 1);
}

export function scoreArticle(article: KnowledgeArticle, query: string): number {
  const q = normalizeForMatch(query);
  if (!q) return 0;

  const words = queryTokensForScore(q);
  const title = normalizeForMatch(article.title);
  const body = normalizeForMatch(article.body);
  let score = 0;

  if (title.includes(q)) score += 120;
  if (body.includes(q)) score += 35;
  words.forEach((word) => {
    if (title.includes(word)) score += 25;
    if (body.includes(word)) score += 8;
  });
  if (/[a-z]/.test(q) && title.includes(q)) score += 40;

  return score;
}

export function searchKnowledge(args: SearchKnowledgeArgs): KnowledgeSearchResult[] {
  const limit = args.limit ?? 3;
  return args.articles
    .filter((article) => article.roleIds.includes(args.role))
    .map((article) => ({ article, score: scoreArticle(article, args.query) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function buildAssistantText(articles: KnowledgeArticle[]): string {
  if (!articles.length) return "";
  const [primary, ...rest] = articles;
  const leading = excerptFromBody(primary.body, 520);
  if (!rest.length) return leading;
  return `${leading}\n\n-\n${rest
    .map((article, index) => `(${index + 2}) ${excerptFromBody(article.body, 220)}`)
    .join("\n\n")}`;
}

export function buildSources(language: string, articles: KnowledgeArticle[]): SourceCitation[] {
  return articles.map((article, index) => ({
    id: makeSourceId(language, index, article.title),
    title: article.title,
    snippet: excerptFromBody(article.body, 200),
  }));
}

export function buildAssistantReply(language: string, articles: KnowledgeArticle[]): AssistantReply {
  return {
    text: buildAssistantText(articles),
    sources: buildSources(language, articles),
  };
}
