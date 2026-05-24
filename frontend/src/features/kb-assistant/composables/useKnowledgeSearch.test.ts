import { describe, expect, it } from "vitest";
import { KB_ARTICLES } from "../data/articles";
import { searchKnowledge } from "./useKnowledgeSearch";

describe("searchKnowledge", () => {
  it("ranks the Chinese obesity article for distributor searches", () => {
    const results = searchKnowledge({
      articles: KB_ARTICLES.zh,
      language: "zh",
      role: "distributor",
      query: "肥胖与糖尿病风险的关系是什么？",
      limit: 3,
    });

    expect(results[0]?.article.title).toContain("肥胖");
    expect(results[0]?.score).toBeGreaterThan(0);
  });

  it("filters distributor-only rebate content away from end users", () => {
    const results = searchKnowledge({
      articles: KB_ARTICLES.en,
      language: "en",
      role: "end_user",
      query: "rebate settlement distributor portal",
      limit: 3,
    });

    expect(results).toHaveLength(0);
  });
});
