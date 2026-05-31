import { describe, expect, it } from "vitest";
import { KB_ARTICLES } from "../data/articles";
import { buildSources, searchKnowledge } from "./useKnowledgeSearch";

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

  it("builds source title and full content from document heading", () => {
    const sources = buildSources("zh", [
      {
        title: "Baklib chunk title",
        body:
          "# GS3区别\n" +
          "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
          "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n" +
          "![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        roleIds: ["end_user"],
      },
    ]);

    expect(sources[0]).toMatchObject({
      title: "GS3区别",
      content:
        "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
        "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n" +
        "![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
      snippet:
        "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
        "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~\n" +
        "![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
    });
  });

  it("builds source title and content from single-line document headings", () => {
    const sources = buildSources("zh", [
      {
        title: "Baklib chunk title",
        body:
          "# ICGM标准 【常见问法】GS3是否达到了ICGM的标准呢？ " +
          "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，" +
          "GS3的核心指标全面达到 iCGM国际标准哦~",
        roleIds: ["end_user"],
      },
    ]);

    expect(sources[0]).toMatchObject({
      title: "ICGM标准",
      content:
        "【常见问法】GS3是否达到了ICGM的标准呢？ " +
        "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，" +
        "GS3的核心指标全面达到 iCGM国际标准哦~",
    });
  });
});
